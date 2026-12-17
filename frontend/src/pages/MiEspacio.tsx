import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { api } from "../utils/api";
import { obtenerUsuario } from "../utils/sesion";
import { bs } from "../utils/dinero";
import { etiquetaNivel, iniciales } from "../utils/musicos";
import {
    cambiarEstadoContratacion,
    ETIQUETA_ESTADO,
    obtenerContrataciones,
    VERBO_ACCION,
    type Contratacion
} from "../utils/contrataciones";
import type { Musico } from "../utils/musicos";
import {
    obtenerInvitacionesRecibidas,
    obtenerMisAgrupaciones,
    responderInvitacion,
    type InvitacionRecibida,
    type MiAgrupacion
} from "../utils/agrupaciones";

// Espacio personal del músico: su perfil, sus grupos, sus invitaciones y su disponibilidad
function MiEspacio() {
    const usuario = obtenerUsuario();
    const [perfil, setPerfil] = useState<Musico | null>(null);
    const [grupos, setGrupos] = useState<MiAgrupacion[]>([]);
    const [invitaciones, setInvitaciones] = useState<InvitacionRecibida[]>([]);
    const [presentaciones, setPresentaciones] = useState<Contratacion[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [aviso, setAviso] = useState("");
    const [disponibilidad, setDisponibilidad] = useState("");
    const [guardando, setGuardando] = useState(false);

    const cargar = useCallback(async () => {
        try {
            setError("");
            const p = await api<Musico | null>("/musicos/mio");
            setPerfil(p);
            setDisponibilidad(p?.disponibilidad ?? "");
            if (p) {
                setGrupos(await obtenerMisAgrupaciones());
                setInvitaciones(await obtenerInvitacionesRecibidas());
                setPresentaciones(await obtenerContrataciones());
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : "No pudimos cargar tu espacio. Inténtalo de nuevo.");
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        void cargar();
    }, [cargar]);

    async function responder(id: number, decision: "ACEPTAR" | "RECHAZAR") {
        try {
            const r = await responderInvitacion(id, decision);
            setAviso(r.mensaje || (decision === "ACEPTAR" ? "¡Te uniste al grupo!" : "Invitación rechazada."));
            await cargar();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo responder la invitación.");
        }
    }

    async function cambiarPresentacion(id: number, estado: string) {
        try {
            const r = await cambiarEstadoContratacion(id, estado);
            setAviso(r.mensaje);
            await cargar();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo responder la propuesta.");
        }
    }

    async function guardarDisponibilidad() {
        if (!perfil) return;
        try {
            setGuardando(true);
            await api(`/musicos/${perfil.id_musico}`, { method: "PATCH", body: { disponibilidad: disponibilidad.trim() } });
            setAviso("Disponibilidad actualizada.");
            await cargar();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo guardar la disponibilidad.");
        } finally {
            setGuardando(false);
        }
    }

    const pendientes = invitaciones.filter((i) => i.estado === "PENDIENTE");

    return (
        <Layout
            sobretitulo="MI ESPACIO MUSICAL"
            titulo={`¡Bienvenido a StageUp${usuario?.nombre ? ", " + usuario.nombre : ""}!`}
            descripcion="Administra tu perfil y encuentra oportunidades para hacer música."
        >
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
            {cargando && <p>Cargando tu espacio...</p>}

            {!cargando && !perfil && (
                <section className="su-panel">
                    <h2>Todavía no tienes perfil musical</h2>
                    <p>Créalo para que otros músicos puedan encontrarte.</p>
                    <Link to="/musicos" className="su-btn su-btn-principal">
                        Crear mi perfil
                    </Link>
                </section>
            )}

            {perfil && (
                <>
                    <section className="su-panel">
                        <h2>Mi perfil musical</h2>
                        <div className="musico-avatar" aria-hidden="true">
                            {iniciales(perfil.nombre, perfil.apellido)}
                        </div>
                        <h3>
                            {perfil.nombre} {perfil.apellido}
                        </h3>
                        <p>
                            {perfil.instrumento} · {perfil.genero_musical} · {etiquetaNivel(perfil.nivel_experiencia)}
                        </p>
                        <p>{perfil.numero_presentaciones} presentaciones</p>
                        <Link to="/musicos" className="su-btn su-btn-contorno su-btn-sm">
                            Editar mi perfil
                        </Link>
                    </section>

                    <section className="su-panel">
                        <h2>Mis invitaciones {pendientes.length > 0 && `(${pendientes.length})`}</h2>
                        {invitaciones.length === 0 ? (
                            <p>No tienes invitaciones por ahora.</p>
                        ) : (
                            <ul>
                                {invitaciones.map((i) => (
                                    <li key={i.id_invitacion}>
                                        <strong>{i.nombre_agrupacion}</strong> — de {i.nombre_remitente} {i.apellido_remitente}
                                        {i.mensaje && <em> “{i.mensaje}”</em>} · {i.estado}{" "}
                                        {i.estado === "PENDIENTE" && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="su-btn su-btn-principal su-btn-sm"
                                                    onClick={() => responder(i.id_invitacion, "ACEPTAR")}
                                                >
                                                    Aceptar
                                                </button>{" "}
                                                <button
                                                    type="button"
                                                    className="su-btn su-btn-contorno su-btn-sm"
                                                    onClick={() => responder(i.id_invitacion, "RECHAZAR")}
                                                >
                                                    Rechazar
                                                </button>
                                            </>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="su-panel">
                        <h2>Mis presentaciones y propuestas</h2>
                        {presentaciones.length === 0 ? (
                            <p>
                                Aún no tienes presentaciones. Pide presentarte en la sección <Link to="/eventos">Eventos y lugares</Link>.
                            </p>
                        ) : (
                            <ul>
                                {presentaciones.map((c) => (
                                    <li key={c.id_contratacion}>
                                        <strong>{c.evento}</strong> · {c.fecha_evento.slice(0, 10)} · {c.hora_inicio}-{c.hora_fin} ·{" "}
                                        {c.tipo_artista === "BANDA" ? `con ${c.artista}` : "como solista"} · te pagan {bs(Number(c.monto_agrupacion))} ·{" "}
                                        {ETIQUETA_ESTADO[c.estado]}{" "}
                                        {c.acciones
                                            .filter((a) => a !== "COMPLETADA")
                                            .map((a) => (
                                                <button
                                                    key={a}
                                                    type="button"
                                                    className="su-btn su-btn-contorno su-btn-sm"
                                                    onClick={() => cambiarPresentacion(c.id_contratacion, a)}
                                                >
                                                    {VERBO_ACCION[a]}
                                                </button>
                                            ))}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="su-panel">
                        <h2>Mis grupos musicales</h2>
                        {grupos.length === 0 ? (
                            <p>Aún no perteneces a ningún grupo.</p>
                        ) : (
                            <ul>
                                {grupos.map((g) => (
                                    <li key={g.id_agrupacion}>
                                        <strong>{g.nombre}</strong> · {g.genero_musical} {g.es_lider && <span className="insignia">Líder</span>}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <Link to="/agrupaciones" className="su-btn su-btn-contorno su-btn-sm">
                            Ver grupos musicales
                        </Link>
                    </section>

                    <section className="su-panel">
                        <h2>Mi disponibilidad</h2>
                        <label htmlFor="disp">¿Cuándo estás disponible?</label>
                        <input
                            id="disp"
                            maxLength={120}
                            placeholder="Ej. Fines de semana por la tarde"
                            value={disponibilidad}
                            onChange={(e) => setDisponibilidad(e.target.value)}
                        />
                        <button type="button" className="su-btn su-btn-principal su-btn-sm" disabled={guardando} onClick={guardarDisponibilidad}>
                            {guardando ? "Guardando..." : "Guardar"}
                        </button>
                    </section>

                    <section className="su-panel">
                        <h2>¿Qué deseas hacer?</h2>
                        <Link to="/musicos" className="su-btn su-btn-contorno">
                            Buscar músicos
                        </Link>{" "}
                        <Link to="/agrupaciones" className="su-btn su-btn-contorno">
                            Grupos musicales
                        </Link>{" "}
                        <Link to="/eventos" className="su-btn su-btn-contorno">
                            Eventos y lugares
                        </Link>{" "}
                        <Link to="/salas" className="su-btn su-btn-contorno">
                            Salas para practicar
                        </Link>
                    </section>
                </>
            )}
        </Layout>
    );
}

export default MiEspacio;
