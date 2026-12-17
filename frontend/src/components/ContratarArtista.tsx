import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Modal from "./Modal";
import { api } from "../utils/api";
import { bs } from "../utils/dinero";
import { contratarArtista } from "../utils/contrataciones";
import { obtenerAgrupaciones } from "../utils/agrupaciones";
import type { Agrupacion } from "../utils/agrupaciones";
import type { Musico } from "../utils/musicos";
import type { Evento } from "../utils/eventos";

interface Props {
    evento: Evento;
    onCerrar: () => void;
    onHecho: (mensaje: string) => void;
}

// El administrador contrata una banda o un solista para un evento
function ContratarArtista({ evento, onCerrar, onHecho }: Props) {
    const [tipo, setTipo] = useState<"BANDA" | "SOLISTA">("BANDA");
    const [bandas, setBandas] = useState<Agrupacion[]>([]);
    const [solistas, setSolistas] = useState<Musico[]>([]);
    const [artista, setArtista] = useState("");
    const [monto, setMonto] = useState("");
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        obtenerAgrupaciones().then(setBandas).catch(() => setError("No se pudo cargar la lista de bandas."));
        api<Musico[]>("/musicos").then(setSolistas).catch(() => setError("No se pudo cargar la lista de músicos."));
    }, []);

    const yaContratados = new Set(evento.artistas.map((a) => `${a.tipo}-${a.id_agrupacion ?? a.id_musico}`));
    const valor = Number(monto);
    const comision = Math.round(valor * 10) / 10;
    const montoValido = valor > 0 && Number.isFinite(valor);

    async function enviar(e: FormEvent) {
        e.preventDefault();
        setError("");
        if (!artista) return setError("Elige a quién quieres contratar.");
        if (!montoValido) return setError("Escribe un monto mayor a 0.");
        try {
            setEnviando(true);
            const r = await contratarArtista({
                id_evento: evento.id_evento,
                ...(tipo === "BANDA" ? { id_agrupacion: Number(artista) } : { id_musico: Number(artista) }),
                monto_acordado: valor
            });
            onHecho(r.mensaje);
        } catch (err) {
            setError(err instanceof Error ? err.message : "No se pudo contratar.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <Modal titulo="Contratar artista" onCerrar={onCerrar}>
            <h2>Contratar para «{evento.nombre}»</h2>
            <form onSubmit={enviar}>
                <label htmlFor="tipo-artista">¿A quién contratas?</label>
                <select
                    id="tipo-artista"
                    value={tipo}
                    onChange={(e) => {
                        setTipo(e.target.value as "BANDA" | "SOLISTA");
                        setArtista("");
                    }}
                >
                    <option value="BANDA">🎸 Una banda</option>
                    <option value="SOLISTA">🎤 Un solista o cantante</option>
                </select>

                <label htmlFor="artista">{tipo === "BANDA" ? "Banda" : "Solista"}</label>
                <select id="artista" value={artista} onChange={(e) => setArtista(e.target.value)} required>
                    <option value="">Elige una opción</option>
                    {tipo === "BANDA"
                        ? bandas.map((b) => (
                              <option key={b.id_agrupacion} value={b.id_agrupacion} disabled={yaContratados.has(`BANDA-${b.id_agrupacion}`)}>
                                  {b.nombre} · {b.genero_musical}
                              </option>
                          ))
                        : solistas.map((m) => (
                              <option key={m.id_musico} value={m.id_musico} disabled={yaContratados.has(`SOLISTA-${m.id_musico}`)}>
                                  {m.nombre} {m.apellido} · {m.instrumento} · {m.genero_musical}
                              </option>
                          ))}
                </select>

                <label htmlFor="monto-artista">Monto acordado (Bs)</label>
                <input
                    id="monto-artista"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={monto}
                    onChange={(e) => setMonto(e.target.value)}
                />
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
                        {enviando ? "Enviando..." : "Contratar"}
                    </button>
                    <button type="button" className="su-btn su-btn-vidrio" onClick={onCerrar}>
                        Cerrar
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default ContratarArtista;
