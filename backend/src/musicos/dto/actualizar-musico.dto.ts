import { Transform } from "class-transformer";
import {
    IsIn,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    Max,
    MaxLength,
    Min,
    ValidateIf
} from "class-validator";
import { NIVELES } from "./crear-musico.dto";

const recortar = ({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value;

// Todos los campos son opcionales: solo se actualiza lo que se envía
export class ActualizarMusicoDto {
    @IsOptional()
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El instrumento o función no puede quedar vacío" })
    @MaxLength(60, { message: "El instrumento no debe superar los 60 caracteres" })
    instrumento?: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El género musical no puede quedar vacío" })
    @MaxLength(60, { message: "El género no debe superar los 60 caracteres" })
    genero_musical?: string;

    @IsOptional()
    @IsIn(NIVELES, { message: "El nivel de experiencia no es válido" })
    nivel_experiencia?: string;

    @IsOptional()
    @IsInt({ message: "El número de presentaciones debe ser un número entero" })
    @Min(0, { message: "El número de presentaciones no puede ser negativo" })
    @Max(100000, { message: "El número de presentaciones es demasiado alto" })
    numero_presentaciones?: number;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(120, { message: "La disponibilidad no debe superar los 120 caracteres" })
    disponibilidad?: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(500, { message: "La descripción no debe superar los 500 caracteres" })
    descripcion?: string;

    @ValidateIf((o: { telefono?: string }) => o.telefono !== undefined && o.telefono !== "")
    @Transform(recortar)
    @Matches(/^\+?[0-9 ]{7,16}$/, { message: "El teléfono debe tener entre 7 y 15 números (puede empezar con +)" })
    telefono?: string;
}
