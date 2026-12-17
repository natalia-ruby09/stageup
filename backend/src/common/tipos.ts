import type { Request } from "express";
import type { Pool, PoolClient } from "pg";

// Datos del usuario que vienen dentro del token (JWT)
export interface UsuarioToken {
    sub: number;
    correo: string;
    rol: string;
}

export type PeticionConUsuario = Request & { user: UsuarioToken };

// Sirve tanto para el pool como para una conexión dentro de una transacción
export type Consultable = Pool | PoolClient;
