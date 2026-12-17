import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "./roles.decorator";

// Se usa junto a JwtAuthGuard: verifica que el rol del token esté permitido
@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const permitidos = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass()
        ]);

        if (!permitidos || permitidos.length === 0) {
            return true;
        }

        const usuario = context.switchToHttp().getRequest().user;

        if (!usuario || !permitidos.includes(usuario.rol)) {
            throw new ForbiddenException("No tienes permiso para realizar esta acción");
        }

        return true;
    }
}
