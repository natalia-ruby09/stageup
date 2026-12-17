import {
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
    Res,
    StreamableFile,
    UseGuards
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiProduces, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { MusicosService, UsuarioToken } from "./musicos.service";
import { CrearMusicoDto } from "./dto/crear-musico.dto";
import { ActualizarMusicoDto } from "./dto/actualizar-musico.dto";
import { generarReportePdf } from "../reportes/pdf.util";

type PeticionConUsuario = Request & { user: UsuarioToken };

// Todo el módulo exige haber iniciado sesión
@ApiTags("Músicos")
@ApiBearerAuth()
@Controller("musicos")
@UseGuards(JwtAuthGuard, RolesGuard)
export class MusicosController {
    constructor(private musicosService: MusicosService) {}

    @Get()
    @ApiOperation({ summary: "Lista los perfiles activos, con búsqueda y filtros opcionales" })
    listar(
        @Req() req: PeticionConUsuario,
        @Query("busqueda") busqueda?: string,
        @Query("instrumento") instrumento?: string,
        @Query("genero") genero?: string,
        @Query("nivel") nivel?: string
    ) {
        return this.musicosService.listar({ busqueda, instrumento, genero, nivel }, req.user);
    }

    // OJO: las rutas fijas ("filtros", "estadisticas", "reporte/pdf", "mio") van antes de ":id"
    // para que no se confundan con un id
    @Get("estadisticas")
    @ApiOperation({ summary: "Cantidad de músicos por instrumento, género y nivel (para gráficos)" })
    estadisticas() {
        return this.musicosService.estadisticas();
    }

    @Get("reporte/pdf")
    @ApiOperation({ summary: "Reporte en PDF de los músicos (acepta los mismos filtros que el listado)" })
    @ApiProduces("application/pdf")
    async reportePdf(
        @Req() req: PeticionConUsuario,
        @Res({ passthrough: true }) res: Response,
        @Query("busqueda") busqueda?: string,
        @Query("instrumento") instrumento?: string,
        @Query("genero") genero?: string,
        @Query("nivel") nivel?: string
    ) {
        const musicos = await this.musicosService.listar({ busqueda, instrumento, genero, nivel });

        const aplicados = [
            busqueda && `búsqueda "${busqueda}"`,
            instrumento && `instrumento ${instrumento}`,
            genero && `género ${genero}`,
            nivel && `nivel ${nivel}`
        ].filter(Boolean);

        const pdf = await generarReportePdf({
            titulo: "Reporte de músicos registrados",
            subtitulo: aplicados.length ? `Filtros aplicados: ${aplicados.join(", ")}` : "Sin filtros: todos los perfiles activos",
            generadoPor: req.user.correo,
            columnas: [
                { titulo: "Músico", ancho: 2.2 },
                { titulo: "Instrumento", ancho: 1.5 },
                { titulo: "Género", ancho: 1.4 },
                { titulo: "Nivel", ancho: 1.3 },
                { titulo: "Present.", ancho: 0.9 },
                { titulo: "Disponibilidad", ancho: 1.8 }
            ],
            filas: musicos.map((m) => [
                `${m.nombre} ${m.apellido}`,
                m.instrumento,
                m.genero_musical,
                m.nivel_experiencia,
                String(m.numero_presentaciones),
                m.disponibilidad || "—"
            ]),
            resumen: [`Total de músicos en el reporte: ${musicos.length}`]
        });

        const dia = new Date().toISOString().slice(0, 10);
        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="reporte-musicos-${dia}.pdf"`
        });
        return new StreamableFile(pdf);
    }

    @Get("filtros")
    @ApiOperation({ summary: "Instrumentos y géneros disponibles para los filtros" })
    filtros() {
        return this.musicosService.filtros();
    }

    @Get("mio")
    @Roles("MUSICO")
    @ApiOperation({ summary: "Perfil musical del usuario que inició sesión" })
    obtenerMio(@Req() req: PeticionConUsuario) {
        return this.musicosService.obtenerMio(req.user.sub);
    }

    @Get(":id")
    @ApiOperation({ summary: "Detalle de un perfil musical" })
    obtener(@Req() req: PeticionConUsuario, @Param("id", ParseIntPipe) id: number) {
        return this.musicosService.obtener(id, req.user);
    }

    // Solo un usuario con rol MÚSICO puede crear su perfil musical
    @Post()
    @Roles("MUSICO")
    @ApiOperation({ summary: "Crea el perfil musical (solo rol MUSICO)" })
    crear(@Req() req: PeticionConUsuario, @Body() datos: CrearMusicoDto) {
        return this.musicosService.crear(req.user.sub, datos);
    }

    @Patch(":id")
    @ApiOperation({ summary: "Edita un perfil (solo su dueño o un administrador)" })
    actualizar(
        @Param("id", ParseIntPipe) id: number,
        @Req() req: PeticionConUsuario,
        @Body() datos: ActualizarMusicoDto
    ) {
        return this.musicosService.actualizar(id, req.user, datos);
    }

    @Delete(":id")
    @ApiOperation({ summary: "Eliminación LÓGICA: el perfil se marca como inactivo, no se borra" })
    eliminar(@Param("id", ParseIntPipe) id: number, @Req() req: PeticionConUsuario) {
        return this.musicosService.eliminar(id, req.user);
    }
}
