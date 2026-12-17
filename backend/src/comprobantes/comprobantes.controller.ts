import {
    Controller,
    ForbiddenException,
    Get,
    Inject,
    NotFoundException,
    Param,
    ParseIntPipe,
    Req,
    Res,
    StreamableFile,
    UseGuards
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiProduces, ApiTags } from "@nestjs/swagger";
import type { Response } from "express";
import type { Pool } from "pg";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import type { PeticionConUsuario } from "../common/tipos";
import { generarComprobantePdf } from "../reportes/pdf.util";

const NOTA =
    "Este documento es un comprobante de reserva. StageUp todavía no registra pagos, " +
    "por lo que no acredita que el importe haya sido cancelado.";

const bs = (n: unknown) => `Bs ${Number(n).toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dia = (f: unknown) => (f instanceof Date ? f.toISOString() : String(f)).slice(0, 10);
const codigo = (prefijo: string, id: number) => `${prefijo}-${String(id).padStart(5, "0")}`;

@ApiTags("Comprobantes")
@ApiBearerAuth()
@Controller("comprobantes")
@UseGuards(JwtAuthGuard, RolesGuard)
export class ComprobantesController {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    private enviar(res: Response, pdf: Buffer, nombre: string) {
        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${nombre}"`
        });
        return new StreamableFile(pdf);
    }

    @Get("sala/:id")
    @ApiOperation({ summary: "Comprobante en PDF de una reserva de sala (su dueño o el administrador)" })
    @ApiProduces("application/pdf")
    async sala(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Res({ passthrough: true }) res: Response
    ) {
        const r = await this.pool.query(
            `SELECT r.*, s.nombre AS sala, u.nombre || ' ' || u.apellido AS cliente,
                    to_char(r.hora_inicio, 'HH24:MI') AS h_ini, to_char(r.hora_fin, 'HH24:MI') AS h_fin,
                    ROUND(EXTRACT(EPOCH FROM (r.hora_fin - r.hora_inicio)) / 3600, 2) AS horas
             FROM reservas_sala r
             JOIN salas s ON s.id_sala = r.id_sala
             JOIN usuarios u ON u.id_usuario = r.id_usuario
             WHERE r.id_reserva_sala = $1`,
            [id]
        );
        if (r.rows.length === 0) throw new NotFoundException("No se encontró la reserva");
        const x = r.rows[0];
        if (req.user.rol !== "ADMINISTRADOR" && x.id_usuario !== req.user.sub) {
            throw new ForbiddenException("Solo puedes descargar tus propios comprobantes");
        }
        const pdf = await generarComprobantePdf({
            titulo: "Comprobante de reserva de sala",
            codigo: codigo("RS", id),
            estado: x.estado,
            datos: [
                ["Cliente", x.cliente],
                ["Sala reservada", x.sala],
                ["Fecha", dia(x.fecha)],
                ["Horario", `${x.h_ini} a ${x.h_fin}`],
                ["Cantidad de horas", String(Number(x.horas))],
                ["Precio por hora", bs(x.precio_hora_aplicado)]
            ],
            importes: [["Importe total", bs(x.monto_total)]],
            nota: NOTA
        });
        return this.enviar(res, pdf, `comprobante-sala-${id}.pdf`);
    }

    @Get("espacio/:idEvento")
    @ApiOperation({ summary: "Comprobante en PDF del alquiler de espacio de un evento (su organizador o el administrador)" })
    @ApiProduces("application/pdf")
    async espacio(
        @Param("idEvento", ParseIntPipe) idEvento: number,
        @Req() req: PeticionConUsuario,
        @Res({ passthrough: true }) res: Response
    ) {
        const r = await this.pool.query(
            `SELECT re.*, es.nombre AS espacio, es.ubicacion, e.nombre AS evento, e.id_organizador,
                    uo.nombre || ' ' || uo.apellido AS organizador,
                    to_char(re.hora_inicio, 'HH24:MI') AS h_ini, to_char(re.hora_fin, 'HH24:MI') AS h_fin
             FROM reservas_evento re
             JOIN espacios_evento es ON es.id_espacio = re.id_espacio
             JOIN eventos e ON e.id_evento = re.id_evento
             JOIN usuarios uo ON uo.id_usuario = e.id_organizador
             WHERE re.id_evento = $1
             ORDER BY re.id_reserva_evento DESC LIMIT 1`,
            [idEvento]
        );
        if (r.rows.length === 0) throw new NotFoundException("Ese evento no tiene un espacio reservado");
        const x = r.rows[0];
        if (req.user.rol !== "ADMINISTRADOR" && x.id_organizador !== req.user.sub) {
            throw new ForbiddenException("Solo puedes descargar los comprobantes de tus eventos");
        }
        const pdf = await generarComprobantePdf({
            titulo: "Comprobante de alquiler de espacio",
            codigo: codigo("RE", x.id_reserva_evento),
            estado: x.estado,
            datos: [
                ["Organizador", x.organizador],
                ["Espacio reservado", x.espacio],
                ["Ubicación", x.ubicacion],
                ["Evento relacionado", x.evento],
                ["Fecha", dia(x.fecha)],
                ["Horario", `${x.h_ini} a ${x.h_fin}`]
            ],
            importes: [["Importe total", bs(x.monto_total)]],
            nota: NOTA
        });
        return this.enviar(res, pdf, `comprobante-espacio-${x.id_reserva_evento}.pdf`);
    }

    @Get("contratacion/:id")
    @ApiOperation({ summary: "Comprobante en PDF de una contratación musical (el artista contratado o el administrador)" })
    @ApiProduces("application/pdf")
    async contratacion(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Res({ passthrough: true }) res: Response
    ) {
        const r = await this.pool.query(
            `SELECT c.*, COALESCE(a.nombre, us.nombre || ' ' || us.apellido) AS artista,
                    CASE WHEN c.id_musico IS NULL THEN 'Banda contratada' ELSE 'Solista contratado' END AS tipo_artista,
                    e.nombre AS evento, e.fecha_evento, e.id_organizador,
                    uo.nombre || ' ' || uo.apellido AS organizador,
                    (EXISTS (SELECT 1 FROM integrantes i
                              JOIN musicos m ON m.id_musico = i.id_musico
                             WHERE i.id_agrupacion = c.id_agrupacion AND m.id_usuario = $2)
                     OR ms.id_usuario = $2) AS es_integrante
             FROM contrataciones c
             LEFT JOIN agrupaciones a ON a.id_agrupacion = c.id_agrupacion
             LEFT JOIN musicos ms ON ms.id_musico = c.id_musico
             LEFT JOIN usuarios us ON us.id_usuario = ms.id_usuario
             JOIN eventos e ON e.id_evento = c.id_evento
             JOIN usuarios uo ON uo.id_usuario = e.id_organizador
             WHERE c.id_contratacion = $1`,
            [id, req.user.sub]
        );
        if (r.rows.length === 0) throw new NotFoundException("No se encontró la contratación");
        const x = r.rows[0];
        if (req.user.rol !== "ADMINISTRADOR" && x.id_organizador !== req.user.sub && !x.es_integrante) {
            throw new ForbiddenException("No participas en esta contratación");
        }
        const pdf = await generarComprobantePdf({
            titulo: "Comprobante de contratación musical",
            codigo: codigo("CT", id),
            estado: x.estado,
            datos: [
                ["Organizador", x.organizador],
                [x.tipo_artista, x.artista],
                ["Evento", x.evento],
                ["Fecha del evento", dia(x.fecha_evento)]
            ],
            importes: [
                ["Monto acordado", bs(x.monto_acordado)],
                [`Comisión de StageUp (${Number(x.porcentaje_comision)} %)`, bs(x.monto_comision)],
                ["Recibe el artista", bs(x.monto_agrupacion)]
            ],
            nota: NOTA
        });
        return this.enviar(res, pdf, `comprobante-contratacion-${id}.pdf`);
    }
}
