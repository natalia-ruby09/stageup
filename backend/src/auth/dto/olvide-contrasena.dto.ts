import { IsEmail, MaxLength } from "class-validator";

export class OlvideContrasenaDto {
    @IsEmail({}, { message: "Ingresa un correo electrónico válido" })
    @MaxLength(120)
    correo!: string;
}
