import {
    BadRequestException,
    ConflictException,
    Inject,
    Injectable,
    UnauthorizedException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Pool } from "pg";
import * as bcrypt from "bcrypt";
import { createHash, randomBytes } from "crypto";
import { RegistroUsuarioDto } from "./dto/registro-usuario.dto";
import { InicioSesionDto } from "./dto/inicio-sesion.dto";
import { CaptchaService } from "./captcha.service";
import { MailService } from "./mail.service";
import { evaluarFortaleza } from "./password.util";

export type EventoAcceso = "INGRESO" | "SALIDA" | "INTENTO_FALLIDO" | "BLOQUEO";

export interface ContextoPeticion {
    ip: string;
    navegador: string;
}

const MAX_INTENTOS = 3;
const MINUTOS_BLOQUEO = 15;
const MINUTOS_TOKEN_RECUPERACION = 15;

@Injectable()
export class AuthService {
    constructor(
        @Inject("DATABASE") private pool: Pool,
        private jwtService: JwtService,
        private captcha: CaptchaService,
        private mail: MailService,
        private config: ConfigService
    ) {}

    // ------------------------------------------------------------------
    // Log de accesos
    // ------------------------------------------------------------------
    async registrarLog(
        idUsuario: number | null,
        correo: string | null,
        evento: EventoAcceso,
        ctx: ContextoPeticion
    ) {
        await this.pool.query(
            `INSERT INTO log_accesos (id_usuario, correo, ip, evento, navegador)
             VALUES ($1, $2, $3, $4, $5)`,
            [idUsuario, correo, ctx.ip.substring(0, 45), evento, ctx.navegador.substring(0, 300)]
        );
    }

    async obtenerLogAccesos(limite = 200) {
        const r = await this.pool.query(
            `SELECT
                l.id_log,
                COALESCE(u.nombre || ' ' || u.apellido, '—') AS usuario,
                l.correo,
                l.ip,
                l.evento,
                l.navegador,
                l.fecha_hora
             FROM log_accesos l
             LEFT JOIN usuarios u ON u.id_usuario = l.id_usuario
             ORDER BY l.fecha_hora DESC, l.id_log DESC
             LIMIT $1`,
            [limite]
        );
        return r.rows;
    }

    // Conteos del log para los gráficos: por tipo de evento y por día (últimos 7 días)
    async estadisticasAccesos() {
        const porEvento = await this.pool.query(
            `SELECT evento AS etiqueta, COUNT(*)::int AS total
             FROM log_accesos GROUP BY evento ORDER BY total DESC`
        );
        const porDia = await this.pool.query(
            `SELECT to_char(fecha_hora::date, 'YYYY-MM-DD') AS dia, evento, COUNT(*)::int AS total
             FROM log_accesos
             WHERE fecha_hora >= NOW() - INTERVAL '7 days'
             GROUP BY fecha_hora::date, evento
             ORDER BY fecha_hora::date`
        );
        return { porEvento: porEvento.rows, porDia: porDia.rows };
    }

    // ------------------------------------------------------------------
    // CAPTCHA
    // ------------------------------------------------------------------
    nuevoCaptcha() {
        const { id, svg } = this.captcha.generar();
        return { id, svg };
    }

