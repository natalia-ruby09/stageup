import {
    ConflictException,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException
} from "@nestjs/common";
import { Pool } from "pg";
import { CrearMusicoDto } from "./dto/crear-musico.dto";
import { ActualizarMusicoDto } from "./dto/actualizar-musico.dto";

export interface UsuarioToken {
    sub: number;
    correo: string;
    rol: string;
}

export interface FiltrosMusicos {
    busqueda?: string;
    instrumento?: string;
    genero?: string;
    nivel?: string;
}

// Campos que se devuelven siempre (une el perfil con los datos del usuario)
const SELECT_MUSICO = `
    SELECT
        m.id_musico,
        m.id_usuario,
        u.nombre,
        u.apellido,
        m.instrumento,
        m.genero_musical,
        m.nivel_experiencia,
        m.numero_presentaciones,
        m.disponibilidad,
        m.descripcion,
        m.telefono,
        m.fecha_creacion
    FROM musicos m
    INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
`;

// El teléfono solo lo ven los clientes y administradores (para contratar) y el propio músico
function conPrivacidad<T extends { id_usuario: number; telefono: string | null }>(fila: T, usuario?: UsuarioToken): T {
    if (!usuario) return fila;
    const puedeVer = usuario.rol === "CLIENTE" || usuario.rol === "ADMINISTRADOR" || fila.id_usuario === usuario.sub;
    return puedeVer ? fila : { ...fila, telefono: null };
}

@Injectable()
export class MusicosService {
    constructor(@Inject("DATABASE") private pool: Pool) {}

    // ------------------------------------------------------------------
    // Listar con búsqueda y filtros (solo perfiles activos)
    // ------------------------------------------------------------------
    async listar(filtros: FiltrosMusicos, usuario?: UsuarioToken) {
        const condiciones = ["m.activo = TRUE", "u.activo = TRUE"];
        const valores: string[] = [];

        if (filtros.busqueda?.trim()) {
            valores.push(`%${filtros.busqueda.trim()}%`);
            const n = valores.length;
            condiciones.push(
                `(u.nombre || ' ' || u.apellido ILIKE $${n}
                  OR m.instrumento ILIKE $${n}
                  OR m.genero_musical ILIKE $${n}
                  OR COALESCE(m.descripcion, '') ILIKE $${n})`
            );
        }
        if (filtros.instrumento) {
            valores.push(filtros.instrumento);
            condiciones.push(`LOWER(m.instrumento) = LOWER($${valores.length})`);
        }
        if (filtros.genero) {
            valores.push(filtros.genero);
            condiciones.push(`LOWER(m.genero_musical) = LOWER($${valores.length})`);
        }
        if (filtros.nivel) {
            valores.push(filtros.nivel);
            condiciones.push(`m.nivel_experiencia = $${valores.length}`);
        }

        const r = await this.pool.query(
            `${SELECT_MUSICO}
             WHERE ${condiciones.join(" AND ")}
             ORDER BY m.fecha_creacion DESC, m.id_musico DESC`,
            valores
        );
        return r.rows.map((f) => conPrivacidad(f, usuario));
    }

    // Datos agrupados para los gráficos estadísticos (solo perfiles activos)
    async estadisticas() {
        const base = `FROM musicos m INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
                      WHERE m.activo = TRUE AND u.activo = TRUE`;

        const total = await this.pool.query(`SELECT COUNT(*)::int AS total ${base}`);
        const porInstrumento = await this.pool.query(
            `SELECT INITCAP(m.instrumento) AS etiqueta, COUNT(*)::int AS total ${base}
             GROUP BY INITCAP(m.instrumento) ORDER BY total DESC, etiqueta LIMIT 10`
        );
        const porGenero = await this.pool.query(
            `SELECT INITCAP(m.genero_musical) AS etiqueta, COUNT(*)::int AS total ${base}
             GROUP BY INITCAP(m.genero_musical) ORDER BY total DESC, etiqueta LIMIT 10`
        );
        const porNivel = await this.pool.query(
            `SELECT m.nivel_experiencia AS etiqueta, COUNT(*)::int AS total ${base}
             GROUP BY m.nivel_experiencia ORDER BY total DESC`
        );

        return {
            total: total.rows[0].total as number,
            porInstrumento: porInstrumento.rows,
            porGenero: porGenero.rows,
            porNivel: porNivel.rows
        };
    }

    // Valores distintos para llenar los filtros de la pantalla
    async filtros() {
        const instrumentos = await this.pool.query(
            `SELECT DISTINCT INITCAP(m.instrumento) AS valor
             FROM musicos m INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
             WHERE m.activo = TRUE AND u.activo = TRUE
             ORDER BY valor`
        );
        const generos = await this.pool.query(
            `SELECT DISTINCT INITCAP(m.genero_musical) AS valor
             FROM musicos m INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
             WHERE m.activo = TRUE AND u.activo = TRUE
             ORDER BY valor`
        );
        return {
            instrumentos: instrumentos.rows.map((f) => f.valor),
            generos: generos.rows.map((f) => f.valor)
        };
    }

