import { IsEmail, IsNotEmpty, IsString, MaxLength } from "class-validator";

export class InicioSesionDto {
    @IsEmail({}, { message: "Ingresa un correo electrónico válido" })
    @MaxLength(120)
    correo!: string;

    @IsString()
    @IsNotEmpty({ message: "La contraseña es obligatoria" })
    @MaxLength(72)
    contrasena!: string;

    @IsString()
    @IsNotEmpty({ message: "Debes resolver el CAPTCHA" })
    captchaId!: string;

    @IsString()
    @IsNotEmpty({ message: "Escribe el texto de la imagen" })
    @MaxLength(10)
    captchaTexto!: string;
}
