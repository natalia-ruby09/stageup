import { Body, Controller, Get, Post, Req, Res, StreamableFile, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiProduces, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { AuthService, ContextoPeticion } from "./auth.service";
import { RegistroUsuarioDto } from "./dto/registro-usuario.dto";
import { InicioSesionDto } from "./dto/inicio-sesion.dto";
import { OlvideContrasenaDto } from "./dto/olvide-contrasena.dto";
import { RestablecerContrasenaDto } from "./dto/restablecer-contrasena.dto";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { RolesGuard } from "./roles.guard";
import { Roles } from "./roles.decorator";
import { generarReportePdf } from "../reportes/pdf.util";

function contexto(req: Request): ContextoPeticion {
    return {
        ip: req.ip || req.socket.remoteAddress || "desconocida",
        navegador: String(req.headers["user-agent"] || "desconocido")
    };
}

@ApiTags("Autenticación")
@Controller("auth")
export class AuthController {
    constructor(private authService: AuthService) {}

    @Get("captcha")
    @ApiOperation({ summary: "Genera un CAPTCHA nuevo (imagen SVG + id)" })
    captcha() {
        return this.authService.nuevoCaptcha();
    }

    @Post("registro")
    @ApiOperation({ summary: "Registra un usuario; la contraseña se evalúa (débil/intermedia/fuerte) y se guarda cifrada" })
    registro(@Body() datos: RegistroUsuarioDto) {
        return this.authService.registrar(datos);
    }

    @Post("login")
    @ApiOperation({ summary: "Inicia sesión con CAPTCHA; 3 intentos fallidos bloquean la cuenta 15 minutos" })
    login(@Body() datos: InicioSesionDto, @Req() req: Request) {
        return this.authService.iniciarSesion(datos, contexto(req));
    }

    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: "Cierra sesión y registra la SALIDA en el log" })
    @Post("logout")
    logout(@Req() req: Request & { user: { sub: number; correo: string } }) {
        return this.authService.cerrarSesion(req.user, contexto(req));
    }

    @Post("olvide-contrasena")
    @ApiOperation({ summary: "Envía un enlace de recuperación al correo (vale 15 minutos)" })
    olvide(@Body() datos: OlvideContrasenaDto) {
        return this.authService.solicitarRecuperacion(datos.correo);
    }

    @Post("restablecer-contrasena")
    @ApiOperation({ summary: "Cambia la contraseña usando el token recibido por correo" })
    restablecer(@Body() datos: RestablecerContrasenaDto) {
        return this.authService.restablecerContrasena(datos.token, datos.contrasena);
    }

    // Solo el administrador puede ver el log de accesos
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiBearerAuth()
    @ApiOperation({ summary: "Log de accesos: usuario, IP, evento, navegador, fecha y hora (solo administrador)" })
    @Get("accesos")
    accesos() {
        return this.authService.obtenerLogAccesos();
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiBearerAuth()
    @ApiOperation({ summary: "Conteo de eventos del log por tipo y por día (para gráficos)" })
    @Get("accesos/estadisticas")
    estadisticasAccesos() {
        return this.authService.estadisticasAccesos();
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("ADMINISTRADOR")
    @ApiBearerAuth()
    @ApiOperation({ summary: "Reporte en PDF del log de accesos (solo administrador)" })
    @ApiProduces("application/pdf")
    @Get("accesos/reporte/pdf")
    async reporteAccesos(
        @Req() req: Request & { user: { sub: number; correo: string } },
        @Res({ passthrough: true }) res: Response
    ) {
        const registros = await this.authService.obtenerLogAccesos(500);
        const etiqueta: Record<string, string> = {
            INGRESO: "Ingreso",
            SALIDA: "Salida",
            INTENTO_FALLIDO: "Intento fallido",
            BLOQUEO: "Bloqueo"
        };

        const pdf = await generarReportePdf({
            titulo: "Reporte del log de accesos",
            subtitulo: "Los 500 registros más recientes",
            generadoPor: req.user.correo,
            horizontal: true,
            columnas: [
                { titulo: "Fecha y hora", ancho: 1.5 },
                { titulo: "Usuario", ancho: 1.6 },
                { titulo: "Correo", ancho: 2 },
                { titulo: "Evento", ancho: 1.2 },
                { titulo: "IP", ancho: 1.2 },
                { titulo: "Navegador", ancho: 3 }
            ],
            filas: registros.map((r) => [
                new Date(r.fecha_hora).toLocaleString("es-BO", { timeZone: "America/La_Paz" }),
                r.usuario,
                r.correo || "—",
                etiqueta[r.evento] || r.evento,
                r.ip || "—",
                r.navegador || "—"
            ]),
            resumen: [`Total de registros en el reporte: ${registros.length}`]
        });

        const dia = new Date().toISOString().slice(0, 10);
        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="reporte-accesos-${dia}.pdf"`
        });
        return new StreamableFile(pdf);
    }
}
