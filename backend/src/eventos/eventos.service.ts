import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException
} from "@nestjs/common";
import type { Pool } from "pg";
import { enTransaccion } from "../common/transaccion";
import { esFuturo, validarRangoHoras, zonaHoraria } from "../common/fechas";
import type { UsuarioToken } from "../common/tipos";
import { ActualizarEventoDto, CrearEventoDto } from "./dto/evento.dto";

// Cada evento trae su espacio (si ya lo reservó) y los artistas (bandas y solistas) confirmados
const SELECT_EVENTO = `
    SELECT e.id_evento, e.id_organizador, uo.nombre || ' ' || uo.apellido AS organizador,
           e.nombre, e.descripcion, e.fecha_evento,
           to_char(e.hora_inicio, 'HH24:MI') AS hora_inicio, to_char(e.hora_fin, 'HH24:MI') AS hora_fin,
           e.estado,
           (SELECT json_build_object(
                       'id_reserva_evento', re.id_reserva_evento,
                       'id_espacio', es.id_espacio,
                       'nombre', es.nombre,
                       'ubicacion', es.ubicacion,
                       'capacidad', es.capacidad,
                       'monto_total', re.monto_total)
            FROM reservas_evento re
            JOIN espacios_evento es ON es.id_espacio = re.id_espacio
            WHERE re.id_evento = e.id_evento AND re.estado = 'CONFIRMADA') AS espacio,
           COALESCE((SELECT json_agg(json_build_object(
                                 'id_agrupacion', a.id_agrupacion,
                                 'nombre', a.nombre,
                                 'genero_musical', a.genero_musical) ORDER BY a.nombre)
                     FROM contrataciones c
                     JOIN agrupaciones a ON a.id_agrupacion = c.id_agrupacion
                     WHERE c.id_evento = e.id_evento AND c.estado IN ('ACEPTADA', 'COMPLETADA')), '[]'::json) AS agrupaciones,
           COALESCE((SELECT json_agg(x ORDER BY x.nombre)
                     FROM (
                         SELECT 'BANDA' AS tipo, a.id_agrupacion, NULL::int AS id_musico, a.nombre,
                                a.genero_musical, NULL::text AS instrumento
                           FROM contrataciones c
                           JOIN agrupaciones a ON a.id_agrupacion = c.id_agrupacion
                          WHERE c.id_evento = e.id_evento AND c.estado IN ('ACEPTADA', 'COMPLETADA')
                         UNION ALL
                         SELECT 'SOLISTA', NULL, m.id_musico, um.nombre || ' ' || um.apellido,
                                m.genero_musical, m.instrumento
                           FROM contrataciones c
                           JOIN musicos m ON m.id_musico = c.id_musico
                           JOIN usuarios um ON um.id_usuario = m.id_usuario
                          WHERE c.id_evento = e.id_evento AND c.estado IN ('ACEPTADA', 'COMPLETADA')
                     ) x), '[]'::json) AS artistas,
           (SELECT COUNT(*)::int FROM contrataciones c
             WHERE c.id_evento = e.id_evento AND c.estado IN ('PENDIENTE', 'ACEPTADA')) AS contrataciones_vigentes
    FROM eventos e
    JOIN usuarios uo ON uo.id_usuario = e.id_organizador
`;

