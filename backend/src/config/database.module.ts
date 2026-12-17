import { Global, Module, OnModuleInit, Inject } from "@nestjs/common";
import { Pool } from "pg";
import pool from "./database";

@Global()
@Module({
    providers: [{ provide: "DATABASE", useValue: pool }],
    exports: ["DATABASE"]
})
export class DatabaseModule implements OnModuleInit {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    // Al iniciar, comprueba la conexión con PostgreSQL
    async onModuleInit() {
        try {
            const r = await this.pool.query("SELECT current_database() AS bd");
            console.log("Conectado a PostgreSQL:", r.rows[0].bd);
        } catch (error) {
            console.error("Error de conexión con PostgreSQL:", error);
        }
    }
}
