import { Controller, Get, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER } from "@nestjs/core";
import { ApiExcludeController } from "@nestjs/swagger";
import { DatabaseModule } from "./config/database.module";
import { AuthModule } from "./auth/auth.module";
import { UsuariosModule } from "./usuarios/usuarios.module";
import { MusicosModule } from "./musicos/musicos.module";
import { AgrupacionesModule } from "./agrupaciones/agrupaciones.module";
import { SalasModule } from "./salas/salas.module";
import { EventosModule } from "./eventos/eventos.module";
import { ContratacionesModule } from "./contrataciones/contrataciones.module";
import { ComprobantesModule } from "./comprobantes/comprobantes.module";
import { SolicitudesModule } from "./solicitudes/solicitudes.module";
import { FiltroPostgres } from "./common/filtro-postgres";

@ApiExcludeController()
@Controller()
class AppController {
    @Get()
    inicio() {
        return "Bienvenido a StageUp";
    }
}

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        DatabaseModule,
        AuthModule,
        UsuariosModule,
        MusicosModule,
        AgrupacionesModule,
        SalasModule,
        EventosModule,
        ContratacionesModule,
        ComprobantesModule,
        SolicitudesModule
    ],
    controllers: [AppController],
    // Traduce los errores de PostgreSQL (duplicados, horarios cruzados...) a respuestas 409 o 400 claras
    providers: [{ provide: APP_FILTER, useClass: FiltroPostgres }]
})
export class AppModule {}
