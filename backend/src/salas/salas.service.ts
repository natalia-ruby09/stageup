import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Pool, PoolClient } from "pg";
import { enTransaccion } from "../common/transaccion";
import { zonaHoraria } from "../common/fechas";
import {
    ActualizarEquipoDto,
    ActualizarSalaDto,
    CrearEquipoDto,
    CrearSalaDto,
    ItemEquipoDto
} from "./dto/sala.dto";

// Cada sala trae su lista de equipos (solo los que siguen activos)
const SELECT_SALA = `
    SELECT s.id_sala, s.nombre, s.descripcion, s.precio_hora, s.capacidad,
           COALESCE((
               SELECT json_agg(json_build_object(
                          'id_equipamiento', e.id_equipamiento,
                          'nombre', e.nombre,
                          'cantidad', se.cantidad) ORDER BY e.nombre)
               FROM sala_equipamiento se
               JOIN equipamiento e ON e.id_equipamiento = se.id_equipamiento AND e.activo
               WHERE se.id_sala = s.id_sala
           ), '[]'::json) AS equipamiento
    FROM salas s
`;

@Injectable()
export class SalasService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    async listar() {
        const r = await this.pool.query(`${SELECT_SALA} WHERE s.activo = TRUE ORDER BY s.precio_hora, s.nombre`);
        return r.rows;
    }

    async obtener(id: number) {
        const r = await this.pool.query(`${SELECT_SALA} WHERE s.id_sala = $1 AND s.activo = TRUE`, [id]);
        if (r.rows.length === 0) {
            throw new NotFoundException("No se encontró la sala");
        }
        return r.rows[0];
    }

    // Reservas confirmadas de un día: sirve para mostrar qué horarios están ocupados
    async disponibilidad(id: number, fecha: string) {
        await this.obtener(id);
        const r = await this.pool.query(
            `SELECT to_char(hora_inicio, 'HH24:MI') AS hora_inicio, to_char(hora_fin, 'HH24:MI') AS hora_fin
             FROM reservas_sala
             WHERE id_sala = $1 AND fecha = $2::date AND estado = 'CONFIRMADA'
             ORDER BY hora_inicio`,
            [id, fecha]
        );
        return { id_sala: id, fecha, ocupado: r.rows };
    }

    // Reemplaza los equipos de la sala. (sala_equipamiento es solo una tabla de relación,
    // por eso aquí sí se reescribe la lista completa.)
    private async reemplazarEquipamiento(db: PoolClient, idSala: number, items: ItemEquipoDto[]) {
        const ids = items.map((i) => i.id_equipamiento);
        if (new Set(ids).size !== ids.length) {
            throw new BadRequestException("Hay equipos repetidos en la lista");
        }
        if (ids.length > 0) {
            const existentes = await db.query(
                "SELECT id_equipamiento FROM equipamiento WHERE id_equipamiento = ANY($1::int[]) AND activo",
                [ids]
            );
            if (existentes.rows.length !== ids.length) {
                throw new BadRequestException("Alguno de los equipos indicados no existe");
            }
        }
        await db.query("DELETE FROM sala_equipamiento WHERE id_sala = $1", [idSala]);
        for (const item of items) {
            await db.query(
                "INSERT INTO sala_equipamiento (id_sala, id_equipamiento, cantidad) VALUES ($1, $2, $3)",
                [idSala, item.id_equipamiento, item.cantidad]
            );
        }
    }

    async crear(datos: CrearSalaDto) {
        const id = await enTransaccion(this.pool, async (db) => {
            const r = await db.query(
                `INSERT INTO salas (nombre, descripcion, precio_hora, capacidad)
                 VALUES ($1, $2, $3, $4) RETURNING id_sala`,
                [datos.nombre, datos.descripcion || null, datos.precio_hora, datos.capacidad]
            );
            const idSala = r.rows[0].id_sala as number;
            await this.reemplazarEquipamiento(db, idSala, datos.equipamiento ?? []);
            return idSala;
        });
        return { mensaje: "Sala creada correctamente", sala: await this.obtener(id) };
    }

    async actualizar(id: number, datos: ActualizarSalaDto) {
        await this.obtener(id);

        await enTransaccion(this.pool, async (db) => {
            const columnas: string[] = [];
            const valores: unknown[] = [];
            for (const campo of ["nombre", "descripcion", "precio_hora", "capacidad"] as const) {
                if (datos[campo] !== undefined) {
                    valores.push(datos[campo] === "" ? null : datos[campo]);
                    columnas.push(`${campo} = $${valores.length}`);
                }
            }
            if (columnas.length > 0) {
                valores.push(id);
                await db.query(`UPDATE salas SET ${columnas.join(", ")} WHERE id_sala = $${valores.length}`, valores);
            }
            if (datos.equipamiento !== undefined) {
                await this.reemplazarEquipamiento(db, id, datos.equipamiento);
            }
        });
        return { mensaje: "Sala actualizada correctamente", sala: await this.obtener(id) };
    }

    // Eliminación LÓGICA. No se puede si todavía hay reservas por venir.
    async eliminar(id: number) {
        await this.obtener(id);
        const futuras = await this.pool.query(
            `SELECT 1 FROM reservas_sala
             WHERE id_sala = $1 AND estado = 'CONFIRMADA'
               AND (fecha + hora_fin) > (NOW() AT TIME ZONE $2::text) LIMIT 1`,
            [id, zonaHoraria()]
        );
        if (futuras.rows.length > 0) {
            throw new ConflictException("La sala tiene reservas pendientes. Cancélalas antes de eliminarla");
        }
        await this.pool.query("UPDATE salas SET activo = FALSE WHERE id_sala = $1", [id]);
        return { mensaje: "Sala eliminada correctamente" };
    }
}

