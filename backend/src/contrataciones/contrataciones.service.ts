import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException
} from "@nestjs/common";
import type { Pool } from "pg";
import { esFuturo, zonaHoraria } from "../common/fechas";
import type { UsuarioToken } from "../common/tipos";
import { CrearContratacionDto, ESTADOS_CONTRATACION } from "./dto/contratacion.dto";

// $1 = id del usuario, $2 = zona horaria. Las columnas "es_*" y "evento_*" sirven para
// decidir qué puede hacer cada persona y no se muestran tal cual al cliente.
const SELECT_CONTRATACION = `
    SELECT * FROM (
        SELECT c.id_contratacion, c.id_evento, ev.nombre AS evento, ev.fecha_evento,
               to_char(ev.hora_inicio, 'HH24:MI') AS hora_inicio, to_char(ev.hora_fin, 'HH24:MI') AS hora_fin,
               uo.nombre || ' ' || uo.apellido AS organizador,
               c.id_agrupacion, c.id_musico, a.nombre AS agrupacion,
               COALESCE(a.nombre, us.nombre || ' ' || us.apellido) AS artista,
               CASE WHEN c.id_musico IS NULL THEN 'BANDA' ELSE 'SOLISTA' END AS tipo_artista,
               c.es_demo,
               c.monto_acordado, c.porcentaje_comision, c.monto_comision, c.monto_agrupacion,
               c.estado, c.fecha_creacion, c.fecha_actualizacion,
               (ev.id_organizador = $1) AS es_organizador,
               (EXISTS (SELECT 1 FROM integrantes i JOIN musicos m ON m.id_musico = i.id_musico
                        WHERE i.id_agrupacion = c.id_agrupacion AND i.activo AND m.id_usuario = $1)
                OR ms.id_usuario = $1) AS es_integrante,
               (EXISTS (SELECT 1 FROM integrantes i JOIN musicos m ON m.id_musico = i.id_musico
                        WHERE i.id_agrupacion = c.id_agrupacion AND i.activo AND i.es_lider AND m.id_usuario = $1)
                OR ms.id_usuario = $1) AS es_lider,
               ((ev.fecha_evento + ev.hora_inicio) <= (NOW() AT TIME ZONE $2::text)) AS evento_iniciado,
               ((ev.fecha_evento + ev.hora_fin) <= (NOW() AT TIME ZONE $2::text)) AS evento_finalizado
        FROM contrataciones c
        JOIN eventos ev      ON ev.id_evento = c.id_evento
        JOIN usuarios uo     ON uo.id_usuario = ev.id_organizador
        LEFT JOIN agrupaciones a ON a.id_agrupacion = c.id_agrupacion
        LEFT JOIN musicos ms     ON ms.id_musico = c.id_musico
        LEFT JOIN usuarios us    ON us.id_usuario = ms.id_usuario
    ) t
`;

interface FilaContratacion {
    estado: string;
    es_organizador: boolean;
    es_integrante: boolean;
    es_lider: boolean;
    evento_iniciado: boolean;
    evento_finalizado: boolean;
    [campo: string]: unknown;
}

// A qué estados se puede pasar desde cada estado (sin importar quién lo pida)
const TRANSICIONES: Record<string, string[]> = {
    PENDIENTE: ["ACEPTADA", "RECHAZADA", "CANCELADA"],
    ACEPTADA: ["CANCELADA", "COMPLETADA"]
};

