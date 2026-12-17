import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Pool } from "pg";
import { zonaHoraria } from "../common/fechas";
import { ActualizarEspacioDto, CrearEspacioDto } from "./dto/evento.dto";

const SELECT_ESPACIO = `
    SELECT id_espacio, nombre, descripcion, capacidad, ubicacion, precio_evento, caracteristicas
    FROM espacios_evento
`;

@Injectable()
export class EspaciosService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    async listar() {
        const r = await this.pool.query(`${SELECT_ESPACIO} WHERE activo = TRUE ORDER BY precio_evento, nombre`);
        return r.rows;
    }

    async obtener(id: number) {
        const r = await this.pool.query(`${SELECT_ESPACIO} WHERE id_espacio = $1 AND activo = TRUE`, [id]);
        if (r.rows.length === 0) {
            throw new NotFoundException("No se encontró el espacio");
        }
        return r.rows[0];
    }

    // Horarios ocupados del espacio en una fecha
    async disponibilidad(id: number, fecha: string) {
        await this.obtener(id);
        const r = await this.pool.query(
            `SELECT to_char(hora_inicio, 'HH24:MI') AS hora_inicio, to_char(hora_fin, 'HH24:MI') AS hora_fin
             FROM reservas_evento
             WHERE id_espacio = $1 AND fecha = $2::date AND estado = 'CONFIRMADA'
             ORDER BY hora_inicio`,
            [id, fecha]
        );
        return { id_espacio: id, fecha, ocupado: r.rows };
    }

    async crear(datos: CrearEspacioDto) {
        const r = await this.pool.query(
            `INSERT INTO espacios_evento (nombre, descripcion, capacidad, ubicacion, precio_evento, caracteristicas)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_espacio`,
            [
                datos.nombre,
                datos.descripcion || null,
                datos.capacidad,
                datos.ubicacion,
                datos.precio_evento,
                datos.caracteristicas ?? []
            ]
        );
        return { mensaje: "Espacio creado correctamente", espacio: await this.obtener(r.rows[0].id_espacio) };
    }

    async actualizar(id: number, datos: ActualizarEspacioDto) {
        await this.obtener(id);
        const columnas: string[] = [];
        const valores: unknown[] = [];
        for (const campo of ["nombre", "descripcion", "capacidad", "ubicacion", "precio_evento", "caracteristicas"] as const) {
            if (datos[campo] !== undefined) {
                valores.push(datos[campo] === "" ? null : datos[campo]);
                columnas.push(`${campo} = $${valores.length}`);
            }
        }
        if (columnas.length > 0) {
            valores.push(id);
            await this.pool.query(
                `UPDATE espacios_evento SET ${columnas.join(", ")} WHERE id_espacio = $${valores.length}`,
                valores
            );
        }
        return { mensaje: "Espacio actualizado correctamente", espacio: await this.obtener(id) };
    }

    // Eliminación LÓGICA. No se puede si hay reservas por venir.
    async eliminar(id: number) {
        await this.obtener(id);
        const futuras = await this.pool.query(
            `SELECT 1 FROM reservas_evento
             WHERE id_espacio = $1 AND estado = 'CONFIRMADA'
               AND (fecha + hora_fin) > (NOW() AT TIME ZONE $2::text) LIMIT 1`,
            [id, zonaHoraria()]
        );
        if (futuras.rows.length > 0) {
            throw new ConflictException("El espacio tiene reservas pendientes. Cancélalas antes de eliminarlo");
        }
        await this.pool.query("UPDATE espacios_evento SET activo = FALSE WHERE id_espacio = $1", [id]);
        return { mensaje: "Espacio eliminado correctamente" };
    }
}
