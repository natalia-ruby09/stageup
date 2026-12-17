export interface UsuarioSesion {
    id_usuario: number;
    nombre: string;
    apellido: string;
    correo: string;
    rol: string;
}

const CLAVE_TOKEN = "stageup_token";
const CLAVE_USUARIO = "stageup_usuario";

export function obtenerToken(): string | null {
    return localStorage.getItem(CLAVE_TOKEN);
}

export function obtenerUsuario(): UsuarioSesion | null {
    const guardado = localStorage.getItem(CLAVE_USUARIO);
    if (!guardado) return null;
    try {
        const usuario = JSON.parse(guardado) as UsuarioSesion;
        // Una sesión guardada antes de la migración puede traer el rol viejo ORGANIZADOR: ahora es CLIENTE
        if (usuario.rol === "ORGANIZADOR") usuario.rol = "CLIENTE";
        return usuario;
    } catch {
        return null;
    }
}

export function guardarSesion(token: string, usuario: UsuarioSesion) {
    localStorage.setItem(CLAVE_TOKEN, token);
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

export function limpiarSesion() {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
}

// Convierte la respuesta de error del backend (string o lista) en un solo texto
export function mensajeDeError(datos: { message?: string | string[] }, porDefecto: string): string {
    if (Array.isArray(datos.message)) return datos.message.join(". ");
    return datos.message || porDefecto;
}
