import { IsIn, IsInt, IsNumber, IsOptional, Max, Min } from "class-validator";

export const ESTADOS_CONTRATACION = ["PENDIENTE", "ACEPTADA", "RECHAZADA", "CANCELADA", "COMPLETADA"];

export class CrearContratacionDto {
    /** Evento para el que se contrata */
    @IsInt({ message: "id_evento debe ser un número entero" })
    @Min(1)
    id_evento!: number;

    /** Banda (agrupación) que se quiere contratar. Envía esto O id_musico, no ambos */
    @IsOptional()
    @IsInt({ message: "id_agrupacion debe ser un número entero" })
    @Min(1)
    id_agrupacion?: number;

    /** Músico solista que se quiere contratar (cantante o instrumentista solo) */
    @IsOptional()
    @IsInt({ message: "id_musico debe ser un número entero" })
    @Min(1)
    id_musico?: number;

    /** Monto acordado en bolivianos (Bs). StageUp calcula solo su comisión (10 %) y lo que recibe la agrupación */
    @IsNumber({ maxDecimalPlaces: 2 }, { message: "El monto debe ser un número con hasta 2 decimales" })
    @Min(0.01, { message: "El monto acordado debe ser mayor a 0" })
    @Max(99999999, { message: "El monto acordado es demasiado alto" })
    monto_acordado!: number;
}

export class CambiarEstadoContratacionDto {
    /**
     * Nuevo estado.
     * ACEPTADA o RECHAZADA: la decide el líder de la agrupación.
     * CANCELADA: el organizador (o el líder, si ya estaba aceptada).
     * COMPLETADA: el organizador, cuando el evento ya terminó.
     */
    @IsIn(["ACEPTADA", "RECHAZADA", "CANCELADA", "COMPLETADA"], {
        message: "El estado debe ser ACEPTADA, RECHAZADA, CANCELADA o COMPLETADA"
    })
    estado!: string;
}
