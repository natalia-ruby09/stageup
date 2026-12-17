import { ArgumentsHost, Catch } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import type { Response } from "express";

type Respuesta = [estado: number, mensaje: string];

// Mensajes claros según la regla de la base de datos que se rompió
const POR_RESTRICCION: Record<string, Respuesta> = {
    ux_agrupaciones_nombre: [409, "Ya existe una agrupación activa con ese nombre"],
    ux_integrantes_miembro: [409, "El músico ya es integrante de esa agrupación"],
    ux_integrantes_lider: [409, "La agrupación ya tiene un líder"],
    ux_invitaciones_pendiente: [409, "Ya hay una invitación pendiente para ese músico en esa agrupación"],
    ex_reservas_sala_sin_cruce: [409, "La sala ya está reservada en ese horario"],
    ex_reservas_evento_sin_cruce: [409, "El espacio ya está reservado en ese horario"],
    ux_reservas_evento_unica: [409, "El evento ya tiene un espacio reservado. Cancela esa reserva antes de elegir otro"],
    ux_contrataciones_vigente: [409, "Esa banda ya está contratada (o tiene una propuesta pendiente) para este evento"],
    ux_contrataciones_solista_vigente: [409, "Ese solista ya está contratado (o tiene una propuesta pendiente) para este evento"],
    ux_solicitudes_pendiente_banda: [409, "Esa banda ya tiene una solicitud pendiente para este evento"],
    ux_solicitudes_pendiente_solista: [409, "Ya tienes una solicitud pendiente como solista para este evento"],
    salas_nombre_key: [409, "Ya existe una sala con ese nombre"],
    equipamiento_nombre_key: [409, "Ya existe un equipo con ese nombre"],
    espacios_evento_nombre_key: [409, "Ya existe un espacio con ese nombre"],
    musicos_id_usuario_key: [409, "Ya tienes un perfil de músico"]
};

// Respuesta general según el tipo de error de PostgreSQL
const POR_CODIGO: Record<string, Respuesta> = {
    "23505": [409, "Ya existe un registro con esos datos"],
    "23P01": [409, "El horario se cruza con otra reserva"],
    "23514": [400, "Los datos no cumplen las reglas del sistema"],
    "23503": [400, "Se hace referencia a un registro que no existe"],
    "23502": [400, "Falta un dato obligatorio"],
    "22P02": [400, "Uno de los datos tiene un formato inválido"],
    "22007": [400, "Fecha u hora inválida"],
    "22008": [400, "Fecha u hora inválida"],
    "22003": [400, "Un número está fuera del rango permitido"],
    "22001": [400, "Un texto es demasiado largo"]
};

interface ErrorPostgres {
    code: string;
    constraint?: string;
    severity?: string;
}

function esErrorPostgres(error: unknown): error is ErrorPostgres {
    const e = error as ErrorPostgres;
    return typeof e === "object" && e !== null && typeof e.code === "string" && /^[0-9A-Z]{5}$/.test(e.code) && "severity" in e;
}

/**
 * Convierte los errores de PostgreSQL en respuestas HTTP claras
 * (409 si algo ya existe o se cruza, 400 si un dato no es válido).
 * Cualquier otro error sigue el camino normal de Nest.
 */
@Catch()
export class FiltroPostgres extends BaseExceptionFilter {
    catch(excepcion: unknown, host: ArgumentsHost) {
        if (!esErrorPostgres(excepcion)) {
            super.catch(excepcion, host);
            return;
        }

        const respuesta =
            (excepcion.constraint && POR_RESTRICCION[excepcion.constraint]) || POR_CODIGO[excepcion.code];

        if (!respuesta) {
            console.error("Error de base de datos no controlado:", excepcion);
            super.catch(excepcion, host);
            return;
        }

        const [estado, mensaje] = respuesta;
        host.switchToHttp().getResponse<Response>().status(estado).json({
            statusCode: estado,
            error: estado === 409 ? "Conflict" : "Bad Request",
            message: mensaje
        });
    }
}