@Injectable()
export class EquipamientoService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    async listar() {
        const r = await this.pool.query(
            "SELECT id_equipamiento, nombre, descripcion FROM equipamiento WHERE activo = TRUE ORDER BY nombre"
        );
        return r.rows;
    }

    private async obtener(id: number) {
        const r = await this.pool.query(
            "SELECT id_equipamiento, nombre, descripcion FROM equipamiento WHERE id_equipamiento = $1 AND activo = TRUE",
            [id]
        );
        if (r.rows.length === 0) {
            throw new NotFoundException("No se encontró el equipo");
        }
        return r.rows[0];
    }

    async crear(datos: CrearEquipoDto) {
        const r = await this.pool.query(
            "INSERT INTO equipamiento (nombre, descripcion) VALUES ($1, $2) RETURNING id_equipamiento",
            [datos.nombre, datos.descripcion || null]
        );
        return { mensaje: "Equipo creado correctamente", equipo: await this.obtener(r.rows[0].id_equipamiento) };
    }

    async actualizar(id: number, datos: ActualizarEquipoDto) {
        await this.obtener(id);
        const columnas: string[] = [];
        const valores: unknown[] = [];
        for (const campo of ["nombre", "descripcion"] as const) {
            if (datos[campo] !== undefined) {
                valores.push(datos[campo] === "" ? null : datos[campo]);
                columnas.push(`${campo} = $${valores.length}`);
            }
        }
        if (columnas.length > 0) {
            valores.push(id);
            await this.pool.query(
                `UPDATE equipamiento SET ${columnas.join(", ")} WHERE id_equipamiento = $${valores.length}`,
                valores
            );
        }
        return { mensaje: "Equipo actualizado correctamente", equipo: await this.obtener(id) };
    }

    // Eliminación LÓGICA: deja de aparecer en el catálogo y en las salas
    async eliminar(id: number) {
        await this.obtener(id);
        await this.pool.query("UPDATE equipamiento SET activo = FALSE WHERE id_equipamiento = $1", [id]);
        return { mensaje: "Equipo eliminado correctamente" };
    }
}
