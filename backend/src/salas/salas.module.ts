import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { EquipamientoController, ReservasSalaController, SalasController } from "./salas.controller";
import { EquipamientoService, SalasService } from "./salas.service";
import { ReservasSalaService } from "./reservas-sala.service";

@Module({
    imports: [AuthModule],
    controllers: [SalasController, EquipamientoController, ReservasSalaController],
    providers: [SalasService, EquipamientoService, ReservasSalaService]
})
export class SalasModule {}
