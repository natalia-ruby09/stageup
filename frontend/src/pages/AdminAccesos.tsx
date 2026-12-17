import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../estilos/estadisticas.css";
import BotonPdf from "../components/BotonPdf";
import { API_URL } from "../config";
import { limpiarSesion, mensajeDeError, obtenerToken } from "../utils/sesion";

interface RegistroAcceso {
    id_log: number;
    usuario: string;
    correo: string | null;
    ip: string | null;
    evento: string;
    navegador: string | null;
    fecha_hora: string;
}

const ETIQUETA_EVENTO: Record<string, string> = {
    INGRESO: "Ingreso",
    SALIDA: "Salida",
    INTENTO_FALLIDO: "Intento fallido",
    BLOQUEO: "Bloqueo"
};

function AdminAccesos() {
    const [registros, setRegistros] = useState<RegistroAcceso[]>([]);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        async function cargar() {
            try {
                const respuesta = await fetch(`${API_URL}/auth/accesos`, {
                    headers: { Authorization: `Bearer ${obtenerToken()}` }
                });
                const datos = await respuesta.json();

                if (respuesta.status === 401) {
                    // El token venció: hay que iniciar sesión otra vez
                    limpiarSesion();
                    navigate("/login");
                    return;
                }
                if (!respuesta.ok) {
                    throw new Error(mensajeDeError(datos, "No se pudo cargar el log."));
                }
                setRegistros(datos);
            } catch (e) {
                setError(e instanceof Error ? e.message : "No se pudo conectar con el servidor.");
            } finally {
                setCargando(false);
            }
        }
        cargar();
    }, [navigate]);

    return (
        <div>
            <Navbar />
            <main className="admin-pagina">
                <h1>Log de accesos</h1>
                <p>Ingresos, salidas, intentos fallidos y bloqueos (los 200 más recientes).</p>
                <BotonPdf ruta="/auth/accesos/reporte/pdf" archivo="reporte-accesos.pdf" texto="Descargar reporte PDF" />

                {cargando && <p>Cargando...</p>}
                {error && <p className="mensaje-error">{error}</p>}

                {!cargando && !error && (
                    <div className="tabla-contenedor">
                        <table className="tabla-admin">
                            <thead>
                                <tr>
                                    <th>Fecha y hora</th>
                                    <th>Usuario</th>
                                    <th>Correo</th>
                                    <th>Evento</th>
                                    <th>IP</th>
                                    <th>Navegador</th>
                                </tr>
                            </thead>
                            <tbody>
                                {registros.map((r) => (
                                    <tr key={r.id_log}>
                                        <td>{new Date(r.fecha_hora).toLocaleString("es-BO")}</td>
                                        <td>{r.usuario}</td>
                                        <td>{r.correo || "—"}</td>
                                        <td>
                                            <span className={`evento evento-${r.evento}`}>
                                                {ETIQUETA_EVENTO[r.evento] || r.evento}
                                            </span>
                                        </td>
                                        <td>{r.ip || "—"}</td>
                                        <td className="celda-navegador">{r.navegador || "—"}</td>
                                    </tr>
                                ))}
                                {registros.length === 0 && (
                                    <tr>
                                        <td colSpan={6}>Todavía no hay registros.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminAccesos;
