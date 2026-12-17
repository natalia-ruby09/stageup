import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

// Exige un token válido (Authorization: Bearer ...) y deja los datos en request.user
@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const autorizacion = request.headers.authorization;

        if (!autorizacion || !autorizacion.startsWith("Bearer ")) {
            throw new UnauthorizedException("No se proporcionó un token de acceso");
        }

        try {
            const datos = await this.jwtService.verifyAsync(autorizacion.split(" ")[1]);
            // Un token emitido antes de la migración puede traer el rol viejo ORGANIZADOR: ahora se llama CLIENTE
            request.user = datos.rol === "ORGANIZADOR" ? { ...datos, rol: "CLIENTE" } : datos;
            return true;
        } catch {
            throw new UnauthorizedException("El token es inválido o ha expirado");
        }
    }
}
