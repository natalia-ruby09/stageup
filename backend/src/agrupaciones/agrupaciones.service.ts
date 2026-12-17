
import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException
} from "@nestjs/common";
import { Pool, PoolClient } from "pg";
import { CrearAgrupacionDto } from "./dto/crear-agrupacion.dto";
import { ActualizarAgrupacionDto } from "./dto/actualizar-agrupacion.dto";
import { CrearInvitacionDto } from "./dto/crear-invitacion.dto";
import { ResponderInvitacionDto } from "./dto/responder-invitacion.dto";
import { UsuarioToken } from "../musicos/musicos.service";

@Injectable()
export class AgrupacionesService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    private async obtenerIdMusico(idUsuario: number, client?: PoolClient): Promise<number> {
        const conexion = client ?? this.pool;

        const r = await conexion.query(
            `SELECT id_musico
             FROM musicos
             WHERE id_usuario = $1 AND activo = TRUE`,
            [idUsuario]
        );

        if (r.rows.length === 0) {
            throw new NotFoundException("No tienes un perfil de músico activo");
        }

        return r.rows[0].id_musico;
    }

    private manejarError(error: any): never {
        if (error.code === "23505") {
            throw new ConflictException("El registro ya existe o incumple una regla de unicidad");
        }

        if (error.code === "23514") {
            throw new BadRequestException("Los datos incumplen una regla de la base de datos");
        }

        if (error.code === "23503") {
            throw new BadRequestException("No se encontró uno de los registros relacionados");
        }

        throw error;
    }

    // El teléfono de contacto de una banda es el de su líder; solo lo ven clientes y administradores
    private conContacto<T extends { telefono_contacto: string | null }>(fila: T, usuario?: UsuarioToken): T {
        const puedeVer = usuario && (usuario.rol === "CLIENTE" || usuario.rol === "ADMINISTRADOR");
        return puedeVer ? fila : { ...fila, telefono_contacto: null };
    }

    async listar(usuario?: UsuarioToken) {
        const r = await this.pool.query(
            `SELECT
                a.id_agrupacion,
                a.nombre,
                a.genero_musical,
                a.descripcion,
                a.fecha_creacion,
                a.id_musico_creador,
                u.nombre AS nombre_creador,
                u.apellido AS apellido_creador,
                COUNT(i.id_integrante)::int AS total_integrantes,
                (SELECT ml.telefono FROM integrantes il JOIN musicos ml ON ml.id_musico = il.id_musico
                  WHERE il.id_agrupacion = a.id_agrupacion AND il.activo AND il.es_lider LIMIT 1) AS telefono_contacto
             FROM agrupaciones a
             INNER JOIN musicos m ON m.id_musico = a.id_musico_creador
             INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
             LEFT JOIN integrantes i
                ON i.id_agrupacion = a.id_agrupacion AND i.activo = TRUE
             WHERE a.activo = TRUE
             GROUP BY a.id_agrupacion, u.nombre, u.apellido
             ORDER BY a.fecha_creacion DESC`
        );

        return r.rows.map((f) => this.conContacto(f, usuario));
    }

    async obtener(id: number, usuario?: UsuarioToken) {
        const r = await this.pool.query(
            `SELECT
                a.id_agrupacion,
                a.nombre,
                a.genero_musical,
                a.descripcion,
                a.fecha_creacion,
                a.id_musico_creador,
                u.nombre AS nombre_creador,
                u.apellido AS apellido_creador,
                COUNT(i.id_integrante)::int AS total_integrantes,
                (SELECT ml.telefono FROM integrantes il JOIN musicos ml ON ml.id_musico = il.id_musico
                  WHERE il.id_agrupacion = a.id_agrupacion AND il.activo AND il.es_lider LIMIT 1) AS telefono_contacto
             FROM agrupaciones a
             INNER JOIN musicos m ON m.id_musico = a.id_musico_creador
             INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
             LEFT JOIN integrantes i
                ON i.id_agrupacion = a.id_agrupacion AND i.activo = TRUE
             WHERE a.id_agrupacion = $1 AND a.activo = TRUE
             GROUP BY a.id_agrupacion, u.nombre, u.apellido`,
            [id]
        );

        if (r.rows.length === 0) {
            throw new NotFoundException("No se encontró la agrupación");
        }

        return this.conContacto(r.rows[0], usuario);
    }

    async listarMias(idUsuario: number) {
        const idMusico = await this.obtenerIdMusico(idUsuario);

        const r = await this.pool.query(
            `SELECT
                a.id_agrupacion,
                a.nombre,
                a.genero_musical,
                a.descripcion,
                a.fecha_creacion,
                i.es_lider,
                i.fecha_ingreso
             FROM integrantes i
             INNER JOIN agrupaciones a ON a.id_agrupacion = i.id_agrupacion
             WHERE i.id_musico = $1
               AND i.activo = TRUE
               AND a.activo = TRUE
             ORDER BY i.fecha_ingreso DESC`,
            [idMusico]
        );

        return r.rows;
    }

    async crear(idUsuario: number, datos: CrearAgrupacionDto) {
        const client = await this.pool.connect();

        try {
            await client.query("BEGIN");

            const idMusico = await this.obtenerIdMusico(idUsuario, client);

            const nueva = await client.query(
                `INSERT INTO agrupaciones
                    (id_musico_creador, nombre, genero_musical, descripcion)
                 VALUES ($1, $2, $3, $4)
                 RETURNING id_agrupacion`,
                [
                    idMusico,
                    datos.nombre,
                    datos.genero_musical,
                    datos.descripcion || null
                ]
            );

            const idAgrupacion = nueva.rows[0].id_agrupacion;

            await client.query(
                `INSERT INTO integrantes
                    (id_agrupacion, id_musico, es_lider)
                 VALUES ($1, $2, TRUE)`,
                [idAgrupacion, idMusico]
            );

            await client.query("COMMIT");

            return {
                mensaje: "Agrupación creada correctamente. Ahora eres su líder.",
                agrupacion: await this.obtener(idAgrupacion)
            };
        } catch (error) {
            await client.query("ROLLBACK");
            this.manejarError(error);
        } finally {
            client.release();
        }
    }

    private async verificarLider(
        idAgrupacion: number,
        usuario: UsuarioToken
    ): Promise<void> {
        if (usuario.rol === "ADMINISTRADOR") {
            return;
        }

        const idMusico = await this.obtenerIdMusico(usuario.sub);

        const r = await this.pool.query(
            `SELECT 1
             FROM integrantes
             WHERE id_agrupacion = $1
               AND id_musico = $2
               AND es_lider = TRUE
               AND activo = TRUE`,
            [idAgrupacion, idMusico]
        );

        if (r.rows.length === 0) {
            throw new ForbiddenException("Solo el líder de la agrupación puede realizar esta acción");
        }
    }

    async actualizar(
        id: number,
        usuario: UsuarioToken,
        datos: ActualizarAgrupacionDto
    ) {
        await this.obtener(id);
        await this.verificarLider(id, usuario);

        const columnas: string[] = [];
        const valores: unknown[] = [];

        const campos: (keyof ActualizarAgrupacionDto)[] = [
            "nombre",
            "genero_musical",
            "descripcion"
        ];

        for (const campo of campos) {
            if (datos[campo] !== undefined) {
                valores.push(datos[campo] === "" ? null : datos[campo]);
                columnas.push(`${campo} = $${valores.length}`);
            }
        }

        if (columnas.length === 0) {
            throw new BadRequestException("No se recibieron datos para actualizar");
        }

        valores.push(id);

        try {
            await this.pool.query(
                `UPDATE agrupaciones
                 SET ${columnas.join(", ")}
                 WHERE id_agrupacion = $${valores.length}
                   AND activo = TRUE`,
                valores
            );
        } catch (error) {
            this.manejarError(error);
        }

        return {
            mensaje: "Agrupación actualizada correctamente",
            agrupacion: await this.obtener(id)
        };
    }

    async eliminar(id: number, usuario: UsuarioToken) {
        await this.obtener(id);
        await this.verificarLider(id, usuario);

        // No se puede eliminar una agrupación con contrataciones vigentes (propuestas pendientes o aceptadas)
        const vigentes = await this.pool.query(
            `SELECT 1 FROM contrataciones
             WHERE id_agrupacion = $1 AND estado IN ('PENDIENTE', 'ACEPTADA') LIMIT 1`,
            [id]
        );
        if (vigentes.rows.length > 0) {
            throw new ConflictException(
                "La agrupación tiene contrataciones vigentes. Recházalas o cancélalas antes de eliminarla"
            );
        }

        const client = await this.pool.connect();

        try {
            await client.query("BEGIN");

            await client.query(
                `UPDATE agrupaciones
                 SET activo = FALSE
                 WHERE id_agrupacion = $1`,
                [id]
            );

            await client.query(
                `UPDATE integrantes
                 SET activo = FALSE
                 WHERE id_agrupacion = $1 AND activo = TRUE`,
                [id]
            );

            await client.query(
                `UPDATE invitaciones
                 SET estado = 'CANCELADA',
                     fecha_respuesta = NOW()
                 WHERE id_agrupacion = $1
                   AND estado = 'PENDIENTE'`,
                [id]
            );

            await client.query("COMMIT");

            return { mensaje: "Agrupación eliminada correctamente" };
        } catch (error) {
            await client.query("ROLLBACK");
            this.manejarError(error);
        } finally {
            client.release();
        }
    }

    async listarIntegrantes(id: number) {
        await this.obtener(id);

        const r = await this.pool.query(
            `SELECT
                i.id_integrante,
                i.id_musico,
                i.es_lider,
                i.fecha_ingreso,
                u.nombre,
                u.apellido,
                m.instrumento,
                m.genero_musical,
                m.nivel_experiencia
             FROM integrantes i
             INNER JOIN musicos m ON m.id_musico = i.id_musico
             INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
             WHERE i.id_agrupacion = $1
               AND i.activo = TRUE
               AND m.activo = TRUE
               AND u.activo = TRUE
             ORDER BY i.es_lider DESC, i.fecha_ingreso`,
            [id]
        );

        return r.rows;
    }

    async listarInvitacionesRecibidas(idUsuario: number) {
        const idMusico = await this.obtenerIdMusico(idUsuario);

        const r = await this.pool.query(
            `SELECT
                inv.id_invitacion,
                inv.id_agrupacion,
                a.nombre AS nombre_agrupacion,
                inv.id_musico_remitente,
                u.nombre AS nombre_remitente,
                u.apellido AS apellido_remitente,
                inv.mensaje,
                inv.estado,
                inv.fecha_envio,
                inv.fecha_respuesta
             FROM invitaciones inv
             INNER JOIN agrupaciones a ON a.id_agrupacion = inv.id_agrupacion
             INNER JOIN musicos m ON m.id_musico = inv.id_musico_remitente
             INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
             WHERE inv.id_musico_invitado = $1
             ORDER BY inv.fecha_envio DESC`,
            [idMusico]
        );

        return r.rows;
    }

    async enviarInvitacion(
        idAgrupacion: number,
        usuario: UsuarioToken,
        datos: CrearInvitacionDto
    ) {
        await this.obtener(idAgrupacion);
        await this.verificarLider(idAgrupacion, usuario);

        const idRemitente = await this.obtenerIdMusico(usuario.sub);

        if (idRemitente === datos.id_musico_invitado) {
            throw new BadRequestException("No puedes enviarte una invitación a ti mismo");
        }

        const invitado = await this.pool.query(
            `SELECT id_musico
             FROM musicos
             WHERE id_musico = $1 AND activo = TRUE`,
            [datos.id_musico_invitado]
        );

        if (invitado.rows.length === 0) {
            throw new NotFoundException("No se encontró el perfil del músico invitado");
        }

        const pertenencia = await this.pool.query(
            `SELECT 1
             FROM integrantes
             WHERE id_musico = $1 AND activo = TRUE`,
            [datos.id_musico_invitado]
        );

        if (pertenencia.rows.length > 0) {
            throw new ConflictException("El músico ya pertenece a una agrupación activa");
        }

        try {
            const r = await this.pool.query(
                `INSERT INTO invitaciones
                    (id_agrupacion, id_musico_remitente, id_musico_invitado, mensaje)
                 VALUES ($1, $2, $3, $4)
                 RETURNING *`,
                [
                    idAgrupacion,
                    idRemitente,
                    datos.id_musico_invitado,
                    datos.mensaje || null
                ]
            );

            return {
                mensaje: "Invitación enviada correctamente",
                invitacion: r.rows[0]
            };
        } catch (error) {
            this.manejarError(error);
        }
    }

    async responderInvitacion(
        idInvitacion: number,
        idUsuario: number,
        datos: ResponderInvitacionDto
    ) {
        const client = await this.pool.connect();

        try {
            await client.query("BEGIN");

            const idMusico = await this.obtenerIdMusico(idUsuario, client);

            const invitacion = await client.query(
                `SELECT *
                 FROM invitaciones
                 WHERE id_invitacion = $1
                 FOR UPDATE`,
                [idInvitacion]
            );

            if (invitacion.rows.length === 0) {
                throw new NotFoundException("No se encontró la invitación");
            }

            const actual = invitacion.rows[0];

            if (actual.id_musico_invitado !== idMusico) {
                throw new ForbiddenException("Esta invitación no te pertenece");
            }

            if (actual.estado !== "PENDIENTE") {
                throw new ConflictException("Esta invitación ya fue respondida o cancelada");
            }

            const nuevoEstado = datos.respuesta === "ACEPTAR"
                ? "ACEPTADA"
                : "RECHAZADA";

            await client.query(
                `UPDATE invitaciones
                 SET estado = $1,
                     fecha_respuesta = NOW()
                 WHERE id_invitacion = $2`,
                [nuevoEstado, idInvitacion]
            );

            if (nuevoEstado === "ACEPTADA") {
                await client.query(
                    `INSERT INTO integrantes
                        (id_agrupacion, id_musico, es_lider)
                     VALUES ($1, $2, FALSE)`,
                    [actual.id_agrupacion, idMusico]
                );
            }

            await client.query("COMMIT");

            return {
                mensaje: nuevoEstado === "ACEPTADA"
                    ? "Has aceptado la invitación y ahora eres integrante de la agrupación"
                    : "Has rechazado la invitación",
                estado: nuevoEstado
            };
        } catch (error) {
            await client.query("ROLLBACK");
            this.manejarError(error);
        } finally {
            client.release();
        }
    }
}
