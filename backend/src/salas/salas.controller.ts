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
import { EquipamientoService, SalasService } from "./salas.service";
import { ReservasSalaService } from "./reservas-sala.service";
import {
    ActualizarEquipoDto,
    ActualizarSalaDto,
    CrearEquipoDto,
    CrearReservaSalaDto,
    CrearSalaDto
} from "./dto/sala.dto";

// El catálogo de salas se puede consultar sin iniciar sesión; administrarlo exige ser administrador
@ApiTags("Salas")
@Controller("salas")
export class SalasController {
    constructor(private servicio: SalasService) {}

    @Get()
    @ApiOperation({ summary: "Lista las salas activas con precio, capacidad y equipamiento (público)" })
    listar() {
        return this.servicio.listar();
    }

    @Get(":id")
    @ApiOperation({ summary: "Detalle de una sala (público)" })
    obtener(@Param("id", ParseIntPipe) id: number) {
        return this.servicio.obtener(id);
    }

    @Get(":id/disponibilidad")
    @ApiOperation({ summary: "Horarios ocupados de la sala en una fecha: ?fecha=AAAA-MM-DD (público)" })
    disponibilidad(@Param("id", ParseIntPipe) id: number, @Query("fecha") fecha: string) {
        if (!fecha || !REGEX_FECHA.test(fecha)) {
            throw new BadRequestException("Indica la fecha con el formato AAAA-MM-DD, por ejemplo ?fecha=2026-12-10");
        }
        return this.servicio.disponibilidad(id, fecha);
    }

    @Post()
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Crea una sala (solo administrador)" })
    crear(@Body() datos: CrearSalaDto) {
        return this.servicio.crear(datos);
    }

    @Patch(":id")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Edita una sala y, si se envía, reemplaza su lista de equipos (solo administrador)" })
    actualizar(@Param("id", ParseIntPipe) id: number, @Body() datos: ActualizarSalaDto) {
        return this.servicio.actualizar(id, datos);
    }

    @Delete(":id")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Eliminación LÓGICA de una sala (solo administrador)" })
    eliminar(@Param("id", ParseIntPipe) id: number) {
        return this.servicio.eliminar(id);
    }
}

@ApiTags("Equipamiento")
@Controller("equipamiento")
export class EquipamientoController {
    constructor(private servicio: EquipamientoService) {}

    @Get()
    @ApiOperation({ summary: "Catálogo de equipos (público)" })
    listar() {
        return this.servicio.listar();
    }

    @Post()
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Agrega un equipo al catálogo (solo administrador)" })
    crear(@Body() datos: CrearEquipoDto) {
        return this.servicio.crear(datos);
    }

    @Patch(":id")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Edita un equipo (solo administrador)" })
    actualizar(@Param("id", ParseIntPipe) id: number, @Body() datos: ActualizarEquipoDto) {
        return this.servicio.actualizar(id, datos);
    }

    @Delete(":id")
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Eliminación LÓGICA de un equipo (solo administrador)" })
    eliminar(@Param("id", ParseIntPipe) id: number) {
        return this.servicio.eliminar(id);
    }
}

@ApiTags("Reservas de sala")
@ApiBearerAuth()
@Controller("reservas-sala")
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReservasSalaController {
    constructor(private servicio: ReservasSalaService) {}

    @Post()
    @ApiOperation({
        summary: "Reserva una sala. El monto se calcula solo (horas × precio por hora); si el horario se cruza responde 409"
    })
    crear(@Req() req: PeticionConUsuario, @Body() datos: CrearReservaSalaDto) {
        return this.servicio.crear(req.user, datos);
    }

    @Get("mias")
    @ApiOperation({ summary: "Mis reservas de sala (filtro opcional ?estado=CONFIRMADA)" })
    mias(@Req() req: PeticionConUsuario, @Query("estado") estado?: string) {
        return this.servicio.mias(req.user.sub, estado);
    }

    @Get()
    @Roles("ADMINISTRADOR")
    @ApiOperation({ summary: "Todas las reservas, con filtros ?desde ?hasta ?id_sala ?estado (solo administrador)" })
    todas(
        @Query("desde") desde?: string,
        @Query("hasta") hasta?: string,
        @Query("id_sala") idSala?: string,
        @Query("estado") estado?: string
    ) {
        for (const f of [desde, hasta]) {
            if (f && !REGEX_FECHA.test(f)) {
                throw new BadRequestException("Las fechas deben tener el formato AAAA-MM-DD");
            }
        }
        if (idSala && !/^\d+$/.test(idSala)) {
            throw new BadRequestException("id_sala debe ser un número");
        }
        return this.servicio.todas({ desde, hasta, id_sala: idSala ? Number(idSala) : undefined, estado });
    }

    @Patch(":id/cancelar")
    @ApiOperation({ summary: "Cancela una reserva (su dueño o un administrador). No se borra: cambia a CANCELADA" })
    cancelar(@Param("id", ParseIntPipe) id: number, @Req() req: PeticionConUsuario) {
        return this.servicio.cancelar(id, req.user);
    }
}
