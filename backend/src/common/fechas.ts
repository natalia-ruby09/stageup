import { BadRequestException } from "@nestjs/common";
import type { Consultable } from "./tipos";

export const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
export const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

// Zona horaria con la que se decide si una fecha "ya pasó" (por defecto, Bolivia)
export const zonaHoraria = () => process.env.ZONA_HORARIA || "America/La_Paz";

export function aMinutos(hora: string): number {
    const [h, m] = hora.split(":").map(Number);
    return h * 60 + m;
}

// Comprueba que la hora de fin sea posterior a la de inicio
export function validarRangoHoras(inicio: string, fin: string) {
    if (aMinutos(fin) <= aMinutos(inicio)) {
        throw new BadRequestException("La hora de fin debe ser posterior a la hora de inicio");
    }
}

// true si la fecha y hora indicadas todavía no llegaron (según la hora de Bolivia)
export async function esFuturo(db: Consultable, fecha: string, hora: string): Promise<boolean> {
    const r = await db.query(
        "SELECT ($1::date + $2::time) > (NOW() AT TIME ZONE $3::text) AS futuro",
        [fecha, hora, zonaHoraria()]
    );
    return r.rows[0].futuro as boolean;
}