@Injectable()
export class EventosService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    // Próximos eventos programados (se pueden ver sin iniciar sesión)
    async listarProximos() {
        const r = await this.pool.query(
            `${SELECT_EVENTO}
             WHERE e.activo AND e.estado = 'PROGRAMADO'
               AND (e.fecha_evento + e.hora_fin) >= (NOW() AT TIME ZONE $1::text)
             ORDER BY e.fecha_evento, e.hora_inicio`,
            [zonaHoraria()]
        );
        return r.rows;
    }

    // El administrador gestiona todos los eventos (los suyos y los demás); cualquier otro rol, solo los suyos
    async misEventos(idUsuario: number, rol: string) {
        const r = await this.pool.query(
            `${SELECT_EVENTO} WHERE ($2 = 'ADMINISTRADOR' OR e.id_organizador = $1) AND e.activo
             ORDER BY e.fecha_evento DESC, e.hora_inicio DESC`,
            [idUsuario, rol]
        );
        return r.rows;
    }

    async obtener(id: number) {
        const r = await this.pool.query(`${SELECT_EVENTO} WHERE e.id_evento = $1 AND e.activo`, [id]);
        if (r.rows.length === 0) {
            throw new NotFoundException("No se encontró el evento");
        }
        return r.rows[0];
    }

    // Solo el organizador dueño del evento o un administrador
    private exigirDueno(evento: { id_organizador: number }, usuario: UsuarioToken) {
        if (usuario.rol !== "ADMINISTRADOR" && evento.id_organizador !== usuario.sub) {
            throw new ForbiddenException("Solo el organizador del evento puede hacer esto");
        }
    }

    async crear(usuario: UsuarioToken, datos: CrearEventoDto) {
        validarRangoHoras(datos.hora_inicio, datos.hora_fin);
        if (!(await esFuturo(this.pool, datos.fecha_evento, datos.hora_inicio))) {
            throw new BadRequestException("La fecha y hora del evento ya pasaron");
        }
        const r = await this.pool.query(
            `INSERT INTO eventos (id_organizador, nombre, descripcion, fecha_evento, hora_inicio, hora_fin)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_evento`,
            [usuario.sub, datos.nombre, datos.descripcion || null, datos.fecha_evento, datos.hora_inicio, datos.hora_fin]
        );
        return { mensaje: "Evento creado correctamente", evento: await this.obtener(r.rows[0].id_evento) };
    }

    async actualizar(id: number, usuario: UsuarioToken, datos: ActualizarEventoDto) {
        const evento = await this.obtener(id);
        this.exigirDueno(evento, usuario);
        if (evento.estado !== "PROGRAMADO") {
            throw new ConflictException("Un evento cancelado no se puede modificar");
        }

        const cambiaHorario =
            datos.fecha_evento !== undefined || datos.hora_inicio !== undefined || datos.hora_fin !== undefined;

        if (cambiaHorario) {
            const fecha = datos.fecha_evento ?? evento.fecha_evento;
            const inicio = datos.hora_inicio ?? evento.hora_inicio;
            const fin = datos.hora_fin ?? evento.hora_fin;
            validarRangoHoras(inicio, fin);
            if (!(await esFuturo(this.pool, fecha, inicio))) {
                throw new BadRequestException("La nueva fecha y hora del evento ya pasaron");
            }
            if (evento.espacio) {
                throw new ConflictException(
                    "El evento ya tiene un espacio reservado. Cancela esa reserva antes de cambiar la fecha u hora"
                );
            }
        }

        const columnas: string[] = [];
        const valores: unknown[] = [];
        for (const campo of ["nombre", "descripcion", "fecha_evento", "hora_inicio", "hora_fin"] as const) {
            if (datos[campo] !== undefined) {
                valores.push(datos[campo] === "" ? null : datos[campo]);
                columnas.push(`${campo} = $${valores.length}`);
            }
        }
        if (columnas.length > 0) {
            valores.push(id);
            await this.pool.query(`UPDATE eventos SET ${columnas.join(", ")} WHERE id_evento = $${valores.length}`, valores);
        }
        return { mensaje: "Evento actualizado correctamente", evento: await this.obtener(id) };
    }

    // Eliminación LÓGICA: el evento queda cancelado e inactivo, y se liberan su espacio y sus contrataciones
    async eliminar(id: number, usuario: UsuarioToken) {
        const evento = await this.obtener(id);
        this.exigirDueno(evento, usuario);

        await enTransaccion(this.pool, async (db) => {
            await db.query("UPDATE eventos SET estado = 'CANCELADO', activo = FALSE WHERE id_evento = $1", [id]);
            await db.query(
                "UPDATE reservas_evento SET estado = 'CANCELADA' WHERE id_evento = $1 AND estado = 'CONFIRMADA'",
                [id]
            );
            await db.query(
                `UPDATE contrataciones SET estado = 'CANCELADA', fecha_actualizacion = NOW()
                 WHERE id_evento = $1 AND estado IN ('PENDIENTE', 'ACEPTADA')`,
                [id]
            );
            await db.query(
                `UPDATE solicitudes_evento SET estado = 'CANCELADA', fecha_respuesta = NOW()
                 WHERE id_evento = $1 AND estado = 'PENDIENTE'`,
                [id]
            );
        });
        return { mensaje: "Evento cancelado correctamente" };
    }

    // ------------------------------------------------------------------
    // Reserva del espacio del evento
    // ------------------------------------------------------------------
    async reservarEspacio(idEvento: number, usuario: UsuarioToken, idEspacio: number) {
        const evento = await this.obtener(idEvento);
        this.exigirDueno(evento, usuario);

        if (evento.estado !== "PROGRAMADO") {
            throw new ConflictException("No se puede reservar un espacio para un evento cancelado");
        }
        if (!(await esFuturo(this.pool, evento.fecha_evento, evento.hora_inicio))) {
            throw new BadRequestException("El evento ya pasó");
        }

        const espacio = await this.pool.query(
            "SELECT precio_evento FROM espacios_evento WHERE id_espacio = $1 AND activo = TRUE",
            [idEspacio]
        );
        if (espacio.rows.length === 0) {
            throw new NotFoundException("No se encontró el espacio");
        }

        // La reserva usa la fecha y horario del evento. Si el espacio ya está ocupado a esa hora
        // (o el evento ya tiene espacio), la base de datos lo rechaza y se responde 409.
        const r = await this.pool.query(
            `INSERT INTO reservas_evento (id_espacio, id_evento, fecha, hora_inicio, hora_fin, monto_total)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_reserva_evento`,
            [idEspacio, idEvento, evento.fecha_evento, evento.hora_inicio, evento.hora_fin, espacio.rows[0].precio_evento]
        );
        return {
            mensaje: "Espacio reservado correctamente",
            id_reserva_evento: r.rows[0].id_reserva_evento,
            evento: await this.obtener(idEvento)
        };
    }

    async cancelarReservaEspacio(idEvento: number, usuario: UsuarioToken) {
        const evento = await this.obtener(idEvento);
        this.exigirDueno(evento, usuario);

        const r = await this.pool.query(
            "UPDATE reservas_evento SET estado = 'CANCELADA' WHERE id_evento = $1 AND estado = 'CONFIRMADA'",
            [idEvento]
        );
        if (r.rowCount === 0) {
            throw new NotFoundException("El evento no tiene un espacio reservado");
        }
        return { mensaje: "Reserva del espacio cancelada", evento: await this.obtener(idEvento) };
    }

    // Lista general de reservas de espacios (administrador)
    async todasLasReservas(estado?: string) {
        if (estado && !["CONFIRMADA", "CANCELADA"].includes(estado)) {
            throw new BadRequestException("El estado debe ser CONFIRMADA o CANCELADA");
        }
        const valores: unknown[] = [];
        let filtro = "";
        if (estado) {
            valores.push(estado);
            filtro = "WHERE re.estado = $1";
        }
        const r = await this.pool.query(
            `SELECT re.id_reserva_evento, re.id_espacio, es.nombre AS espacio,
                    re.id_evento, ev.nombre AS evento, uo.nombre || ' ' || uo.apellido AS organizador,
                    re.fecha, to_char(re.hora_inicio, 'HH24:MI') AS hora_inicio, to_char(re.hora_fin, 'HH24:MI') AS hora_fin,
                    re.monto_total, re.estado, re.fecha_creacion
             FROM reservas_evento re
             JOIN espacios_evento es ON es.id_espacio = re.id_espacio
             JOIN eventos ev         ON ev.id_evento = re.id_evento
             JOIN usuarios uo        ON uo.id_usuario = ev.id_organizador
             ${filtro}
             ORDER BY re.fecha DESC, re.hora_inicio DESC`,
            valores
        );
        return r.rows;
    }
}
