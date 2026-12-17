import { Transform, Type } from "class-transformer";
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
    Min,
    ValidateNested
} from "class-validator";
import { REGEX_FECHA, REGEX_HORA } from "../../common/fechas";

const recortar = ({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value);

export class ItemEquipoDto {
    /** Identificador del equipo (id_equipamiento) */
    @IsInt({ message: "id_equipamiento debe ser un número entero" })
    @Min(1)
    id_equipamiento!: number;

    /** Cuántas unidades de ese equipo tiene la sala */
    @IsInt({ message: "La cantidad debe ser un número entero" })
    @Min(1, { message: "La cantidad debe ser al menos 1" })
    @Max(1000)
    cantidad!: number;
}

export class CrearSalaDto {
    /** Nombre de la sala (único) */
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

    /** Precio por hora en bolivianos (Bs) */
    @IsNumber({ maxDecimalPlaces: 2 }, { message: "El precio debe ser un número con hasta 2 decimales" })
    @Min(0.01, { message: "El precio por hora debe ser mayor a 0" })
    @Max(99999999)
    precio_hora!: number;

    /** Cantidad máxima de personas */
    @IsInt({ message: "La capacidad debe ser un número entero" })
    @Min(1, { message: "La capacidad debe ser al menos 1" })
    @Max(10000)
    capacidad!: number;

    /** Equipos que tiene la sala (reemplaza la lista anterior) */
    @IsOptional()
    @IsArray()
    @ArrayMaxSize(50)
    @ValidateNested({ each: true })
    @Type(() => ItemEquipoDto)
    equipamiento?: ItemEquipoDto[];
}

export class ActualizarSalaDto {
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
    @IsNumber({ maxDecimalPlaces: 2 }, { message: "El precio debe ser un número con hasta 2 decimales" })
    @Min(0.01, { message: "El precio por hora debe ser mayor a 0" })
    @Max(99999999)
    precio_hora?: number;

    @IsOptional()
    @IsInt({ message: "La capacidad debe ser un número entero" })
    @Min(1, { message: "La capacidad debe ser al menos 1" })
    @Max(10000)
    capacidad?: number;

    /** Si se envía, reemplaza por completo la lista de equipos de la sala */
    @IsOptional()
    @IsArray()
    @ArrayMaxSize(50)
    @ValidateNested({ each: true })
    @Type(() => ItemEquipoDto)
    equipamiento?: ItemEquipoDto[];
}

export class CrearEquipoDto {
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El nombre es obligatorio" })
    @MaxLength(80, { message: "El nombre no debe superar los 80 caracteres" })
    nombre!: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(200, { message: "La descripción no debe superar los 200 caracteres" })
    descripcion?: string;
}

export class ActualizarEquipoDto {
    @IsOptional()
    @Transform(recortar)
    @IsString()
    @IsNotEmpty({ message: "El nombre no puede quedar vacío" })
    @MaxLength(80, { message: "El nombre no debe superar los 80 caracteres" })
    nombre?: string;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(200, { message: "La descripción no debe superar los 200 caracteres" })
    descripcion?: string;
}

export class CrearReservaSalaDto {
    /** Sala que se quiere reservar */
    @IsInt({ message: "id_sala debe ser un número entero" })
    @Min(1)
    id_sala!: number;

    /** Fecha de la reserva, formato AAAA-MM-DD (ej. 2026-12-10) */
    @Matches(REGEX_FECHA, { message: "La fecha debe tener el formato AAAA-MM-DD" })
    fecha!: string;

    /** Hora de inicio, formato HH:MM (ej. 18:00) */
    @Matches(REGEX_HORA, { message: "La hora de inicio debe tener el formato HH:MM" })
    hora_inicio!: string;

    /** Hora de fin, formato HH:MM (ej. 20:00) */
    @Matches(REGEX_HORA, { message: "La hora de fin debe tener el formato HH:MM" })
    hora_fin!: string;
}