@Injectable()
export class ContratacionesService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    // ¿Puede esta persona pasar la contratación a ese estado? (sin mirar fechas)
    private tienePermiso(c: FilaContratacion, rol: string, nuevo: string): boolean {
        const admin = rol === "ADMINISTRADOR";
        if (nuevo === "ACEPTADA" || nuevo === "RECHAZADA") return admin || c.es_lider;
        if (nuevo === "COMPLETADA") return admin || c.es_organizador;
        // CANCELADA: el organizador; el líder solo si ya había aceptado
        return admin || c.es_organizador || (c.es_lider && c.estado === "ACEPTADA");
    }

    // Lista de acciones que la persona puede hacer ahora mismo (para mostrar botones en la pantalla)
    private accionesDisponibles(c: FilaContratacion, rol: string): string[] {
        return (TRANSICIONES[c.estado] ?? []).filter((nuevo) => {
            if (!this.tienePermiso(c, rol, nuevo)) return false;
            if ((nuevo === "ACEPTADA" || nuevo === "RECHAZADA") && c.evento_iniciado) return false;
            if (nuevo === "COMPLETADA" && !c.evento_finalizado) return false;
            return true;
        });
    }

    private presentar(c: FilaContratacion, rol: string) {
        const { es_organizador, es_integrante, es_lider, evento_iniciado, evento_finalizado, ...publico } = c;
        void es_organizador, es_integrante, es_lider, evento_iniciado, evento_finalizado;
        return { ...publico, acciones: this.accionesDisponibles(c, rol) };
    }

    // Cada rol ve solo lo suyo: el cliente, las de sus eventos; el músico, lo suyo (como solista o en sus bandas); el admin, todo
    private filtroAcceso(rol: string): string {
        if (rol === "ADMINISTRADOR") return "TRUE";
        if (rol === "CLIENTE") return "t.es_organizador";
        return "t.es_integrante";
    }

    async listar(usuario: UsuarioToken, estado?: string) {
        if (estado && !ESTADOS_CONTRATACION.includes(estado)) {
            throw new BadRequestException(`El estado debe ser uno de: ${ESTADOS_CONTRATACION.join(", ")}`);
        }
        const valores: unknown[] = [usuario.sub, zonaHoraria()];
        let filtro = "";
        if (estado) {
            valores.push(estado);
            filtro = `AND t.estado = $3`;
        }
        const r = await this.pool.query(
            `${SELECT_CONTRATACION}
             WHERE ${this.filtroAcceso(usuario.rol)} ${filtro}
             ORDER BY t.fecha_evento DESC, t.id_contratacion DESC`,
            valores
        );
        return r.rows.map((c) => this.presentar(c as FilaContratacion, usuario.rol));
    }

    private async buscar(id: number, usuario: UsuarioToken): Promise<FilaContratacion> {
        const r = await this.pool.query(
            `${SELECT_CONTRATACION} WHERE t.id_contratacion = $3 AND ${this.filtroAcceso(usuario.rol)}`,
            [usuario.sub, zonaHoraria(), id]
        );
        if (r.rows.length === 0) {
            // Se responde igual si no existe o si no es tuya, para no revelar contrataciones ajenas
            throw new NotFoundException("No se encontró la contratación");
        }
        return r.rows[0] as FilaContratacion;
    }

    async obtener(id: number, usuario: UsuarioToken) {
        return this.presentar(await this.buscar(id, usuario), usuario.rol);
    }

    async crear(usuario: UsuarioToken, datos: CrearContratacionDto) {
        const evento = await this.pool.query(
            `SELECT id_organizador, estado, fecha_evento, to_char(hora_inicio, 'HH24:MI') AS hora_inicio
             FROM eventos WHERE id_evento = $1 AND activo = TRUE`,
            [datos.id_evento]
        );
        if (evento.rows.length === 0) {
            throw new NotFoundException("No se encontró el evento");
        }
        const ev = evento.rows[0];
        if (usuario.rol !== "ADMINISTRADOR" && ev.id_organizador !== usuario.sub) {
            throw new ForbiddenException("Solo el organizador del evento puede contratar artistas");
        }
        if (ev.estado !== "PROGRAMADO") {
            throw new ConflictException("No se puede contratar para un evento cancelado");
        }
        if (!(await esFuturo(this.pool, ev.fecha_evento, ev.hora_inicio))) {
            throw new BadRequestException("El evento ya comenzó o terminó");
        }

        // Se contrata a una banda O a un solista, nunca a ambos a la vez
        const tieneBanda = datos.id_agrupacion !== undefined && datos.id_agrupacion !== null;
        const tieneSolista = datos.id_musico !== undefined && datos.id_musico !== null;
        if (tieneBanda === tieneSolista) {
            throw new BadRequestException("Indica a quién contratas: una banda (id_agrupacion) o un solista (id_musico)");
        }
        if (tieneBanda) {
            const agrupacion = await this.pool.query(
                "SELECT 1 FROM agrupaciones WHERE id_agrupacion = $1 AND activo = TRUE",
                [datos.id_agrupacion]
            );
            if (agrupacion.rows.length === 0) {
                throw new NotFoundException("No se encontró la banda");
            }
        } else {
            const musico = await this.pool.query(
                "SELECT 1 FROM musicos WHERE id_musico = $1 AND activo = TRUE",
                [datos.id_musico]
            );
            if (musico.rows.length === 0) {
                throw new NotFoundException("No se encontró el músico solista");
            }
        }

        // No se envían la comisión ni el pago al artista: la base de datos los calcula sola.
        // Si ese artista ya está contratado para el evento, la base lo rechaza (se responde 409).
        const r = await this.pool.query(
            `INSERT INTO contrataciones (id_evento, id_agrupacion, id_musico, monto_acordado)
             VALUES ($1, $2, $3, $4) RETURNING id_contratacion`,
            [datos.id_evento, datos.id_agrupacion ?? null, datos.id_musico ?? null, datos.monto_acordado]
        );
        return {
            mensaje: tieneBanda
                ? "Propuesta de contratación enviada a la banda"
                : "Propuesta de contratación enviada al solista",
            contratacion: await this.obtener(r.rows[0].id_contratacion, usuario)
        };
    }

    async cambiarEstado(id: number, usuario: UsuarioToken, nuevo: string) {
        const c = await this.buscar(id, usuario);

        // 1) ¿Es un cambio posible? (por ejemplo, una RECHAZADA ya no cambia)
        if (!(TRANSICIONES[c.estado] ?? []).includes(nuevo)) {
            throw new ConflictException(`No se puede pasar una contratación de ${c.estado} a ${nuevo}`);
        }
        // 2) ¿Tiene permiso quien lo pide?
        if (!this.tienePermiso(c, usuario.rol, nuevo)) {
            throw new ForbiddenException("No tienes permiso para hacer este cambio en la contratación");
        }
        // 3) ¿Es el momento correcto respecto a la fecha del evento?
        if ((nuevo === "ACEPTADA" || nuevo === "RECHAZADA") && c.evento_iniciado) {
            throw new BadRequestException("El evento ya comenzó: ya no se puede responder la propuesta");
        }
        if (nuevo === "COMPLETADA" && !c.evento_finalizado) {
            throw new BadRequestException("El evento aún no termina: no se puede marcar como completada");
        }

        await this.pool.query(
            "UPDATE contrataciones SET estado = $1, fecha_actualizacion = NOW() WHERE id_contratacion = $2",
            [nuevo, id]
        );
        return { mensaje: `Contratación ${nuevo.toLowerCase()}`, contratacion: await this.obtener(id, usuario) };
    }

    // ------------------------------------------------------------------
    // Ingresos de StageUp por sus tres fuentes (para el administrador)
    // ------------------------------------------------------------------
    // incluirDemo = false deja fuera los datos de demostración y muestra solo los ingresos reales
    async resumenIngresos(incluirDemo = true) {
        const demo = await this.pool.query(
            `SELECT (EXISTS (SELECT 1 FROM reservas_sala WHERE es_demo)
                  OR EXISTS (SELECT 1 FROM reservas_evento WHERE es_demo)
                  OR EXISTS (SELECT 1 FROM contrataciones WHERE es_demo)) AS hay_demo`
        );
        const salas = await this.pool.query(
            `SELECT COUNT(*)::int AS reservas, COALESCE(SUM(monto_total), 0) AS monto
             FROM reservas_sala WHERE estado = 'CONFIRMADA' AND ($1 OR NOT es_demo)`,
            [incluirDemo]
        );
        const espacios = await this.pool.query(
            `SELECT COUNT(*)::int AS reservas, COALESCE(SUM(monto_total), 0) AS monto
             FROM reservas_evento WHERE estado = 'CONFIRMADA' AND ($1 OR NOT es_demo)`,
            [incluirDemo]
        );
        const comisiones = await this.pool.query(
            `SELECT COUNT(*)::int AS contrataciones,
                    COALESCE(SUM(monto_acordado), 0) AS monto_acordado,
                    COALESCE(SUM(monto_comision), 0) AS comision
             FROM contrataciones WHERE estado IN ('ACEPTADA', 'COMPLETADA') AND ($1 OR NOT es_demo)`,
            [incluirDemo]
        );
        const porMes = await this.pool.query(
            `SELECT mes, SUM(salas) AS salas, SUM(espacios) AS espacios, SUM(comisiones) AS comisiones
             FROM (
                 SELECT to_char(fecha, 'YYYY-MM') AS mes, monto_total AS salas, 0 AS espacios, 0 AS comisiones
                   FROM reservas_sala WHERE estado = 'CONFIRMADA' AND ($1 OR NOT es_demo)
                 UNION ALL
                 SELECT to_char(fecha, 'YYYY-MM'), 0, monto_total, 0
                   FROM reservas_evento WHERE estado = 'CONFIRMADA' AND ($1 OR NOT es_demo)
                 UNION ALL
                 SELECT to_char(ev.fecha_evento, 'YYYY-MM'), 0, 0, c.monto_comision
                   FROM contrataciones c JOIN eventos ev ON ev.id_evento = c.id_evento
                  WHERE c.estado IN ('ACEPTADA', 'COMPLETADA') AND ($1 OR NOT c.es_demo)
             ) t
             GROUP BY mes ORDER BY mes`,
            [incluirDemo]
        );

        const redondear = (n: number) => Math.round(n * 100) / 100;
        const totalIngresos = redondear(
            (salas.rows[0].monto as number) + (espacios.rows[0].monto as number) + (comisiones.rows[0].comision as number)
        );

        return {
            alquiler_salas: salas.rows[0],
            alquiler_espacios: espacios.rows[0],
            comisiones: comisiones.rows[0],
            total_ingresos: totalIngresos,
            hay_demo: demo.rows[0].hay_demo as boolean,
            incluye_demo: incluirDemo,
            por_mes: porMes.rows
        };
    }
}
