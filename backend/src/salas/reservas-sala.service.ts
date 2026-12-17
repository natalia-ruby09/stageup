import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException
} from "@nestjs/common";
import type { Pool } from "pg";
import { esFuturo, validarRangoHoras } from "../common/fechas";
import type { UsuarioToken } from "../common/tipos";
import { CrearReservaSalaDto } from "./dto/sala.dto";

const ESTADOS = ["CONFIRMADA", "CANCELADA"];

const SELECT_RESERVA = `
    SELECT r.id_reserva_sala, r.id_sala, s.nombre AS sala, r.id_usuario,
           u.nombre || ' ' || u.apellido AS usuario,
           r.fecha, to_char(r.hora_inicio, 'HH24:MI') AS hora_inicio, to_char(r.hora_fin, 'HH24:MI') AS hora_fin,
           r.precio_hora_aplicado, r.monto_total, r.estado, r.fecha_creacion
    FROM reservas_sala r
    JOIN salas s    ON s.id_sala = r.id_sala
    JOIN usuarios u ON u.id_usuario = r.id_usuario
`;

@Injectable()
export class ReservasSalaService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    async obtener(id: number) {
        const r = await this.pool.query(`${SELECT_RESERVA} WHERE r.id_reserva_sala = $1`, [id]);
        if (r.rows.length === 0) {
            throw new NotFoundException("No se encontró la reserva");
        }
        return r.rows[0];
    }

    async crear(usuario: UsuarioToken, datos: CrearReservaSalaDto) {
        validarRangoHoras(datos.hora_inicio, datos.hora_fin);

        const sala = await this.pool.query(
            "SELECT precio_hora FROM salas WHERE id_sala = $1 AND activo = TRUE",
            [datos.id_sala]
        );
        if (sala.rows.length === 0) {
            throw new NotFoundException("No se encontró la sala");
        }
        if (!(await esFuturo(this.pool, datos.fecha, datos.hora_inicio))) {
            throw new BadRequestException("No puedes reservar en una fecha y hora que ya pasaron");
        }

        // El precio se guarda al reservar; la base calcula sola el monto total.
        // Si el horario se cruza con otra reserva, la base lo rechaza (se responde 409).
        const r = await this.pool.query(
            `INSERT INTO reservas_sala (id_sala, id_usuario, fecha, hora_inicio, hora_fin, precio_hora_aplicado)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_reserva_sala`,
            [datos.id_sala, usuario.sub, datos.fecha, datos.hora_inicio, datos.hora_fin, sala.rows[0].precio_hora]
        );
        return { mensaje: "Reserva confirmada", reserva: await this.obtener(r.rows[0].id_reserva_sala) };
    }

    async mias(idUsuario: number, estado?: string) {
        if (estado && !ESTADOS.includes(estado)) {
            throw new BadRequestException(`El estado debe ser uno de: ${ESTADOS.join(", ")}`);
        }
        const valores: unknown[] = [idUsuario];
        let filtro = "";
        if (estado) {
            valores.push(estado);
            filtro = "AND r.estado = $2";
        }
        const r = await this.pool.query(
            `${SELECT_RESERVA} WHERE r.id_usuario = $1 ${filtro} ORDER BY r.fecha DESC, r.hora_inicio DESC`,
            valores
        );
        return r.rows;
    }

    // Lista general para el administrador, con filtros opcionales
    async todas(filtros: { desde?: string; hasta?: string; id_sala?: number; estado?: string }) {
        if (filtros.estado && !ESTADOS.includes(filtros.estado)) {
            throw new BadRequestException(`El estado debe ser uno de: ${ESTADOS.join(", ")}`);
        }
        const condiciones: string[] = ["TRUE"];
        const valores: unknown[] = [];
        if (filtros.desde) {
            valores.push(filtros.desde);
            condiciones.push(`r.fecha >= $${valores.length}::date`);
        }
        if (filtros.hasta) {
            valores.push(filtros.hasta);
            condiciones.push(`r.fecha <= $${valores.length}::date`);
        }
        if (filtros.id_sala) {
            valores.push(filtros.id_sala);
            condiciones.push(`r.id_sala = $${valores.length}`);
        }
        if (filtros.estado) {
            valores.push(filtros.estado);
            condiciones.push(`r.estado = $${valores.length}`);
        }
        const r = await this.pool.query(
            `${SELECT_RESERVA} WHERE ${condiciones.join(" AND ")} ORDER BY r.fecha DESC, r.hora_inicio DESC`,
            valores
        );
        return r.rows;
    }

    // Cancelar = cambiar el estado (la reserva no se borra). Solo su dueño o un administrador.
    async cancelar(id: number, usuario: UsuarioToken) {
        const reserva = await this.obtener(id);

        if (usuario.rol !== "ADMINISTRADOR" && reserva.id_usuario !== usuario.sub) {
            throw new ForbiddenException("Solo puedes cancelar tus propias reservas");
        }
        if (reserva.estado !== "CONFIRMADA") {
            throw new ConflictException("Esa reserva ya estaba cancelada");
        }
        if (usuario.rol !== "ADMINISTRADOR" && !(await esFuturo(this.pool, reserva.fecha, reserva.hora_inicio))) {
            throw new BadRequestException("La reserva ya comenzó o terminó, no se puede cancelar");
        }

        await this.pool.query("UPDATE reservas_sala SET estado = 'CANCELADA' WHERE id_reserva_sala = $1", [id]);
        return { mensaje: "Reserva cancelada correctamente", reserva: await this.obtener(id) };
    }
}
