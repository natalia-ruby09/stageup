import { BadRequestException } from "@nestjs/common";
import type { Consultable } from "./tipos";

// Devuelve el id del perfil musical activo del usuario, o null si no tiene
export async function buscarIdMusico(db: Consultable, idUsuario: number): Promise<number | null> {
    const r = await db.query("SELECT id_musico FROM musicos WHERE id_usuario = $1 AND activo = TRUE", [idUsuario]);
    return r.rows.length > 0 ? (r.rows[0].id_musico as number) : null;
}

// Igual, pero si no tiene perfil responde con un mensaje claro
export async function exigirIdMusico(db: Consultable, idUsuario: number): Promise<number> {
    const id = await buscarIdMusico(db, idUsuario);
    if (id === null) {
        throw new BadRequestException("Primero debes crear tu perfil musical");
    }
    return id;
}
