import { Pool, types } from "pg";


types.setTypeParser(1082, (valor: string) => valor);
types.setTypeParser(1700, (valor: string) => parseFloat(valor));

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

export default pool;
