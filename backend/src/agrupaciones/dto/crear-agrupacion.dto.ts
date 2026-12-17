
import { Transform } from "class-transformer";
import {
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength
} from "class-validator";

const recortar = ({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value;

export class CrearAgrupacionDto {
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El nombre de la agrupación es obligatorio" })
    @MaxLength(80, { message: "El nombre no debe superar los 80 caracteres" })
    nombre!: string;

    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El género musical es obligatorio" })
    @MaxLength(60, { message: "El género no debe superar los 60 caracteres" })
    genero_musical!: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(500, { message: "La descripción no debe superar los 500 caracteres" })
    descripcion?: string;
}
