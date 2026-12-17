import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { EspaciosController, EventosController, ReservasEventoController } from "./eventos.controller";
import { EspaciosService } from "./espacios.service";
import { EventosService } from "./eventos.service";

@Module({
    imports: [AuthModule],
    controllers: [EspaciosController, EventosController, ReservasEventoController],
    providers: [EspaciosService, EventosService]
})
export class EventosModule {}
