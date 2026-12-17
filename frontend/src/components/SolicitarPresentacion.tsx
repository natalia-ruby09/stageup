import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Modal from "./Modal";
import { api } from "../utils/api";
import { obtenerMisAgrupaciones } from "../utils/agrupaciones";
import type { MiAgrupacion } from "../utils/agrupaciones";
import { crearSolicitud } from "../utils/solicitudes";
import type { Musico } from "../utils/musicos";
import type { Evento } from "../utils/eventos";

interface Props {
    evento: Evento;
    onCerrar: () => void;
    onHecho: (mensaje: string) => void;
}

// El músico pide presentarse en un evento (solo o con una banda que lidera)
function SolicitarPresentacion({ evento, onCerrar, onHecho }: Props) {
    const [perfil, setPerfil] = useState<Musico | null | undefined>(undefined);
    const [bandas, setBandas] = useState<MiAgrupacion[]>([]);
    const [como, setComo] = useState("SOLO");
    const [mensaje, setMensaje] = useState("");
    const [monto, setMonto] = useState("");
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        api<Musico | null>("/musicos/mio")
            .then(async (p) => {
                setPerfil(p);
                if (p) setBandas((await obtenerMisAgrupaciones()).filter((g) => g.es_lider));
            })
            .catch(() => setPerfil(null));
    }, []);

    async function enviar(e: FormEvent) {
        e.preventDefault();
        setError("");
        if (monto && !(Number(monto) > 0)) return setError("El monto debe ser mayor a 0 (o déjalo vacío).");
        try {
            setEnviando(true);
            const r = await crearSolicitud({
                id_evento: evento.id_evento,
                ...(como !== "SOLO" ? { id_agrupacion: Number(como) } : {}),
                ...(mensaje.trim() ? { mensaje: mensaje.trim() } : {}),
                ...(monto ? { monto_propuesto: Number(monto) } : {})
            });
            onHecho(r.mensaje);
        } catch (err) {
            setError(err instanceof Error ? err.message : "No se pudo enviar la solicitud.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <Modal titulo="Quiero presentarme" onCerrar={onCerrar}>
            <h2>Presentarme en «{evento.nombre}»</h2>
            {perfil === undefined && <p>Cargando...</p>}
            {perfil === null && <p>Primero crea tu perfil musical desde «Mi espacio» para poder enviar solicitudes.</p>}
            {perfil && (
                <form onSubmit={enviar}>
                    <label htmlFor="sol-como">Me presento</label>
                    <select id="sol-como" value={como} onChange={(e) => setComo(e.target.value)}>
                        <option value="SOLO">🎤 Como solista ({perfil.nombre} {perfil.apellido})</option>
                        {bandas.map((b) => (
                            <option key={b.id_agrupacion} value={b.id_agrupacion}>
                                🎸 Con mi banda: {b.nombre}
                            </option>
                        ))}
                    </select>

                    <label htmlFor="sol-msg">Mensaje para el administrador (opcional)</label>
                    <textarea id="sol-msg" maxLength={300} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />

                    <label htmlFor="sol-monto">Pago que propones en Bs (opcional)</label>
                    <input id="sol-monto" type="number" min="0.01" step="0.01" value={monto} onChange={(e) => setMonto(e.target.value)} />

                    {error && (
                        <p role="alert" className="mensaje-error">
                            {error}
                        </p>
                    )}
                    <div className="form-botones">
                        <button type="submit" className="su-btn su-btn-principal" disabled={enviando}>
                            {enviando ? "Enviando..." : "Enviar solicitud"}
                        </button>
                        <button type="button" className="su-btn su-btn-vidrio" onClick={onCerrar}>
                            Cerrar
                        </button>
                    </div>
                </form>
            )}
            {perfil === null && (
                <div className="form-botones">
                    <button type="button" className="su-btn su-btn-vidrio" onClick={onCerrar}>
                        Cerrar
                    </button>
                </div>
            )}
        </Modal>
    );
}

export default SolicitarPresentacion;
