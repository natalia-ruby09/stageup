import { API_URL } from "../config";
import { limpiarSesion, mensajeDeError, obtenerToken } from "./sesion";

interface Opciones {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
}

// Llamada al backend con el token de la sesión. Lanza un Error con el mensaje del servidor.
export async function api<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
    const token = obtenerToken();

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        method: opciones.method || "GET",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: opciones.body !== undefined ? JSON.stringify(opciones.body) : undefined
    });

    const datos = await respuesta.json().catch(() => null);

    if (respuesta.status === 401) {
        // El token venció o es inválido: se cierra la sesión local
        limpiarSesion();
        window.location.href = "/login";
        throw new Error("Tu sesión venció. Inicia sesión nuevamente.");
    }

    if (!respuesta.ok) {
        throw new Error(mensajeDeError(datos || {}, "No se pudo completar la operación."));
    }

    return datos as T;
}
