
import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { createHmac, randomInt, timingSafeEqual } from "crypto";

const CARACTERES = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

@Injectable()
export class CaptchaService {
    constructor(
        private jwtService: JwtService,
        private config: ConfigService
    ) {}

    private firmar(texto: string): string {
        return createHmac(
            "sha256",
            this.config.get<string>("JWT_SECRET") as string
        )
            .update(texto.trim().toUpperCase())
            .digest("hex");
    }

    generar() {
        let texto = "";

        for (let i = 0; i < 5; i++) {
            texto += CARACTERES[randomInt(CARACTERES.length)];
        }

        const id = this.jwtService.sign(
            { h: this.firmar(texto) },
            { expiresIn: "10m" }
        );

        return {
            id,
            svg: this.dibujar(texto)
        };
    }

    verificar(id: string, respuesta: string): boolean {
        try {
            const { h } = this.jwtService.verify<{ h: string }>(id);

            const esperado = Buffer.from(h);
            const recibido = Buffer.from(this.firmar(respuesta));

            return (
                esperado.length === recibido.length &&
                timingSafeEqual(esperado, recibido)
            );
        } catch {
            return false;
        }
    }

    private dibujar(texto: string): string {
        const ancho = 170;
        const alto = 56;

        const letras = texto
            .split("")
            .map((letra, i) => {
                const x = 18 + i * 28;
                const y = 36 + randomInt(-4, 5);
                const giro = randomInt(-22, 23);
                const tam = randomInt(26, 33);

                return `<text x="${x}" y="${y}" font-size="${tam}" font-family="Arial, sans-serif" font-weight="bold" fill="#f5ecff" transform="rotate(${giro} ${x} ${y})">${letra}</text>`;
            })
            .join("");

        let ruido = "";

        for (let i = 0; i < 4; i++) {
            ruido += `<line x1="${randomInt(0, ancho)}" y1="${randomInt(0, alto)}" x2="${randomInt(0, ancho)}" y2="${randomInt(0, alto)}" stroke="#7c5fc4" stroke-width="1" opacity="0.45"/>`;
        }

        for (let i = 0; i < 18; i++) {
            ruido += `<circle cx="${randomInt(0, ancho)}" cy="${randomInt(0, alto)}" r="1.2" fill="#c4b5fd" opacity="0.8"/>`;
        }

        return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}"><rect width="100%" height="100%" rx="8" fill="#1e1b2e"/>${ruido}${letras}</svg>`;
    }
}
