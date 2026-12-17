
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { AgrupacionesController } from "./agrupaciones.controller";
import { AgrupacionesService } from "./agrupaciones.service";

@Module({
    imports: [AuthModule],
    controllers: [AgrupacionesController],
    providers: [AgrupacionesService]
})
export class AgrupacionesModule {}
