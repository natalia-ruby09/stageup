import { useState } from "react";
import { descargarPdf } from "../utils/descargas";

interface Props {
    // Ruta del reporte en el backend, por ejemplo "/musicos/reporte/pdf"
    ruta: string;
    // Nombre con el que se guarda el archivo
    archivo: string;
    texto?: string;
}

// Botón que descarga un reporte en PDF (enviando el token de la sesión)
function BotonPdf({ ruta, archivo, texto = "Descargar PDF" }: Props) {
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    async function descargar() {
        setError("");
        setCargando(true);
        try {
            await descargarPdf(ruta, archivo);
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo descargar el reporte.");
        } finally {
            setCargando(false);
        }
    }

    return (
        <span className="su-boton-pdf">
            <button
                type="button"
                className="su-btn su-btn-contorno su-btn-sm"
                onClick={descargar}
                disabled={cargando}
            >
                <i className="bi bi-file-earmark-pdf" aria-hidden="true" />{" "}
                {cargando ? "Generando..." : texto}
            </button>
            {error && (
                <small role="alert" className="su-pdf-error">
                    {error}
                </small>
            )}
        </span>
    );
}

export default BotonPdf;
