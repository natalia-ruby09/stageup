import { Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class UsuariosService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    async obtenerUsuarios() {
        const r = await this.pool.query(`
            SELECT u.id_usuario, u.nombre, u.apellido, u.correo, r.nombre AS rol
            FROM usuarios u
            INNER JOIN roles r ON u.id_rol = r.id_rol
            WHERE u.activo = TRUE
            ORDER BY u.id_usuario
        `);
        return r.rows;
    }
}