    // ------------------------------------------------------------------
    // Obtener uno / el mío
    // ------------------------------------------------------------------
    async obtener(id: number, usuario?: UsuarioToken) {
        const r = await this.pool.query(
            `${SELECT_MUSICO} WHERE m.id_musico = $1 AND m.activo = TRUE AND u.activo = TRUE`,
            [id]
        );
        if (r.rows.length === 0) {
            throw new NotFoundException("No se encontró el perfil de músico");
        }
        return conPrivacidad(r.rows[0], usuario);
    }

    async obtenerMio(idUsuario: number) {
        const r = await this.pool.query(
            `${SELECT_MUSICO} WHERE m.id_usuario = $1 AND m.activo = TRUE`,
            [idUsuario]
        );
        // Si todavía no creó su perfil se devuelve null (no es un error)
        return r.rows[0] ?? null;
    }

    // ------------------------------------------------------------------
    // Crear (cada usuario tiene como máximo un perfil)
    // ------------------------------------------------------------------
    async crear(idUsuario: number, datos: CrearMusicoDto) {
        const valores = [
            datos.instrumento,
            datos.genero_musical,
            datos.nivel_experiencia,
            datos.numero_presentaciones ?? 0,
            datos.disponibilidad || null,
            datos.descripcion || null,
            datos.telefono || null
        ];

        const previo = await this.pool.query(
            "SELECT id_musico, activo FROM musicos WHERE id_usuario = $1",
            [idUsuario]
        );

        let idMusico: number;

        if (previo.rows.length > 0) {
            if (previo.rows[0].activo) {
                throw new ConflictException("Ya tienes un perfil de músico creado");
            }
            // Tenía un perfil eliminado (eliminación lógica): se reactiva con los datos nuevos
            idMusico = previo.rows[0].id_musico;
            await this.pool.query(
                `UPDATE musicos
                 SET instrumento = $1, genero_musical = $2, nivel_experiencia = $3,
                     numero_presentaciones = $4, disponibilidad = $5, descripcion = $6,
                     telefono = $7, activo = TRUE
                 WHERE id_musico = $8`,
                [...valores, idMusico]
            );
        } else {
            const r = await this.pool.query(
                `INSERT INTO musicos
                    (id_usuario, instrumento, genero_musical, nivel_experiencia,
                     numero_presentaciones, disponibilidad, descripcion, telefono)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 RETURNING id_musico`,
                [idUsuario, ...valores]
            );
            idMusico = r.rows[0].id_musico;
        }

        return {
            mensaje: "Perfil de músico creado correctamente",
            musico: await this.obtener(idMusico)
        };
    }

    // ------------------------------------------------------------------
    // Actualizar / eliminar: solo el dueño del perfil o un administrador
    // ------------------------------------------------------------------
    private async verificarPermiso(idMusico: number, usuario: UsuarioToken) {
        const r = await this.pool.query(
            "SELECT id_usuario FROM musicos WHERE id_musico = $1 AND activo = TRUE",
            [idMusico]
        );
        if (r.rows.length === 0) {
            throw new NotFoundException("No se encontró el perfil de músico");
        }
        if (usuario.rol !== "ADMINISTRADOR" && r.rows[0].id_usuario !== usuario.sub) {
            throw new ForbiddenException("Solo puedes modificar tu propio perfil");
        }
    }

    async actualizar(idMusico: number, usuario: UsuarioToken, datos: ActualizarMusicoDto) {
        await this.verificarPermiso(idMusico, usuario);

        const columnas: string[] = [];
        const valores: unknown[] = [];
        const campos: (keyof ActualizarMusicoDto)[] = [
            "instrumento",
            "genero_musical",
            "nivel_experiencia",
            "numero_presentaciones",
            "disponibilidad",
            "descripcion",
            "telefono"
        ];

        for (const campo of campos) {
            if (datos[campo] !== undefined) {
                valores.push(datos[campo] === "" ? null : datos[campo]);
                columnas.push(`${campo} = $${valores.length}`);
            }
        }

        if (columnas.length > 0) {
            valores.push(idMusico);
            await this.pool.query(
                `UPDATE musicos SET ${columnas.join(", ")} WHERE id_musico = $${valores.length}`,
                valores
            );
        }

        return {
            mensaje: "Perfil actualizado correctamente",
            musico: await this.obtener(idMusico)
        };
    }

    // Eliminación LÓGICA: el registro se conserva, solo se marca como inactivo
    async eliminar(idMusico: number, usuario: UsuarioToken) {
        await this.verificarPermiso(idMusico, usuario);
        await this.pool.query("UPDATE musicos SET activo = FALSE WHERE id_musico = $1", [idMusico]);
        return { mensaje: "Perfil eliminado correctamente" };
    }
}
