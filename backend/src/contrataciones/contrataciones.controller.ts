import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import type { PeticionConUsuario } from "../common/tipos";
import { ContratacionesService } from "./contrataciones.service";
import { CambiarEstadoContratacionDto, CrearContratacionDto } from "./dto/contratacion.dto";

@ApiTags("Contrataciones")
@ApiBearerAuth()
@Controller("contrataciones")
@UseGuards(JwtAuthGuard, RolesGuard)
export class ContratacionesController {
    constructor(private servicio: ContratacionesService) {}

    @Post()
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({
        summary:
            "El organizador del evento (o un administrador) propone contratar a una banda (id_agrupacion) o a un solista (id_musico). " +
            "La comisión de StageUp (10 %) y el pago al artista se calculan solos"
    })
    crear(@Req() req: PeticionConUsuario, @Body() datos: CrearContratacionDto) {
        return this.servicio.crear(req.user, datos);
    }

    @Get()
    @ApiOperation({
        summary:
            "Mis contrataciones: el músico ve las suyas (como solista o en sus bandas), " +
            "el cliente las de sus eventos y el administrador todas. Filtro opcional ?estado=PENDIENTE. Cada una indica qué acciones puedes hacer"
    })
    listar(@Req() req: PeticionConUsuario, @Query("estado") estado?: string) {
        return this.servicio.listar(req.user, estado);
    }

    @Get(":id")
    @ApiOperation({ summary: "Detalle de una contratación (solo si participas en ella o eres administrador)" })
    obtener(@Param("id", ParseIntPipe) id: number, @Req() req: PeticionConUsuario) {
        return this.servicio.obtener(id, req.user);
    }

    @Patch(":id/estado")
    @ApiOperation({
        summary:
            "Cambia el estado: el líder (o el solista) acepta o rechaza; el organizador del evento cancela o la marca completada " +
            "cuando el evento ya terminó"
    })
    cambiarEstado(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Body() datos: CambiarEstadoContratacionDto
    ) {
        return this.servicio.cambiarEstado(id, req.user, datos.estado);
    }
}

@ApiTags("Estadísticas")
@ApiBearerAuth()
@Controller("estadisticas")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMINISTRADOR")
export class EstadisticasController {
    constructor(private servicio: ContratacionesService) {}

    @Get("ingresos")
    @ApiOperation({
        summary:
            "Ingresos de StageUp por sus tres fuentes (alquiler de salas, alquiler de espacios y comisiones), " +
            "con el total y el detalle por mes (solo administrador)"
    })
    ingresos(@Query("demo") demo?: string) {
        // ?demo=false deja fuera los datos de demostración
        return this.servicio.resumenIngresos(demo !== "false");
    }
}
