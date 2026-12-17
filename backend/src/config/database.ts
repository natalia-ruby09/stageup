import { Pool, types } from "pg";

// Las fechas (DATE) se devuelven como texto "AAAA-MM-DD" y no como objetos Date,
// para que la zona horaria no las corra un día. Los montos (NUMERIC) se devuelven como números.
types.setTypeParser(1082, (valor: string) => valor);
types.setTypeParser(1700, (valor: string) => parseFloat(valor));

// Todos los datos de conexión vienen del archivo .env (nunca se escriben en el código)
const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

export default pool;
