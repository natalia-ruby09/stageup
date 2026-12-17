
import { Transform } from "class-transformer";
import {
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    Min
} from "class-validator";

const recortar = ({ value }: { value: unknown }) =>
    typeof value === "string" ? value.trim() : value;

export class CrearInvitacionDto {
    @IsInt()
    @Min(1)
    id_musico_invitado!: number;

    @IsOptional()
    @Transform(recortar)
    @IsString()
    @MaxLength(300, { message: "El mensaje no debe superar los 300 caracteres" })
    mensaje?: string;
}
