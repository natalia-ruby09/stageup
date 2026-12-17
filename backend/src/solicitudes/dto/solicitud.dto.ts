import { IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

export class CrearSolicitudDto {
    /** Evento en el que quiere presentarse */
    @IsInt({ message: "id_evento debe ser un número entero" })
    @Min(1)
    id_evento!: number;

    /** Banda con la que se presenta (debes ser su líder). Si no se envía, se presenta como solista */
    @IsOptional()
    @IsInt({ message: "id_agrupacion debe ser un número entero" })
    @Min(1)
    id_agrupacion?: number;

    @IsOptional()
    @IsString()
    @MaxLength(300, { message: "El mensaje no puede pasar de 300 caracteres" })
    mensaje?: string;

    /** Pago que propone (opcional), en bolivianos */
    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 }, { message: "El monto debe ser un número con hasta 2 decimales" })
    @Min(0.01, { message: "El monto propuesto debe ser mayor a 0" })
    @Max(99999999, { message: "El monto propuesto es demasiado alto" })
    monto_propuesto?: number;
}

export class AceptarSolicitudDto {
    /** Monto que se acuerda con el artista. StageUp calcula solo su comisión (10 %) */
    @IsNumber({ maxDecimalPlaces: 2 }, { message: "El monto debe ser un número con hasta 2 decimales" })
    @Min(0.01, { message: "El monto acordado debe ser mayor a 0" })
    @Max(99999999, { message: "El monto acordado es demasiado alto" })
    monto_acordado!: number;
}
