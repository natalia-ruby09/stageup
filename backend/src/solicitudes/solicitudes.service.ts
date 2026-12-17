import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException
} from "@nestjs/common";
import type { Pool } from "pg";
import { esFuturo } from "../common/fechas";
import { exigirIdMusico } from "../common/musico";
import { enTransaccion } from "../common/transaccion";
import type { UsuarioToken } from "../common/tipos";
import { AceptarSolicitudDto, CrearSolicitudDto } from "./dto/solicitud.dto";

const ESTADOS = ["PENDIENTE", "ACEPTADA", "RECHAZADA", "CANCELADA"];

// Una solicitud con los datos del evento y del artista que la envía
const SELECT_SOLICITUD = `
    SELECT s.id_solicitud, s.id_evento, ev.nombre AS evento, ev.fecha_evento,
           to_char(ev.hora_inicio, 'HH24:MI') AS hora_inicio, to_char(ev.hora_fin, 'HH24:MI') AS hora_fin,
           s.id_agrupacion, s.id_musico,
           COALESCE(a.nombre, u.nombre || ' ' || u.apellido) AS artista,
           CASE WHEN s.id_agrupacion IS NULL THEN 'SOLISTA' ELSE 'BANDA' END AS tipo_artista,
           u.nombre || ' ' || u.apellido AS solicitante,
           m.instrumento, m.genero_musical,
           s.mensaje, s.monto_propuesto, s.estado, s.id_contratacion,
           s.fecha_creacion, s.fecha_respuesta
    FROM solicitudes_evento s
    JOIN eventos ev       ON ev.id_evento = s.id_evento
    JOIN musicos m        ON m.id_musico = s.id_musico
    JOIN usuarios u       ON u.id_usuario = m.id_usuario
    LEFT JOIN agrupaciones a ON a.id_agrupacion = s.id_agrupacion
`;

