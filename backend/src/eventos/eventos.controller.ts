import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    Req,
    UseGuards
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { REGEX_FECHA } from "../common/fechas";
import type { PeticionConUsuario } from "../common/tipos";
import { EspaciosService } from "./espacios.service";
import { EventosService } from "./eventos.service";
import {
    ActualizarEspacioDto,
    ActualizarEventoDto,
    CrearEspacioDto,
    CrearEventoDto,
    ReservarEspacioDto
} from "./dto/evento.dto";

@ApiTags("Espacios para eventos")
@Controller("espacios")
export class EspaciosController {
    constructor(private servicio: EspaciosService) {}

    @Get()
    @ApiOperation({ summary: "Lista los espacios para eventos con capacidad, ubicación y precio (público)" })
    listar() {
        return this.servicio.listar();
    }

    @Get(":id")
    @ApiOperation({ summary: "Detalle de un espacio (público)" })
    obtener(@Param("id", ParseIntPipe) id: number) {
        return this.servicio.obtener(id);
    }

    @Get(":id/disponibilidad")
    @ApiOperation({ summary: "Horarios ocupados del espacio en una fecha: ?fecha=AAAA-MM-DD (público)" })
    disponibilidad(@Param("id", ParseIntPipe) id: number, @Query("fecha") fecha: string) {
        if (!fecha || !REGEX_FECHA.test(fecha)) {
            throw new BadRequestException("Indica la fecha con el formato AAAA-MM-DD, por ejemplo ?fecha=2026-12-12");
        }
        return this.servicio.disponibilidad(id, fecha);
    }

    @Post()
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Crea un espacio para eventos (solo administrador)" })
    crear(@Body() datos: CrearEspacioDto) {
        return this.servicio.crear(datos);
    }

    @Patch(":id")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Edita un espacio (solo administrador)" })
    actualizar(@Param("id", ParseIntPipe) id: number, @Body() datos: ActualizarEspacioDto) {
        return this.servicio.actualizar(id, datos);
    }

    @Delete(":id")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Eliminación LÓGICA de un espacio (solo administrador)" })
    eliminar(@Param("id", ParseIntPipe) id: number) {
        return this.servicio.eliminar(id);
    }
}

@ApiTags("Eventos")
@Controller("eventos")
export class EventosController {
    constructor(private servicio: EventosService) {}

    @Get()
    @ApiOperation({ summary: "Próximos eventos programados, con su espacio y los artistas confirmados (público)" })
    listar() {
        return this.servicio.listarProximos();
    }

    // OJO: "mios" va antes de ":id" para que no se confunda con un id
    @Get("mios")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({ summary: "Mis eventos para gestionarlos, incluidos los pasados (el administrador ve todos)" })
    mios(@Req() req: PeticionConUsuario) {
        return this.servicio.misEventos(req.user.sub, req.user.rol);
    }

    @Get(":id")
    @ApiOperation({ summary: "Detalle de un evento (público)" })
    obtener(@Param("id", ParseIntPipe) id: number) {
        return this.servicio.obtener(id);
    }

    @Post()
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({ summary: "Crea un evento (cliente o administrador)" })
    crear(@Req() req: PeticionConUsuario, @Body() datos: CrearEventoDto) {
        return this.servicio.crear(req.user, datos);
    }

    @Patch(":id")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({ summary: "Edita un evento (su organizador o un administrador)" })
    actualizar(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Body() datos: ActualizarEventoDto
    ) {
        return this.servicio.actualizar(id, req.user, datos);
    }

    @Delete(":id")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({
        summary: "Cancela el evento (eliminación LÓGICA): libera su espacio y cancela sus contrataciones vigentes"
    })
    eliminar(@Param("id", ParseIntPipe) id: number, @Req() req: PeticionConUsuario) {
        return this.servicio.eliminar(id, req.user);
    }

    @Post(":id/reserva-espacio")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({
        summary: "Reserva un espacio para el evento (usa su fecha y horario). Si el espacio está ocupado responde 409"
    })
    reservarEspacio(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Body() datos: ReservarEspacioDto
    ) {
        return this.servicio.reservarEspacio(id, req.user, datos.id_espacio);
    }

    @Delete(":id/reserva-espacio")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("CLIENTE", "ADMINISTRADOR")
    @ApiOperation({ summary: "Cancela la reserva del espacio del evento" })
    cancelarReservaEspacio(@Param("id", ParseIntPipe) id: number, @Req() req: PeticionConUsuario) {
        return this.servicio.cancelarReservaEspacio(id, req.user);
    }
}

@ApiTags("Reservas de espacio")
@ApiBearerAuth()
@Controller("reservas-evento")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMINISTRADOR")
export class ReservasEventoController {
    constructor(private servicio: EventosService) {}

    @Get()
    @ApiOperation({ summary: "Todas las reservas de espacios (solo administrador). Filtro opcional ?estado=CONFIRMADA" })
    todas(@Query("estado") estado?: string) {
        return this.servicio.todasLasReservas(estado);
    }
}
