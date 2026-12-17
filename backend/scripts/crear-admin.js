// Crea (o actualiza) un usuario ADMINISTRADOR.
// Uso:  node scripts/crear-admin.js correo@ejemplo.com "ContraseñaFuerte#2026" "Nombre" "Apellido"
require("dotenv").config();
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

async function main() {
    const [correo, contrasena, nombre = "Admin", apellido = "StageUp"] = process.argv.slice(2);

    if (!correo || !contrasena) {
        console.log('Uso: node scripts/crear-admin.js correo contraseña "Nombre" "Apellido"');
        process.exit(1);
    }
    if (contrasena.length < 8) {
        console.log("La contraseña debe tener al menos 8 caracteres.");
        process.exit(1);
    }

    const pool = new Pool({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    const rol = await pool.query("SELECT id_rol FROM roles WHERE nombre = 'ADMINISTRADOR'");
    if (rol.rowCount === 0) {
        console.log("No existe el rol ADMINISTRADOR. Ejecuta primero stageup_bd.sql");
        process.exit(1);
    }

    const hash = await bcrypt.hash(contrasena, 10);
    await pool.query(
        `INSERT INTO usuarios (id_rol, nombre, apellido, correo, contrasena_hash)
         VALUES ($1, $2, $3, LOWER($4), $5)
         ON CONFLICT (LOWER(correo))
         DO UPDATE SET id_rol = $1, contrasena_hash = $5, activo = TRUE,
                       intentos_fallidos = 0, bloqueado_hasta = NULL`,
        [rol.rows[0].id_rol, nombre, apellido, correo, hash]
    );

    console.log("Administrador listo:", correo);
    await pool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
