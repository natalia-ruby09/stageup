import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { SolicitudesController } from "./solicitudes.controller";
import { SolicitudesService } from "./solicitudes.service";

@Module({
    imports: [AuthModule],
    controllers: [SolicitudesController],
    providers: [SolicitudesService]
})
export class SolicitudesModule {}
