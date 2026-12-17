import { API_URL } from "../config";
import { limpiarSesion, obtenerToken } from "./sesion";

// Descarga un reporte PDF del backend. Los reportes exigen iniciar sesión, por eso no basta
// con abrir la dirección en el navegador: hay que enviar el token y guardar el archivo recibido.
export async function descargarPdf(ruta: string, nombreArchivo: string): Promise<void> {
    const token = obtenerToken();

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    if (respuesta.status === 401) {
        limpiarSesion();
        window.location.href = "/login";
        throw new Error("Tu sesión venció. Inicia sesión nuevamente.");
    }
    if (respuesta.status === 403) {
        throw new Error("No tienes permiso para descargar este reporte.");
    }
    if (!respuesta.ok) {
        throw new Error("No se pudo generar el reporte. Inténtalo de nuevo.");
    }

    const archivo = await respuesta.blob();
    if (!archivo.type.includes("pdf")) {
        throw new Error("El servidor no devolvió un PDF válido.");
    }

    const direccion = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = direccion;
    enlace.download = nombreArchivo;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(direccion), 1000);
}
