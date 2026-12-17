import type { Pool, PoolClient } from "pg";

// Ejecuta varias consultas como una sola operación: o se guardan todas, o ninguna
export async function enTransaccion<T>(pool: Pool, trabajo: (conexion: PoolClient) => Promise<T>): Promise<T> {
    const conexion = await pool.connect();
    try {
        await conexion.query("BEGIN");
        const resultado = await trabajo(conexion);
        await conexion.query("COMMIT");
        return resultado;
    } catch (error) {
        try {
            await conexion.query("ROLLBACK");
        } catch {
            // Si falla el rollback, el error original es el importante
        }
        throw error;
    } finally {
        conexion.release();
    }
}
