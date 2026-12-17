import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    // Necesario para obtener la IP real del usuario detrás de un proxy (hosting, Docker, Kubernetes)
    app.set("trust proxy", true);

    app.enableCors({
        origin: (process.env.FRONTEND_URL || "http://localhost:5173").split(","),
        // Permite que el frontend lea el nombre del archivo al descargar un PDF
        exposedHeaders: ["Content-Disposition"]
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true
        })
    );

    // Documentación de la API (Swagger UI) en /docs y el JSON en /docs-json
    const configuracion = new DocumentBuilder()
        .setTitle("API de StageUp")
        .setDescription(
            "Backend de StageUp: autenticación con CAPTCHA, bloqueo por intentos, log de accesos, " +
                "perfiles de músicos (con eliminación lógica), reportes en PDF y estadísticas.\n\n" +
                "Para probar las rutas protegidas: haz login en POST /auth/login, copia el access_token " +
                "y pégalo en el botón Authorize."
        )
        .setVersion("1.0")
        .addBearerAuth()
        .build();
    const documento = SwaggerModule.createDocument(app, configuracion);
    SwaggerModule.setup("docs", app, documento, {
        jsonDocumentUrl: "docs-json",
        swaggerOptions: { persistAuthorization: true }
    });

    const puerto = Number(process.env.PORT) || 3001;
    await app.listen(puerto);

    console.log(`Servidor StageUp funcionando en http://localhost:${puerto}`);
    console.log(`Documentación Swagger en http://localhost:${puerto}/docs`);
}

bootstrap();