    // ------------------------------------------------------------------
    // Registro
    // ------------------------------------------------------------------
    async registrar(datos: RegistroUsuarioDto) {
        const nombre = datos.nombre.trim();
        const apellido = datos.apellido.trim();
        const correo = datos.correo.trim().toLowerCase();

        if (!nombre || !apellido) {
            throw new BadRequestException("Nombre y apellido son obligatorios");
        }

        const fortaleza = evaluarFortaleza(datos.contrasena);
        if (fortaleza === "DEBIL") {
            throw new BadRequestException(
                "La contraseña es débil. Usa al menos 8 caracteres combinando mayúsculas, minúsculas, números y símbolos."
            );
        }

        const existente = await this.pool.query(
            "SELECT 1 FROM usuarios WHERE LOWER(correo) = $1",
            [correo]
        );
        if (existente.rowCount && existente.rowCount > 0) {
            throw new ConflictException("Este correo ya está registrado");
        }

        const rol = await this.pool.query(
            "SELECT id_rol FROM roles WHERE nombre = $1 AND activo = TRUE",
            [datos.rol]
        );
        if (rol.rowCount === 0) {
            throw new BadRequestException("El rol seleccionado no existe");
        }

        const contrasenaHash = await bcrypt.hash(datos.contrasena, 10);

        const r = await this.pool.query(
            `INSERT INTO usuarios (id_rol, nombre, apellido, correo, contrasena_hash)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id_usuario, nombre, apellido, correo, fecha_registro`,
            [rol.rows[0].id_rol, nombre, apellido, correo, contrasenaHash]
        );

        return {
            mensaje: "Usuario registrado correctamente",
            fortaleza,
            usuario: { ...r.rows[0], rol: datos.rol }
        };
    }

