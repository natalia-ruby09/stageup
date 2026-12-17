
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Req,
    UseGuards
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { UsuarioToken } from "../musicos/musicos.service";
import { AgrupacionesService } from "./agrupaciones.service";
import { CrearAgrupacionDto } from "./dto/crear-agrupacion.dto";
import { ActualizarAgrupacionDto } from "./dto/actualizar-agrupacion.dto";
import { CrearInvitacionDto } from "./dto/crear-invitacion.dto";
import { ResponderInvitacionDto } from "./dto/responder-invitacion.dto";

type PeticionConUsuario = Request & { user: UsuarioToken };

@ApiTags("Agrupaciones")
@ApiBearerAuth()
@Controller("agrupaciones")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AgrupacionesController {
    constructor(private agrupacionesService: AgrupacionesService) {}

    @Get()
    @ApiOperation({ summary: "Lista todas las agrupaciones activas" })
    listar(@Req() req: PeticionConUsuario) {
        return this.agrupacionesService.listar(req.user);
    }

    @Get("mias")
    @Roles("MUSICO")
    @ApiOperation({ summary: "Lista las agrupaciones a las que pertenece el músico autenticado" })
    listarMias(@Req() req: PeticionConUsuario) {
        return this.agrupacionesService.listarMias(req.user.sub);
    }

    @Get("invitaciones/recibidas")
    @Roles("MUSICO")
    @ApiOperation({ summary: "Lista las invitaciones recibidas por el músico autenticado" })
    listarInvitacionesRecibidas(@Req() req: PeticionConUsuario) {
        return this.agrupacionesService.listarInvitacionesRecibidas(req.user.sub);
    }

    @Get(":id/integrantes")
    @ApiOperation({ summary: "Lista los integrantes activos de una agrupación" })
    listarIntegrantes(@Param("id", ParseIntPipe) id: number) {
        return this.agrupacionesService.listarIntegrantes(id);
    }

    @Get(":id")
    @ApiOperation({ summary: "Obtiene el detalle de una agrupación" })
    obtener(@Req() req: PeticionConUsuario, @Param("id", ParseIntPipe) id: number) {
        return this.agrupacionesService.obtener(id, req.user);
    }

    @Post()
    @Roles("MUSICO")
    @ApiOperation({ summary: "Crea una agrupación y registra al creador como líder" })
    crear(
        @Req() req: PeticionConUsuario,
        @Body() datos: CrearAgrupacionDto
    ) {
        return this.agrupacionesService.crear(req.user.sub, datos);
    }

    @Patch(":id")
    @ApiOperation({ summary: "Actualiza una agrupación (líder o administrador)" })
    actualizar(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Body() datos: ActualizarAgrupacionDto
    ) {
        return this.agrupacionesService.actualizar(id, req.user, datos);
    }

    @Delete(":id")
    @ApiOperation({ summary: "Eliminación lógica de una agrupación (líder o administrador)" })
    eliminar(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario
    ) {
        return this.agrupacionesService.eliminar(id, req.user);
    }

    @Post(":id/invitaciones")
    @Roles("MUSICO")
    @ApiOperation({ summary: "Envía una invitación (solo el líder de la agrupación)" })
    enviarInvitacion(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Body() datos: CrearInvitacionDto
    ) {
        return this.agrupacionesService.enviarInvitacion(id, req.user, datos);
    }

    @Patch("invitaciones/:id")
    @Roles("MUSICO")
    @ApiOperation({ summary: "Acepta o rechaza una invitación recibida" })
    responderInvitacion(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Body() datos: ResponderInvitacionDto
    ) {
        return this.agrupacionesService.responderInvitacion(
            id,
            req.user.sub,
            datos
        );
    }
}
