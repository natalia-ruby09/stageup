import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { MusicosController } from "./musicos.controller";
import { MusicosService } from "./musicos.service";

@Module({
    imports: [AuthModule],
    controllers: [MusicosController],
    providers: [MusicosService]
})
export class MusicosModule {}
