import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { ContratacionesController, EstadisticasController } from "./contrataciones.controller";
import { ContratacionesService } from "./contrataciones.service";

@Module({
    imports: [AuthModule],
    controllers: [ContratacionesController, EstadisticasController],
    providers: [ContratacionesService]
})
export class ContratacionesModule {}
