
import { IsIn } from "class-validator";

export class ResponderInvitacionDto {
    @IsIn(["ACEPTAR", "RECHAZAR"], {
        message: "La respuesta debe ser ACEPTAR o RECHAZAR"
    })
    respuesta!: string;
}
