import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import type { PeticionConUsuario } from "../common/tipos";
import { AceptarSolicitudDto, CrearSolicitudDto } from "./dto/solicitud.dto";
import { SolicitudesService } from "./solicitudes.service";

@ApiTags("Solicitudes para presentarse en eventos")
@ApiBearerAuth()
@Controller("solicitudes")
@UseGuards(JwtAuthGuard, RolesGuard)
export class SolicitudesController {
    constructor(private servicio: SolicitudesService) {}

    @Post()
    @Roles("MUSICO")
    @ApiOperation({
        summary:
            "Un músico pide presentarse en un evento como solista, o con su banda si es su líder (id_agrupacion)"
    })
    crear(@Req() req: PeticionConUsuario, @Body() datos: CrearSolicitudDto) {
        return this.servicio.crear(req.user, datos);
    }

    // OJO: "mias" va antes de ":id" para que no se confunda con un id
    @Get("mias")
    @Roles("MUSICO")
    @ApiOperation({ summary: "Las solicitudes que yo envié (solo músicos)" })
    mias(@Req() req: PeticionConUsuario) {
        return this.servicio.listarMias(req.user);
    }

    @Get()
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({
        summary:
            "Solicitudes recibidas; filtro opcional ?estado=PENDIENTE. El cliente ve las de sus eventos, el administrador todas"
    })
    todas(@Req() req: PeticionConUsuario, @Query("estado") estado?: string) {
        return this.servicio.listarTodas(req.user, estado);
    }

    @Patch(":id/aceptar")
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({ summary: "Acepta la solicitud y contrata al artista por el monto acordado (organizador del evento o administrador)" })
    aceptar(@Param("id", ParseIntPipe) id: number, @Body() datos: AceptarSolicitudDto, @Req() req: PeticionConUsuario) {
        return this.servicio.aceptar(id, datos, req.user);
    }

    @Patch(":id/rechazar")
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({ summary: "Rechaza la solicitud (organizador del evento o administrador)" })
    rechazar(@Param("id", ParseIntPipe) id: number, @Req() req: PeticionConUsuario) {
        return this.servicio.rechazar(id, req.user);
    }

    @Patch(":id/cancelar")
    @Roles("MUSICO")
    @ApiOperation({ summary: "El músico retira una solicitud pendiente" })
    cancelar(@Param("id", ParseIntPipe) id: number, @Req() req: PeticionConUsuario) {
        return this.servicio.cancelar(id, req.user);
    }
}
