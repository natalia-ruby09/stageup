import { useCallback, useEffect, useState } from "react";
import { bs } from "../utils/dinero";
import { cancelarSolicitud, obtenerMisSolicitudes, type Solicitud } from "../utils/solicitudes";

const ESTADO: Record<string, string> = {
    PENDIENTE: "Esperando respuesta",
    ACEPTADA: "¡Aceptada! Ya estás contratado",
    RECHAZADA: "Rechazada",
    CANCELADA: "Retirada"
};

// Las solicitudes que envió el músico para presentarse en eventos
function MisSolicitudes({ refresco }: { refresco: number }) {
    const [lista, setLista] = useState<Solicitud[] | null>(null);
    const [error, setError] = useState("");

    const cargar = useCallback(async () => {
        try {
            setError("");
            setLista(await obtenerMisSolicitudes());
        } catch {
            // Sin perfil musical todavía: simplemente no hay solicitudes que mostrar
            setLista([]);
        }
    }, []);

    useEffect(() => {
        void cargar();
    }, [cargar, refresco]);

    async function retirar(id: number) {
        try {
            await cancelarSolicitud(id);
            await cargar();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo retirar la solicitud.");
        }
    }

    if (!lista || lista.length === 0) return null;

    return (
        <section className="su-panel su-panel-ancho">
            <h2>Mis solicitudes para presentarme</h2>
            {error && (
                <p role="alert" className="mensaje-error">
                    {error}
                </p>
            )}
            <div className="su-tabla-contenedor">
                <table className="su-tabla">
                    <thead>
                        <tr>
                            <th>Evento</th>
                            <th>Me presento</th>
                            <th>Propuesta</th>
                            <th>Estado</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {lista.map((s) => (
                            <tr key={s.id_solicitud}>
                                <td>
                                    {s.evento}
                                    <br />
                                    <small>{s.fecha_evento.slice(0, 10)}</small>
                                </td>
                                <td>{s.tipo_artista === "BANDA" ? `🎸 ${s.artista}` : "🎤 Como solista"}</td>
                                <td>{s.monto_propuesto ? bs(Number(s.monto_propuesto)) : "A convenir"}</td>
                                <td>{ESTADO[s.estado]}</td>
                                <td>
                                    {s.estado === "PENDIENTE" && (
                                        <button type="button" className="su-btn su-btn-vidrio su-btn-sm" onClick={() => retirar(s.id_solicitud)}>
                                            Retirar
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export default MisSolicitudes;
