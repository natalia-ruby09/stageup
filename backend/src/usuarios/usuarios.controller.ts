import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { UsuariosService } from "./usuarios.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";

@ApiTags("Usuarios")
@ApiBearerAuth()
@Controller("usuarios")
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsuariosController {
    constructor(private usuariosService: UsuariosService) {}

    // Solo el administrador puede listar usuarios
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Lista los usuarios activos (solo administrador)" })
    @Get()
    obtenerUsuarios() {
        return this.usuariosService.obtenerUsuarios();
    }
}
