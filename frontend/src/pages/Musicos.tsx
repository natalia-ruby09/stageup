import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "../estilos/estadisticas.css";
import BotonPdf from "../components/BotonPdf";
import Footer from "../components/Footer";
import FormularioMusico from "../components/FormularioMusico";
import ContratarDesdePerfil from "../components/ContratarDesdePerfil";
import { enlaceWhatsApp } from "../utils/contacto";
import { api } from "../utils/api";
import { obtenerUsuario } from "../utils/sesion";
import { NIVELES, etiquetaNivel, iniciales } from "../utils/musicos";
import type { Musico } from "../utils/musicos";

interface OpcionesFiltro {
    instrumentos: string[];
    generos: string[];
}

function Musicos() {
    const usuario = obtenerUsuario();
    const esMusico = usuario?.rol === "MUSICO";
    const esAdmin = usuario?.rol === "ADMINISTRADOR";
    // El cliente (organizador) y el administrador pueden contactar y contratar músicos
    const puedeContratar = usuario?.rol === "CLIENTE" || esAdmin;
    const [contratar, setContratar] = useState<Musico | null>(null);

    const [musicos, setMusicos] = useState<Musico[]>([]);
    const [opciones, setOpciones] = useState<OpcionesFiltro>({ instrumentos: [], generos: [] });
    const [miPerfil, setMiPerfil] = useState<Musico | null>(null);

    const [busqueda, setBusqueda] = useState("");
    const [instrumento, setInstrumento] = useState("");
    const [genero, setGenero] = useState("");
    const [nivel, setNivel] = useState("");

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [aviso, setAviso] = useState("");

    const [detalle, setDetalle] = useState<Musico | null>(null);
    // undefined = formulario cerrado, null = crear, Musico = editar
    const [formulario, setFormulario] = useState<Musico | null | undefined>(undefined);

    // Número que se incrementa para volver a pedir los datos al servidor
    const [recarga, setRecarga] = useState(0);

    // Lista de músicos (con retraso corto para no consultar en cada tecla)
    useEffect(() => {
        let cancelado = false;
        const temporizador = setTimeout(async () => {
            const params = new URLSearchParams();
            if (busqueda.trim()) params.set("busqueda", busqueda.trim());
            if (instrumento) params.set("instrumento", instrumento);
            if (genero) params.set("genero", genero);
            if (nivel) params.set("nivel", nivel);

            try {
                const datos = await api<Musico[]>(`/musicos?${params.toString()}`);
                if (!cancelado) {
                    setMusicos(datos);
                    setError("");
                }
            } catch (e) {
                if (!cancelado) setError(e instanceof Error ? e.message : "Error al cargar.");
            } finally {
                if (!cancelado) setCargando(false);
            }
        }, 250);

        return () => {
            cancelado = true;
            clearTimeout(temporizador);
        };
    }, [busqueda, instrumento, genero, nivel, recarga]);

    // Opciones de los filtros y mi propio perfil
    useEffect(() => {
        let cancelado = false;

        api<OpcionesFiltro>("/musicos/filtros")
            .then((datos) => !cancelado && setOpciones(datos))
            .catch(() => undefined);

        if (esMusico) {
            api<Musico | null>("/musicos/mio")
                .then((datos) => !cancelado && setMiPerfil(datos))
                .catch(() => undefined);
        }

        return () => {
            cancelado = true;
        };
    }, [recarga, esMusico]);

    function puedeModificar(m: Musico): boolean {
        return esAdmin || m.id_usuario === usuario?.id_usuario;
    }

    function alGuardar(mensaje: string) {
        setFormulario(undefined);
        setDetalle(null);
        setAviso(mensaje);
        setRecarga((n) => n + 1);
    }

    async function eliminar(m: Musico) {
        const propio = m.id_usuario === usuario?.id_usuario;
        const texto = propio
            ? "¿Seguro que quieres eliminar tu perfil musical?"
            : `¿Eliminar el perfil de ${m.nombre} ${m.apellido}?`;
        if (!window.confirm(texto)) return;

        try {
            await api(`/musicos/${m.id_musico}`, { method: "DELETE" });
            setDetalle(null);
            setAviso("Perfil eliminado correctamente.");
            setRecarga((n) => n + 1);
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo eliminar.");
        }
    }

    function limpiarFiltros() {
        setBusqueda("");
        setInstrumento("");
        setGenero("");
        setNivel("");
    }

    const hayFiltros = busqueda || instrumento || genero || nivel;

    return (
        <div>
            <Navbar />

            <main className="musicos-pagina">
                <header className="musicos-encabezado">
                    <div>
                        <p className="musicos-sobretitulo">COMUNIDAD STAGEUP</p>
                        <h1>Buscar músicos</h1>
                        <p>Encuentra músicos por instrumento, género y experiencia.</p>
                    </div>

                    <div className="su-acciones-fila">
                        <BotonPdf ruta="/musicos/reporte/pdf" archivo="reporte-musicos.pdf" texto="Reporte PDF" />
                        {esMusico && (
                            <button
                                type="button"
                                className="btn-primario"
                                onClick={() => setFormulario(miPerfil)}
                            >
                                {miPerfil ? "✏️ Editar mi perfil" : "➕ Crear mi perfil musical"}
                            </button>
                        )}
                    </div>
                </header>

                {esMusico && !miPerfil && (
                    <p className="musicos-banner">
                        Todavía no tienes perfil musical. Créalo para que otros músicos puedan
                        encontrarte.
                    </p>
                )}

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

                <section className="musicos-filtros" aria-label="Filtros">
                    <input
                        type="search"
                        placeholder="Buscar por nombre, instrumento o género"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        maxLength={80}
                        aria-label="Buscar músicos"
                    />

                    <select
                        value={instrumento}
                        onChange={(e) => setInstrumento(e.target.value)}
                        aria-label="Filtrar por instrumento"
                    >
                        <option value="">Todos los instrumentos</option>
                        {opciones.instrumentos.map((i) => (
                            <option key={i} value={i}>
                                {i}
                            </option>
                        ))}
                    </select>

                    <select
                        value={genero}
                        onChange={(e) => setGenero(e.target.value)}
                        aria-label="Filtrar por género"
                    >
                        <option value="">Todos los géneros</option>
                        {opciones.generos.map((g) => (
                            <option key={g} value={g}>
                                {g}
                            </option>
                        ))}
                    </select>

                    <select
                        value={nivel}
                        onChange={(e) => setNivel(e.target.value)}
                        aria-label="Filtrar por experiencia"
                    >
                        <option value="">Toda la experiencia</option>
                        {NIVELES.map((n) => (
                            <option key={n.valor} value={n.valor}>
                                {n.etiqueta}
                            </option>
                        ))}
                    </select>

                    {hayFiltros && (
                        <button type="button" className="btn-claro" onClick={limpiarFiltros}>
                            Limpiar
                        </button>
                    )}
                </section>

                {cargando ? (
                    <p className="musicos-vacio">Cargando músicos...</p>
                ) : musicos.length === 0 ? (
                    <p className="musicos-vacio">
                        {hayFiltros
                            ? "No hay músicos que coincidan con tu búsqueda."
                            : "Todavía no hay músicos registrados."}
                    </p>
                ) : (
                    <section className="musicos-grid">
                        {musicos.map((m) => (
                            <article key={m.id_musico} className="musico-card">
                                <div className="musico-avatar" aria-hidden="true">
                                    {iniciales(m.nombre, m.apellido)}
                                </div>

                                <h3>
                                    {m.nombre} {m.apellido}
                                </h3>

                                <div className="musico-insignias">
                                    <span className="insignia">{m.instrumento}</span>
                                    <span className="insignia insignia-suave">{m.genero_musical}</span>
                                </div>

                                <p className="musico-dato">
                                    {etiquetaNivel(m.nivel_experiencia)} ·{" "}
                                    {m.numero_presentaciones}{" "}
                                    {m.numero_presentaciones === 1 ? "presentación" : "presentaciones"}
                                </p>

                                <button
                                    type="button"
                                    className="btn-primario btn-bloque"
                                    onClick={() => setDetalle(m)}
                                >
                                    Ver perfil
                                </button>
                                {puedeContratar && (
                                    <button type="button" className="btn-claro btn-bloque" onClick={() => setContratar(m)}>
                                        Contratar
                                    </button>
                                )}
                            </article>
                        ))}
                    </section>
                )}
            </main>

            {detalle && (
                <div className="modal-fondo" onClick={() => setDetalle(null)}>
                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Perfil del músico"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="musico-avatar musico-avatar-grande" aria-hidden="true">
                            {iniciales(detalle.nombre, detalle.apellido)}
                        </div>
                        <h2>
                            {detalle.nombre} {detalle.apellido}
                        </h2>

                        <div className="musico-insignias centrado">
                            <span className="insignia">{detalle.instrumento}</span>
                            <span className="insignia insignia-suave">{detalle.genero_musical}</span>
                        </div>

                        <dl className="detalle-lista">
                            <dt>Experiencia</dt>
                            <dd>{etiquetaNivel(detalle.nivel_experiencia)}</dd>
                            <dt>Presentaciones</dt>
                            <dd>{detalle.numero_presentaciones}</dd>
                            <dt>Disponibilidad</dt>
                            <dd>{detalle.disponibilidad || "No indicada"}</dd>
                            <dt>Descripción</dt>
                            <dd>{detalle.descripcion || "Sin descripción"}</dd>
                            {(puedeContratar || detalle.id_usuario === usuario?.id_usuario) && (
                                <>
                                    <dt>Teléfono</dt>
                                    <dd>{detalle.telefono || "No indicado"}</dd>
                                </>
                            )}
                        </dl>

                        {puedeContratar && (
                            <div className="form-botones">
                                {detalle.telefono && (
                                    <a
                                        className="btn-primario"
                                        href={enlaceWhatsApp(detalle.telefono, `Hola ${detalle.nombre}, te escribo desde StageUp. Quisiera contratarte para un evento.`)}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        WhatsApp
                                    </a>
                                )}
                                <button
                                    type="button"
                                    className="btn-primario"
                                    onClick={() => {
                                        setContratar(detalle);
                                        setDetalle(null);
                                    }}
                                >
                                    Contratar
                                </button>
                            </div>
                        )}

                        <div className="form-botones">
                            <button type="button" className="btn-claro" onClick={() => setDetalle(null)}>
                                Cerrar
                            </button>
                            {puedeModificar(detalle) && (
                                <>
                                    <button
                                        type="button"
                                        className="btn-primario"
                                        onClick={() => {
                                            setFormulario(detalle);
                                            setDetalle(null);
                                        }}
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-peligro"
                                        onClick={() => eliminar(detalle)}
                                    >
                                        Eliminar
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {contratar && (
                <ContratarDesdePerfil
                    artista={{
                        tipo: "SOLISTA",
                        id: contratar.id_musico,
                        nombre: `${contratar.nombre} ${contratar.apellido}`,
                        telefono: contratar.telefono
                    }}
                    onCerrar={() => setContratar(null)}
                    onHecho={(m) => {
                        setContratar(null);
                        setAviso(m);
                    }}
                />
            )}

            {formulario !== undefined && (
                <div className="modal-fondo" onClick={() => setFormulario(undefined)}>
                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <FormularioMusico
                            musico={formulario}
                            onGuardado={alGuardar}
                            onCancelar={() => setFormulario(undefined)}
                        />
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}

export default Musicos;
