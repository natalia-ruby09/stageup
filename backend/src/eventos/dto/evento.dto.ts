import { Transform } from "class-transformer";
import {
    ArrayMaxSize,
    IsArray,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    Matches,
    Max,
    MaxLength,
    Min
} from "class-validator";
import { REGEX_FECHA, REGEX_HORA } from "../../common/fechas";

const recortar = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value);
const recortarLista = ({ value }: { value: unknown }) =>
    Array.isArray(value) ? value.map((v) => (typeof v === "string" ? v.trim() : v)) : value;

export class CrearEspacioDto {
    /** Nombre del espacio (único) */
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El nombre es obligatorio" })
    @MaxLength(80, { message: "El nombre no debe superar los 80 caracteres" })
    nombre!: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(300, { message: "La descripción no debe superar los 300 caracteres" })
    descripcion?: string;

    /** Cantidad máxima de personas */
    @IsInt({ message: "La capacidad debe ser un número entero" })
    @Min(1, { message: "La capacidad debe ser al menos 1" })
    @Max(100000)
    capacidad!: number;

    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "La ubicación es obligatoria" })
    @MaxLength(150, { message: "La ubicación no debe superar los 150 caracteres" })
    ubicacion!: string;

    /** Precio por evento en bolivianos (Bs) */
    @IsNumber({ maxDecimalPlaces: 2 }, { message: "El precio debe ser un número con hasta 2 decimales" })
    @Min(0, { message: "El precio no puede ser negativo" })
    @Max(99999999)
    precio_evento!: number;

    /** Características del espacio (ej. "Techado", "Sistema de sonido") */
    @IsOptional()
    @Transform(recortarLista)
    @IsArray()
    @ArrayMaxSize(10, { message: "Máximo 10 características" })
    @IsString({ each: true })
    @IsNotEmpty({ each: true, message: "Las características no pueden estar vacías" })
    @MaxLength(60, { each: true, message: "Cada característica debe tener máximo 60 caracteres" })
    caracteristicas?: string[];
}

export class ActualizarEspacioDto {
    @IsOptional()
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El nombre no puede quedar vacío" })
    @MaxLength(80, { message: "El nombre no debe superar los 80 caracteres" })
    nombre?: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(300, { message: "La descripción no debe superar los 300 caracteres" })
    descripcion?: string;

    @IsOptional()
    @IsInt({ message: "La capacidad debe ser un número entero" })
    @Min(1, { message: "La capacidad debe ser al menos 1" })
    @Max(100000)
    capacidad?: number;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "La ubicación no puede quedar vacía" })
    @MaxLength(150, { message: "La ubicación no debe superar los 150 caracteres" })
    ubicacion?: string;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 }, { message: "El precio debe ser un número con hasta 2 decimales" })
    @Min(0, { message: "El precio no puede ser negativo" })
    @Max(99999999)
    precio_evento?: number;

    @IsOptional()
    @Transform(recortarLista)
    @IsArray()
    @ArrayMaxSize(10, { message: "Máximo 10 características" })
    @IsString({ each: true })
    @IsNotEmpty({ each: true, message: "Las características no pueden estar vacías" })
    @MaxLength(60, { each: true, message: "Cada característica debe tener máximo 60 caracteres" })
    caracteristicas?: string[];
}

export class CrearEventoDto {
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El nombre del evento es obligatorio" })
    @MaxLength(100, { message: "El nombre no debe superar los 100 caracteres" })
    nombre!: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(500, { message: "La descripción no debe superar los 500 caracteres" })
    descripcion?: string;

    /** Fecha del evento, formato AAAA-MM-DD */
    @Matches(REGEX_FECHA, { message: "La fecha debe tener el formato AAAA-MM-DD" })
    fecha_evento!: string;

    /** Hora de inicio, formato HH:MM */
    @Matches(REGEX_HORA, { message: "La hora de inicio debe tener el formato HH:MM" })
    hora_inicio!: string;

    /** Hora de fin, formato HH:MM */
    @Matches(REGEX_HORA, { message: "La hora de fin debe tener el formato HH:MM" })
    hora_fin!: string;
}

export class ActualizarEventoDto {
    @IsOptional()
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El nombre no puede quedar vacío" })
    @MaxLength(100, { message: "El nombre no debe superar los 100 caracteres" })
    nombre?: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(500, { message: "La descripción no debe superar los 500 caracteres" })
    descripcion?: string;

    @IsOptional()
    @Matches(REGEX_FECHA, { message: "La fecha debe tener el formato AAAA-MM-DD" })
    fecha_evento?: string;

    @IsOptional()
    @Matches(REGEX_HORA, { message: "La hora de inicio debe tener el formato HH:MM" })
    hora_inicio?: string;

    @IsOptional()
    @Matches(REGEX_HORA, { message: "La hora de fin debe tener el formato HH:MM" })
    hora_fin?: string;
}

export class ReservarEspacioDto {
    /** Espacio donde se hará el evento */
    @IsInt({ message: "id_espacio debe ser un número entero" })
    @Min(1)
    id_espacio!: number;
}