    // ------------------------------------------------------------------
    // Login: CAPTCHA + 3 intentos + bloqueo temporal + log
    // ------------------------------------------------------------------
    async iniciarSesion(datos: InicioSesionDto, ctx: ContextoPeticion) {
        if (!this.captcha.verificar(datos.captchaId, datos.captchaTexto)) {
            throw new BadRequestException("El CAPTCHA es incorrecto o expiró. Inténtalo con uno nuevo.");
        }

        const correo = datos.correo.trim().toLowerCase();

        const r = await this.pool.query(
            `SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.contrasena_hash,
                    u.intentos_fallidos, u.bloqueado_hasta, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.id_rol = r.id_rol
             WHERE LOWER(u.correo) = $1 AND u.activo = TRUE`,
            [correo]
        );

        if (r.rows.length === 0) {
            await this.registrarLog(null, correo, "INTENTO_FALLIDO", ctx);
            throw new UnauthorizedException("Correo o contraseña incorrectos");
        }

        const usuario = r.rows[0];

        if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta).getTime() > Date.now()) {
            await this.registrarLog(usuario.id_usuario, correo, "BLOQUEO", ctx);
            throw new UnauthorizedException(
                `Cuenta bloqueada temporalmente. Intenta nuevamente después de ${MINUTOS_BLOQUEO} minutos desde el último bloqueo.`
            );
        }

        // Si el bloqueo ya venció, se reinician los contadores
        if (usuario.bloqueado_hasta) {
            await this.pool.query(
                "UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id_usuario = $1",
                [usuario.id_usuario]
            );
            usuario.intentos_fallidos = 0;
        }

        const correcta = await bcrypt.compare(datos.contrasena, usuario.contrasena_hash);

        if (!correcta) {
            const intentos = Number(usuario.intentos_fallidos || 0) + 1;

            if (intentos >= MAX_INTENTOS) {
                await this.pool.query(
                    `UPDATE usuarios
                     SET intentos_fallidos = 0,
                         bloqueado_hasta = NOW() + ($2 || ' minutes')::INTERVAL
                     WHERE id_usuario = $1`,
                    [usuario.id_usuario, String(MINUTOS_BLOQUEO)]
                );
                await this.registrarLog(usuario.id_usuario, correo, "BLOQUEO", ctx);
                throw new UnauthorizedException(
                    `Has alcanzado ${MAX_INTENTOS} intentos fallidos. Tu cuenta está bloqueada durante ${MINUTOS_BLOQUEO} minutos.`
                );
            }

            await this.pool.query(
                "UPDATE usuarios SET intentos_fallidos = $1 WHERE id_usuario = $2",
                [intentos, usuario.id_usuario]
            );
            await this.registrarLog(usuario.id_usuario, correo, "INTENTO_FALLIDO", ctx);
            throw new UnauthorizedException(
                `Correo o contraseña incorrectos. Intento ${intentos} de ${MAX_INTENTOS}.`
            );
        }

        await this.pool.query(
            "UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id_usuario = $1",
            [usuario.id_usuario]
        );

        await this.registrarLog(usuario.id_usuario, correo, "INGRESO", ctx);

        const accessToken = await this.jwtService.signAsync({
            sub: usuario.id_usuario,
            correo: usuario.correo,
            rol: usuario.rol
        });

        return {
            mensaje: "Inicio de sesión correcto",
            access_token: accessToken,
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                correo: usuario.correo,
                rol: usuario.rol
            }
        };
    }

    // ------------------------------------------------------------------
    // Logout (solo registra el evento de salida; el token lo borra el frontend)
    // ------------------------------------------------------------------
    async cerrarSesion(usuario: { sub: number; correo: string }, ctx: ContextoPeticion) {
        await this.registrarLog(usuario.sub, usuario.correo, "SALIDA", ctx);
        return { mensaje: "Sesión cerrada correctamente" };
    }

    // ------------------------------------------------------------------
    // Recuperación de contraseña
    // ------------------------------------------------------------------
    private hashToken(token: string): string {
        return createHash("sha256").update(token).digest("hex");
    }

    async solicitarRecuperacion(correoEntrada: string) {
        const correo = correoEntrada.trim().toLowerCase();
        // Respuesta idéntica exista o no el correo (así no se revela quién tiene cuenta)
        const respuesta = {
            mensaje: "Si el correo está registrado, te enviamos un enlace para crear una nueva contraseña."
        };

        const r = await this.pool.query(
            "SELECT id_usuario, nombre FROM usuarios WHERE LOWER(correo) = $1 AND activo = TRUE",
            [correo]
        );
        if (r.rows.length === 0) {
            return respuesta;
        }

        const { id_usuario, nombre } = r.rows[0];
        const token = randomBytes(32).toString("hex");

        // Invalida solicitudes anteriores sin usar
        await this.pool.query(
            "UPDATE recuperacion_contrasena SET usado = TRUE WHERE id_usuario = $1 AND usado = FALSE",
            [id_usuario]
        );
        await this.pool.query(
            `INSERT INTO recuperacion_contrasena (id_usuario, token_hash, expira_en)
             VALUES ($1, $2, NOW() + ($3 || ' minutes')::INTERVAL)`,
            [id_usuario, this.hashToken(token), String(MINUTOS_TOKEN_RECUPERACION)]
        );

        const base = (this.config.get<string>("FRONTEND_URL") || "http://localhost:5173").split(",")[0];
        try {
            await this.mail.enviarRecuperacion(correo, nombre, `${base}/restablecer?token=${token}`);
        } catch (error) {
            console.error("No se pudo enviar el correo de recuperación:", error);
        }

        return respuesta;
    }

    async restablecerContrasena(token: string, contrasena: string) {
        if (evaluarFortaleza(contrasena) === "DEBIL") {
            throw new BadRequestException(
                "La contraseña es débil. Usa al menos 8 caracteres combinando mayúsculas, minúsculas, números y símbolos."
            );
        }

        const r = await this.pool.query(
            `SELECT id_recuperacion, id_usuario
             FROM recuperacion_contrasena
             WHERE token_hash = $1 AND usado = FALSE AND expira_en > NOW()`,
            [this.hashToken(token)]
        );
        if (r.rows.length === 0) {
            throw new BadRequestException("El enlace no es válido o ya venció. Solicita uno nuevo.");
        }

        const { id_recuperacion, id_usuario } = r.rows[0];
        const hash = await bcrypt.hash(contrasena, 10);

        await this.pool.query(
            `UPDATE usuarios
             SET contrasena_hash = $1, intentos_fallidos = 0, bloqueado_hasta = NULL
             WHERE id_usuario = $2`,
            [hash, id_usuario]
        );
        await this.pool.query(
            "UPDATE recuperacion_contrasena SET usado = TRUE WHERE id_recuperacion = $1",
            [id_recuperacion]
        );

        return { mensaje: "Tu contraseña fue actualizada. Ya puedes iniciar sesión." };
    }
}
