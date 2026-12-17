import { useCallback, useEffect, useState } from "react";
import Modal from "./Modal";
import BotonPdf from "./BotonPdf";
import { bs } from "../utils/dinero";
import {
    cambiarEstadoContratacion,
    ETIQUETA_ESTADO,
    obtenerContrataciones,
    VERBO_ACCION,
    type Contratacion
} from "../utils/contrataciones";
import { aceptarSolicitud, obtenerSolicitudes, rechazarSolicitud, type Solicitud } from "../utils/solicitudes";

const ICONO = { BANDA: "🎸 Banda", SOLISTA: "🎤 Solista" } as const;

interface Props {
    // El padre se entera cuando algo cambia para refrescar la lista de eventos
    onCambio: () => void;
    refresco: number;
}

// Panel del administrador: solicitudes de artistas y contrataciones
function PanelContrataciones({ onCambio, refresco }: Props) {
    const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
    const [contrataciones, setContrataciones] = useState<Contratacion[]>([]);
    const [error, setError] = useState("");
    const [aviso, setAviso] = useState("");
    const [aceptando, setAceptando] = useState<Solicitud | null>(null);
    const [monto, setMonto] = useState("");

    const cargar = useCallback(async () => {
        try {
            setError("");
            const [s, c] = await Promise.all([obtenerSolicitudes("PENDIENTE"), obtenerContrataciones()]);
            setSolicitudes(s);
            setContrataciones(c);
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudieron cargar las contrataciones.");
        }
    }, []);

    useEffect(() => {
        void cargar();
    }, [cargar, refresco]);

    async function aceptar() {
        if (!aceptando) return;
        if (!(Number(monto) > 0)) return setError("Escribe el monto acordado (mayor a 0).");
        try {
            const r = await aceptarSolicitud(aceptando.id_solicitud, Number(monto));
            setAviso(r.mensaje);
            setAceptando(null);
            await cargar();
            onCambio();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo aceptar la solicitud.");
        }
    }

    async function rechazar(s: Solicitud) {
        if (!window.confirm(`¿Rechazar la solicitud de ${s.artista}?`)) return;
        try {
            await rechazarSolicitud(s.id_solicitud);
            setAviso("Solicitud rechazada.");
            await cargar();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo rechazar.");
        }
    }

    async function cambiar(c: Contratacion, estado: string) {
        if (estado === "CANCELADA" && !window.confirm(`¿Cancelar la contratación de ${c.artista}?`)) return;
        try {
            const r = await cambiarEstadoContratacion(c.id_contratacion, estado);
            setAviso(r.mensaje);
            await cargar();
            onCambio();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo cambiar el estado.");
        }
    }

    const hayDemo = [...solicitudes, ...contrataciones].some((x) => "es_demo" in x && (x as Contratacion).es_demo);

    return (
        <section className="su-panel su-panel-ancho">
            <h2>Solicitudes de artistas</h2>
            <p>Músicos y bandas que piden presentarse en los eventos que gestionas.</p>
            {aviso && (
                <p role="status" className="mensaje-exito" onClick={() => setAviso("")}>
                    {aviso}
                </p>
            )}
            {error && (
                <p role="alert" className="mensaje-error">
                    {error}
                </p>
            )}

            {solicitudes.length === 0 ? (
                <p className="su-aviso">No hay solicitudes pendientes.</p>
            ) : (
                <div className="su-tabla-contenedor">
                    <table className="su-tabla">
                        <thead>
                            <tr>
                                <th>Evento</th>
                                <th>Artista</th>
                                <th>Mensaje</th>
                                <th>Propone</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {solicitudes.map((s) => (
                                <tr key={s.id_solicitud}>
                                    <td>
                                        {s.evento}
                                        <br />
                                        <small>{s.fecha_evento.slice(0, 10)}</small>
                                    </td>
                                    <td>
                                        {s.artista}
                                        <br />
                                        <small>
                                            {ICONO[s.tipo_artista]} · {s.genero_musical}
                                        </small>
                                    </td>
                                    <td>{s.mensaje || "—"}</td>
                                    <td>{s.monto_propuesto ? bs(Number(s.monto_propuesto)) : "A convenir"}</td>
                                    <td>
                                        <button
                                            type="button"
                                            className="su-btn su-btn-principal su-btn-sm"
                                            onClick={() => {
                                                setAceptando(s);
                                                setMonto(s.monto_propuesto ? String(s.monto_propuesto) : "");
                                            }}
                                        >
                                            Contratar
                                        </button>{" "}
                                        <button type="button" className="su-btn su-btn-vidrio su-btn-sm" onClick={() => rechazar(s)}>
                                            Rechazar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <h2>Contrataciones</h2>
            <p>Bandas y solistas contratados para los eventos.</p>
            {hayDemo && (
                <p>
                    <small>Las filas con la etiqueta DEMO son datos ficticios de demostración.</small>
                </p>
            )}
            {contrataciones.length === 0 ? (
                <p className="su-aviso">Todavía no hay contrataciones.</p>
            ) : (
                <div className="su-tabla-contenedor">
                    <table className="su-tabla">
                        <thead>
                            <tr>
                                <th>Evento</th>
                                <th>Artista</th>
                                <th>Monto</th>
                                <th>Comisión</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contrataciones.map((c) => (
                                <tr key={c.id_contratacion}>
                                    <td>
                                        {c.evento}
                                        <br />
                                        <small>{c.fecha_evento.slice(0, 10)}</small>
                                    </td>
                                    <td>
                                        {c.artista} {c.es_demo && <span className="su-demo-tag">DEMO</span>}
                                        <br />
                                        <small>{ICONO[c.tipo_artista]}</small>
                                    </td>
                                    <td>{bs(Number(c.monto_acordado))}</td>
                                    <td>{bs(Number(c.monto_comision))}</td>
                                    <td>{ETIQUETA_ESTADO[c.estado]}</td>
                                    <td>
                                        <BotonPdf
                                            ruta={`/comprobantes/contratacion/${c.id_contratacion}`}
                                            archivo={`comprobante-contratacion-${c.id_contratacion}.pdf`}
                                            texto="Comprobante"
                                        />{" "}
                                        {c.acciones.map((a) => (
                                            <button key={a} type="button" className="su-btn su-btn-vidrio su-btn-sm" onClick={() => cambiar(c, a)}>
                                                {VERBO_ACCION[a]}
                                            </button>
                                        ))}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {aceptando && (
                <Modal titulo="Contratar artista" onCerrar={() => setAceptando(null)}>
                    <h2>Contratar a {aceptando.artista}</h2>
                    <p>
                        Para «{aceptando.evento}». Al aceptar, queda contratado de inmediato.
                    </p>
                    <label htmlFor="monto-sol">Monto acordado (Bs)</label>
                    <input id="monto-sol" type="number" min="0.01" step="0.01" value={monto} onChange={(e) => setMonto(e.target.value)} />
                    <div className="form-botones">
                        <button type="button" className="su-btn su-btn-principal" onClick={aceptar}>
                            Confirmar contratación
                        </button>
                        <button type="button" className="su-btn su-btn-vidrio" onClick={() => setAceptando(null)}>
                            Cerrar
                        </button>
                    </div>
                </Modal>
            )}
        </section>
    );
}

export default PanelContrataciones;
