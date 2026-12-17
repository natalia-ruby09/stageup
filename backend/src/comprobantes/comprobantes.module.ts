import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { ComprobantesController } from "./comprobantes.controller";

@Module({
    imports: [AuthModule],
    controllers: [ComprobantesController]
})
export class ComprobantesModule {}
