import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import Modal from "./Modal";
import { bs } from "../utils/dinero";
import { contratarArtista } from "../utils/contrataciones";
import { enlaceLlamada, enlaceWhatsApp } from "../utils/contacto";
import { obtenerMisEventos } from "../utils/eventos";
import type { Evento } from "../utils/eventos";

export interface ArtistaContratable {
    tipo: "BANDA" | "SOLISTA";
    id: number; // id_agrupacion o id_musico
    nombre: string;
    telefono: string | null;
}

interface Props {
    artista: ArtistaContratable;
    onCerrar: () => void;
    onHecho: (mensaje: string) => void;
}

// Desde el perfil de un músico o de una banda: contactarlo por WhatsApp/teléfono y contratarlo para uno de mis eventos
function ContratarDesdePerfil({ artista, onCerrar, onHecho }: Props) {
    const [eventos, setEventos] = useState<Evento[] | null>(null);
    const [idEvento, setIdEvento] = useState("");
    const [monto, setMonto] = useState("");
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        const hoy = new Date().toISOString().slice(0, 10);
        obtenerMisEventos()
            .then((lista) =>
                setEventos(
                    lista.filter(
                        (e) =>
                            e.estado === "PROGRAMADO" &&
                            String(e.fecha_evento).slice(0, 10) >= hoy &&
                            // Que ese artista no esté ya contratado en el evento
                            !e.artistas.some((a) =>
                                artista.tipo === "BANDA" ? a.id_agrupacion === artista.id : a.id_musico === artista.id
                            )
                    )
                )
            )
            .catch(() => {
                setEventos([]);
                setError("No se pudieron cargar tus eventos.");
            });
    }, [artista.id, artista.tipo]);

    const valor = Number(monto);
    const montoValido = valor > 0 && Number.isFinite(valor);
    const comision = Math.round(valor * 10) / 10;
    const mensajeWhatsApp = `Hola ${artista.nombre}, te escribo desde StageUp. Quisiera contratarte para un evento. ¿Estás disponible?`;

    async function enviar(e: FormEvent) {
        e.preventDefault();
        setError("");
        if (!idEvento) return setError("Elige el evento para el que lo contratas.");
        if (!montoValido) return setError("Escribe un monto mayor a 0.");
        try {
            setEnviando(true);
            const r = await contratarArtista({
                id_evento: Number(idEvento),
                ...(artista.tipo === "BANDA" ? { id_agrupacion: artista.id } : { id_musico: artista.id }),
                monto_acordado: valor
            });
            onHecho(r.mensaje);
        } catch (err) {
            setError(err instanceof Error ? err.message : "No se pudo enviar la propuesta.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <Modal titulo="Contratar" onCerrar={onCerrar}>
            <h2>
                {artista.tipo === "BANDA" ? "🎸" : "🎤"} Contratar a {artista.nombre}
            </h2>

            <h3>Contacto</h3>
            {artista.telefono ? (
                <p>
                    Teléfono: <strong>{artista.telefono}</strong>
                    <br />
                    <a className="su-btn su-btn-principal su-btn-sm" href={enlaceWhatsApp(artista.telefono, mensajeWhatsApp)} target="_blank" rel="noreferrer">
                        Escribir por WhatsApp
                    </a>{" "}
                    <a className="su-btn su-btn-contorno su-btn-sm" href={enlaceLlamada(artista.telefono)}>
                        Llamar
                    </a>
                </p>
            ) : (
                <p>
                    {artista.tipo === "BANDA" ? "El líder de esta banda" : "Este músico"} todavía no registró un teléfono. Puedes
                    enviarle la propuesta de todas formas y la verá en su espacio de StageUp.
                </p>
            )}

            <h3>Proponer contratación</h3>
            {eventos === null ? (
                <p>Cargando tus eventos...</p>
            ) : eventos.length === 0 ? (
                <p>
                    No tienes un evento próximo disponible para este artista. Primero{" "}
                    <Link to="/eventos">crea tu evento en «Eventos y lugares»</Link> y luego vuelve aquí.
                </p>
            ) : (
                <form onSubmit={enviar}>
                    <label htmlFor="cd-evento">¿Para qué evento?</label>
                    <select id="cd-evento" value={idEvento} onChange={(e) => setIdEvento(e.target.value)} required>
                        <option value="">Elige un evento</option>
                        {eventos.map((ev) => (
                            <option key={ev.id_evento} value={ev.id_evento}>
                                {ev.nombre} · {String(ev.fecha_evento).slice(0, 10)}
                            </option>
                        ))}
                    </select>

                    <label htmlFor="cd-monto">Monto acordado (Bs)</label>
                    <input id="cd-monto" type="number" min="0.01" step="0.01" required value={monto} onChange={(e) => setMonto(e.target.value)} />
                    {montoValido && (
                        <p>
                            <small>
                                Comisión de StageUp (10 %): {bs(comision)} · Recibe el artista: {bs(valor - comision)}
                            </small>
                        </p>
                    )}

                    {error && (
                        <p role="alert" className="mensaje-error">
                            {error}
                        </p>
                    )}
                    <div className="form-botones">
                        <button type="submit" className="su-btn su-btn-principal" disabled={enviando}>
                            {enviando ? "Enviando..." : "Enviar propuesta"}
                        </button>
                    </div>
                </form>
            )}
            {eventos !== null && eventos.length === 0 && error && (
                <p role="alert" className="mensaje-error">
                    {error}
                </p>
            )}
            <div className="form-botones">
                <button type="button" className="su-btn su-btn-vidrio" onClick={onCerrar}>
                    Cerrar
                </button>
            </div>
        </Modal>
    );
}

export default ContratarDesdePerfil;
