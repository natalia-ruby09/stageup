import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class RegistroUsuarioDto {
    @IsString()
    @IsNotEmpty({ message: "El nombre es obligatorio" })
    @MaxLength(60, { message: "El nombre no debe superar los 60 caracteres" })
    nombre!: string;

    @IsString()
    @IsNotEmpty({ message: "El apellido es obligatorio" })
    @MaxLength(60, { message: "El apellido no debe superar los 60 caracteres" })
    apellido!: string;

    @IsEmail({}, { message: "Ingresa un correo electrónico válido" })
    @MaxLength(120, { message: "El correo es demasiado largo" })
    correo!: string;

    // El administrador nunca se puede elegir desde el registro público
    @IsIn(["MUSICO", "CLIENTE"], { message: "El rol debe ser MUSICO o CLIENTE" })
    rol!: string;

    // La fortaleza (débil / intermedia / fuerte) se evalúa en el servicio
    @IsString()
    @MinLength(8, { message: "La contraseña debe tener al menos 8 caracteres" })
    @MaxLength(72, { message: "La contraseña no debe superar los 72 caracteres" })
    contrasena!: string;
}