@Injectable()
export class SolicitudesService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    // El músico (o líder de una banda) pide presentarse en un evento
    async crear(usuario: UsuarioToken, datos: CrearSolicitudDto) {
        const idMusico = await exigirIdMusico(this.pool, usuario.sub);

        const evento = await this.pool.query(
            `SELECT estado, fecha_evento, to_char(hora_inicio, 'HH24:MI') AS hora_inicio
             FROM eventos WHERE id_evento = $1 AND activo = TRUE`,
            [datos.id_evento]
        );
        if (evento.rows.length === 0) throw new NotFoundException("No se encontró el evento");
        const ev = evento.rows[0];
        if (ev.estado !== "PROGRAMADO") throw new ConflictException("Ese evento fue cancelado");
        if (!(await esFuturo(this.pool, ev.fecha_evento, ev.hora_inicio))) {
            throw new BadRequestException("El evento ya comenzó o terminó");
        }

        if (datos.id_agrupacion !== undefined && datos.id_agrupacion !== null) {
            // Solo el líder activo de la banda puede pedir presentarse en su nombre
            const lider = await this.pool.query(
                `SELECT 1 FROM integrantes i JOIN agrupaciones a ON a.id_agrupacion = i.id_agrupacion
                 WHERE i.id_agrupacion = $1 AND i.id_musico = $2 AND i.activo AND i.es_lider AND a.activo`,
                [datos.id_agrupacion, idMusico]
            );
            if (lider.rows.length === 0) {
                throw new ForbiddenException("Solo el líder de la banda puede pedir presentarse en su nombre");
            }
            // Si la banda ya está contratada en ese evento, no tiene sentido pedirlo otra vez
            const ya = await this.pool.query(
                `SELECT 1 FROM contrataciones WHERE id_evento = $1 AND id_agrupacion = $2
                   AND estado IN ('PENDIENTE', 'ACEPTADA')`,
                [datos.id_evento, datos.id_agrupacion]
            );
            if (ya.rows.length > 0) throw new ConflictException("Esa banda ya está contratada para este evento");
        } else {
            const ya = await this.pool.query(
                `SELECT 1 FROM contrataciones WHERE id_evento = $1 AND id_musico = $2
                   AND estado IN ('PENDIENTE', 'ACEPTADA')`,
                [datos.id_evento, idMusico]
            );
            if (ya.rows.length > 0) throw new ConflictException("Ya estás contratado para este evento");
        }

        // Si ya hay una solicitud pendiente igual, la base de datos la rechaza (se responde 409)
        const r = await this.pool.query(
            `INSERT INTO solicitudes_evento (id_evento, id_musico, id_agrupacion, mensaje, monto_propuesto)
             VALUES ($1, $2, $3, $4, $5) RETURNING id_solicitud`,
            [datos.id_evento, idMusico, datos.id_agrupacion ?? null, datos.mensaje?.trim() || null, datos.monto_propuesto ?? null]
        );
        return { mensaje: "Solicitud enviada. El organizador del evento la revisará", solicitud: await this.buscar(r.rows[0].id_solicitud) };
    }

    private async buscar(id: number) {
        const r = await this.pool.query(`${SELECT_SOLICITUD} WHERE s.id_solicitud = $1`, [id]);
        if (r.rows.length === 0) throw new NotFoundException("No se encontró la solicitud");
        return r.rows[0];
    }

    async listarMias(usuario: UsuarioToken) {
        const idMusico = await exigirIdMusico(this.pool, usuario.sub);
        const r = await this.pool.query(
            `${SELECT_SOLICITUD} WHERE s.id_musico = $1 ORDER BY s.fecha_creacion DESC, s.id_solicitud DESC`,
            [idMusico]
        );
        return r.rows;
    }

    // El administrador ve todas; el cliente, solo las de los eventos que él organiza
    async listarTodas(usuario: UsuarioToken, estado?: string) {
        if (estado && !ESTADOS.includes(estado)) {
            throw new BadRequestException(`El estado debe ser uno de: ${ESTADOS.join(", ")}`);
        }
        const r = await this.pool.query(
            `${SELECT_SOLICITUD} WHERE ($1::text IS NULL OR s.estado = $1)
               AND ($2 = 'ADMINISTRADOR' OR ev.id_organizador = $3)
             ORDER BY (s.estado = 'PENDIENTE') DESC, ev.fecha_evento, s.id_solicitud DESC`,
            [estado ?? null, usuario.rol, usuario.sub]
        );
        return r.rows;
    }

    // Solo el organizador del evento (o un administrador) atiende las solicitudes de ese evento
    private async exigirOrganizador(idEvento: number, usuario: UsuarioToken) {
        if (usuario.rol === "ADMINISTRADOR") return;
        const r = await this.pool.query("SELECT id_organizador FROM eventos WHERE id_evento = $1", [idEvento]);
        if (r.rows.length === 0 || r.rows[0].id_organizador !== usuario.sub) {
            throw new ForbiddenException("Solo el organizador del evento puede atender esta solicitud");
        }
    }

    // El músico retira su solicitud mientras siga pendiente
    async cancelar(id: number, usuario: UsuarioToken) {
        const idMusico = await exigirIdMusico(this.pool, usuario.sub);
        const s = await this.buscar(id);
        if (s.id_musico !== idMusico) throw new NotFoundException("No se encontró la solicitud");
        if (s.estado !== "PENDIENTE") throw new ConflictException("Solo se puede retirar una solicitud pendiente");
        await this.pool.query(
            "UPDATE solicitudes_evento SET estado = 'CANCELADA', fecha_respuesta = NOW() WHERE id_solicitud = $1",
            [id]
        );
        return { mensaje: "Solicitud retirada" };
    }

    async rechazar(id: number, usuario: UsuarioToken) {
        const s = await this.buscar(id);
        await this.exigirOrganizador(s.id_evento, usuario);
        if (s.estado !== "PENDIENTE") throw new ConflictException(`La solicitud ya está ${s.estado.toLowerCase()}`);
        await this.pool.query(
            "UPDATE solicitudes_evento SET estado = 'RECHAZADA', fecha_respuesta = NOW() WHERE id_solicitud = $1",
            [id]
        );
        return { mensaje: "Solicitud rechazada" };
    }

    // Aceptar = contratar: se crea la contratación ya ACEPTADA (el artista pidió presentarse, así que ya está de acuerdo)
    async aceptar(id: number, datos: AceptarSolicitudDto, usuario: UsuarioToken) {
        return enTransaccion(this.pool, async (db) => {
            const r = await db.query("SELECT * FROM solicitudes_evento WHERE id_solicitud = $1 FOR UPDATE", [id]);
            if (r.rows.length === 0) throw new NotFoundException("No se encontró la solicitud");
            const s = r.rows[0];
            await this.exigirOrganizador(s.id_evento, usuario);
            if (s.estado !== "PENDIENTE") throw new ConflictException(`La solicitud ya está ${String(s.estado).toLowerCase()}`);

            const ev = await db.query(
                `SELECT estado, fecha_evento, to_char(hora_inicio, 'HH24:MI') AS hora_inicio
                 FROM eventos WHERE id_evento = $1 AND activo = TRUE`,
                [s.id_evento]
            );
            if (ev.rows.length === 0 || ev.rows[0].estado !== "PROGRAMADO") {
                throw new ConflictException("El evento fue cancelado");
            }
            if (!(await esFuturo(db, ev.rows[0].fecha_evento, ev.rows[0].hora_inicio))) {
                throw new BadRequestException("El evento ya comenzó o terminó");
            }

            // Si el artista ya fue contratado por otra vía, la base lo rechaza (409) y no se guarda nada
            const c = await db.query(
                `INSERT INTO contrataciones (id_evento, id_agrupacion, id_musico, monto_acordado, estado)
                 VALUES ($1, $2, $3, $4, 'ACEPTADA') RETURNING id_contratacion`,
                [s.id_evento, s.id_agrupacion, s.id_agrupacion ? null : s.id_musico, datos.monto_acordado]
            );
            await db.query(
                `UPDATE solicitudes_evento SET estado = 'ACEPTADA', fecha_respuesta = NOW(), id_contratacion = $2
                 WHERE id_solicitud = $1`,
                [id, c.rows[0].id_contratacion]
            );
            return { mensaje: "Solicitud aceptada: el artista quedó contratado", id_contratacion: c.rows[0].id_contratacion };
        });
    }
}
