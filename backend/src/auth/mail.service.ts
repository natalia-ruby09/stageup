import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";

@Injectable()
export class MailService {
    constructor(private config: ConfigService) {}

    /**
     * Envía el enlace de recuperación. Si el .env tiene configuración SMTP
     * se envía un correo real; si no, el enlace se muestra en la consola
     * del servidor (modo desarrollo).
     */
    async enviarRecuperacion(destino: string, nombre: string, enlace: string) {
        const host = this.config.get<string>("SMTP_HOST");

        if (!host) {
            console.log(`\n[MODO DESARROLLO] Enlace de recuperación para ${destino}:\n${enlace}\n`);
            return;
        }

        const transporte = nodemailer.createTransport({
            host,
            port: Number(this.config.get("SMTP_PORT")) || 587,
            secure: Number(this.config.get("SMTP_PORT")) === 465,
            auth: {
                user: this.config.get<string>("SMTP_USER"),
                pass: this.config.get<string>("SMTP_PASSWORD")
            }
        });

        await transporte.sendMail({
            from: this.config.get<string>("SMTP_FROM") || this.config.get<string>("SMTP_USER"),
            to: destino,
            subject: "Recupera tu contraseña de StageUp",
            text: `Hola ${nombre},\n\nPara crear una nueva contraseña entra a este enlace (vence en 15 minutos):\n${enlace}\n\nSi no fuiste tú, ignora este mensaje.`
        });
    }
}
