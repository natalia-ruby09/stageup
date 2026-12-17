import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "../utils/api";
import {
    GENEROS_SUGERIDOS,
    INSTRUMENTOS_SUGERIDOS,
    NIVELES
} from "../utils/musicos";
import type { Musico } from "../utils/musicos";

interface Props {
    // null = crear perfil nuevo; con datos = editar
    musico: Musico | null;
    onGuardado: (mensaje: string) => void;
    onCancelar: () => void;
}

function FormularioMusico({ musico, onGuardado, onCancelar }: Props) {
    const [instrumento, setInstrumento] = useState(musico?.instrumento || "");
    const [genero, setGenero] = useState(musico?.genero_musical || "");
    const [nivel, setNivel] = useState(musico?.nivel_experiencia || "PRINCIPIANTE");
    const [presentaciones, setPresentaciones] = useState(
        String(musico?.numero_presentaciones ?? 0)
    );
    const [disponibilidad, setDisponibilidad] = useState(musico?.disponibilidad || "");
    const [descripcion, setDescripcion] = useState(musico?.descripcion || "");
    const [telefono, setTelefono] = useState(musico?.telefono || "");
    const [error, setError] = useState("");
    const [guardando, setGuardando] = useState(false);

    async function guardar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        const numero = Number(presentaciones);
        if (!Number.isInteger(numero) || numero < 0) {
            setError("El número de presentaciones debe ser un entero de 0 o más.");
            return;
        }

        if (telefono.trim() && !/^\+?[0-9 ]{7,16}$/.test(telefono.trim())) {
            setError("El teléfono debe tener entre 7 y 15 números (puede empezar con +).");
            return;
        }

        const datos = {
            telefono: telefono.trim(),
            instrumento: instrumento.trim(),
            genero_musical: genero.trim(),
            nivel_experiencia: nivel,
            numero_presentaciones: numero,
            disponibilidad: disponibilidad.trim(),
            descripcion: descripcion.trim()
        };

        setGuardando(true);
        try {
            if (musico) {
                await api(`/musicos/${musico.id_musico}`, { method: "PATCH", body: datos });
                onGuardado("Perfil actualizado correctamente.");
            } else {
                await api("/musicos", { method: "POST", body: datos });
                onGuardado("¡Tu perfil musical fue creado!");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "No se pudo guardar el perfil.");
        } finally {
            setGuardando(false);
        }
    }

    return (
        <form className="form-musico" onSubmit={guardar}>
            <h2>{musico ? "Editar perfil musical" : "Crea tu perfil musical"}</h2>

            <label htmlFor="m-instrumento">Instrumento o función *</label>
            <input
                id="m-instrumento"
                list="lista-instrumentos"
                value={instrumento}
                onChange={(e) => setInstrumento(e.target.value)}
                required
                maxLength={60}
                placeholder="Ej: Guitarra, Voz, Batería"
            />
            <datalist id="lista-instrumentos">
                {INSTRUMENTOS_SUGERIDOS.map((i) => (
                    <option key={i} value={i} />
                ))}
            </datalist>

            <label htmlFor="m-genero">Género musical *</label>
            <input
                id="m-genero"
                list="lista-generos"
                value={genero}
                onChange={(e) => setGenero(e.target.value)}
                required
                maxLength={60}
                placeholder="Ej: Rock, Folklore, Jazz"
            />
            <datalist id="lista-generos">
                {GENEROS_SUGERIDOS.map((g) => (
                    <option key={g} value={g} />
                ))}
            </datalist>

            <div className="form-fila">
                <div>
                    <label htmlFor="m-nivel">Nivel de experiencia *</label>
                    <select id="m-nivel" value={nivel} onChange={(e) => setNivel(e.target.value)}>
                        {NIVELES.map((n) => (
                            <option key={n.valor} value={n.valor}>
                                {n.etiqueta}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="m-presentaciones">Presentaciones realizadas</label>
                    <input
                        id="m-presentaciones"
                        type="number"
                        min={0}
                        max={100000}
                        step={1}
                        value={presentaciones}
                        onChange={(e) => setPresentaciones(e.target.value)}
                    />
                </div>
            </div>

            <label htmlFor="m-disponibilidad">Disponibilidad</label>
            <input
                id="m-disponibilidad"
                value={disponibilidad}
                onChange={(e) => setDisponibilidad(e.target.value)}
                maxLength={120}
                placeholder="Ej: Fines de semana por la tarde"
            />

            <label htmlFor="m-telefono">Teléfono / WhatsApp (opcional)</label>
            <input
                id="m-telefono"
                type="tel"
                inputMode="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                maxLength={16}
                placeholder="Ej: 70012345"
            />
            <small className="contador">Solo lo verán los clientes que quieran contratarte.</small>

            <label htmlFor="m-descripcion">Descripción</label>
            <textarea
                id="m-descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Cuenta brevemente tu experiencia y estilo"
            />
            <small className="contador">{descripcion.length}/500</small>

            {error && (
                <p role="alert" className="mensaje-error">
                    {error}
                </p>
            )}

            <div className="form-botones">
                <button type="button" className="btn-claro" onClick={onCancelar}>
                    Cancelar
                </button>
                <button type="submit" className="btn-primario" disabled={guardando}>
                    {guardando ? "Guardando..." : musico ? "Guardar cambios" : "Crear perfil"}
                </button>
            </div>
        </form>
    );
}

export default FormularioMusico;
