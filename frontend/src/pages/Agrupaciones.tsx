
import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import ContratarDesdePerfil from "../components/ContratarDesdePerfil";
import { enlaceWhatsApp } from "../utils/contacto";
import { obtenerUsuario } from "../utils/sesion";
import Portada from "../components/Portada";
import {
    obtenerAgrupaciones,
    obtenerDetalleAgrupacion,
    obtenerIntegrantes,
    crearAgrupacion,
    obtenerMisAgrupaciones,
    actualizarAgrupacion,
    eliminarAgrupacion
} from "../utils/agrupaciones";
import type {
    Agrupacion,
    IntegranteAgrupacion,
    MiAgrupacion
} from "../utils/agrupaciones";

function Agrupaciones() {
    const usuario = obtenerUsuario();
    const esMusico = usuario?.rol === "MUSICO";
    // El cliente (organizador) y el administrador pueden contactar y contratar bandas
    const puedeContratar = usuario?.rol === "CLIENTE" || usuario?.rol === "ADMINISTRADOR";
    const [contratar, setContratar] = useState<Agrupacion | null>(null);
    const [agrupaciones, setAgrupaciones] = useState<Agrupacion[]>([]);
    const [misAgrupaciones, setMisAgrupaciones] = useState<MiAgrupacion[]>([]);

    const [busqueda, setBusqueda] = useState("");
    const [genero, setGenero] = useState("");

    const [detalle, setDetalle] = useState<Agrupacion | null>(null);
    const [integrantes, setIntegrantes] = useState<IntegranteAgrupacion[]>([]);

    const [cargando, setCargando] = useState(true);
    const [cargandoDetalle, setCargandoDetalle] = useState(false);
    const [error, setError] = useState("");
    const [errorDetalle, setErrorDetalle] = useState("");

    const [formularioAbierto, setFormularioAbierto] = useState(false);
    const [nombre, setNombre] = useState("");
    const [generoNuevo, setGeneroNuevo] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [guardando, setGuardando] = useState(false);
    const [errorFormulario, setErrorFormulario] = useState("");
    const [mensaje, setMensaje] = useState("");

    const [agrupacionEditando, setAgrupacionEditando] =
        useState<Agrupacion | null>(null);
    const [nombreEditar, setNombreEditar] = useState("");
    const [generoEditar, setGeneroEditar] = useState("");
    const [descripcionEditar, setDescripcionEditar] = useState("");
    const [guardandoEdicion, setGuardandoEdicion] = useState(false);
    const [errorEdicion, setErrorEdicion] = useState("");

    const [eliminando, setEliminando] = useState<number | null>(null);

    async function cargarAgrupaciones() {
    setCargando(true);

    try {
        const [datos, mias] = await Promise.all([
            obtenerAgrupaciones(),
            esMusico
                ? obtenerMisAgrupaciones()
                : Promise.resolve([])
        ]);

        setAgrupaciones(datos);
        setMisAgrupaciones(mias);
        setError("");
    } catch (e) {
        setError(
            e instanceof Error
                ? e.message
                : "No se pudieron cargar las agrupaciones."
        );
    } finally {
        setCargando(false);
    }
}

    useEffect(() => {
        cargarAgrupaciones();
    }, []);

    const idsAgrupacionesLider = new Set(
        misAgrupaciones
            .filter((a) => a.es_lider)
            .map((a) => a.id_agrupacion)
    );

    const generos = useMemo(
        () =>
            [...new Set(agrupaciones.map((a) => a.genero_musical))].sort(),
        [agrupaciones]
    );

    const visibles = agrupaciones.filter((a) => {
        const coincideGenero = !genero || a.genero_musical === genero;

        const texto = `${a.nombre} ${a.genero_musical} ${a.descripcion || ""}`
            .toLowerCase();

        const coincideBusqueda = texto.includes(busqueda.trim().toLowerCase());

        return coincideGenero && coincideBusqueda;
    });

    async function guardarAgrupacion(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErrorFormulario("");
        setMensaje("");

        if (!nombre.trim() || !generoNuevo.trim()) {
            setErrorFormulario("El nombre y el género musical son obligatorios.");
            return;
        }

        if (nombre.trim().length > 80) {
            setErrorFormulario("El nombre no debe superar los 80 caracteres.");
            return;
        }

        if (generoNuevo.trim().length > 60) {
            setErrorFormulario("El género no debe superar los 60 caracteres.");
            return;
        }

        if (descripcion.trim().length > 500) {
            setErrorFormulario("La descripción no debe superar los 500 caracteres.");
            return;
        }

        setGuardando(true);

        try {
            await crearAgrupacion({
                nombre: nombre.trim(),
                genero_musical: generoNuevo.trim(),
                descripcion: descripcion.trim()
            });

            setNombre("");
            setGeneroNuevo("");
            setDescripcion("");
            setFormularioAbierto(false);
            setMensaje("¡Agrupación creada correctamente! Ya figuras como líder.");

            await cargarAgrupaciones();
        } catch (e) {
            setErrorFormulario(
                e instanceof Error
                    ? e.message
                    : "No se pudo crear la agrupación."
            );
        } finally {
            setGuardando(false);
        }
    }

    async function abrirDetalle(agrupacion: Agrupacion) {
        setDetalle(agrupacion);
        setIntegrantes([]);
        setErrorDetalle("");
        setCargandoDetalle(true);

        try {
            const [datos, miembros] = await Promise.all([
                obtenerDetalleAgrupacion(agrupacion.id_agrupacion),
                obtenerIntegrantes(agrupacion.id_agrupacion)
            ]);

            setDetalle(datos);
            setIntegrantes(miembros);
        } catch (e) {
            setErrorDetalle(
                e instanceof Error
                    ? e.message
                    : "No se pudo cargar el detalle de la agrupación."
            );
        } finally {
            setCargandoDetalle(false);
        }
    }

    function abrirEdicion(agrupacion: Agrupacion) {
        setAgrupacionEditando(agrupacion);
        setNombreEditar(agrupacion.nombre);
        setGeneroEditar(agrupacion.genero_musical);
        setDescripcionEditar(agrupacion.descripcion || "");
        setErrorEdicion("");
        setMensaje("");
    }

    async function guardarEdicion(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErrorEdicion("");

        if (!agrupacionEditando) return;

        if (!nombreEditar.trim() || !generoEditar.trim()) {
            setErrorEdicion("El nombre y el género musical son obligatorios.");
            return;
        }

        if (nombreEditar.trim().length > 80) {
            setErrorEdicion("El nombre no debe superar los 80 caracteres.");
            return;
        }

        if (generoEditar.trim().length > 60) {
            setErrorEdicion("El género no debe superar los 60 caracteres.");
            return;
        }

        if (descripcionEditar.trim().length > 500) {
            setErrorEdicion("La descripción no debe superar los 500 caracteres.");
            return;
        }

        setGuardandoEdicion(true);

        try {
            await actualizarAgrupacion(agrupacionEditando.id_agrupacion, {
                nombre: nombreEditar.trim(),
                genero_musical: generoEditar.trim(),
                descripcion: descripcionEditar.trim()
            });

            setAgrupacionEditando(null);
            setMensaje("La agrupación se actualizó correctamente.");
            await cargarAgrupaciones();
        } catch (e) {
            setErrorEdicion(
                e instanceof Error
                    ? e.message
                    : "No se pudo actualizar la agrupación."
            );
        } finally {
            setGuardandoEdicion(false);
        }
    }

    async function borrarAgrupacion(agrupacion: Agrupacion) {
        const confirmar = window.confirm(
            `¿Estás segura de que deseas eliminar la agrupación "${agrupacion.nombre}"?`
        );

        if (!confirmar) return;

        setEliminando(agrupacion.id_agrupacion);
        setMensaje("");

        try {
            await eliminarAgrupacion(agrupacion.id_agrupacion);

            if (detalle?.id_agrupacion === agrupacion.id_agrupacion) {
                setDetalle(null);
            }

            setMensaje("La agrupación se eliminó correctamente.");
            await cargarAgrupaciones();
        } catch (e) {
            setMensaje(
                e instanceof Error
                    ? `No se pudo eliminar la agrupación: ${e.message}`
                    : "No se pudo eliminar la agrupación."
            );
        } finally {
            setEliminando(null);
        }
    }

    return (
        <Layout
            sobretitulo="Escenario StageUp"
            titulo="Agrupaciones"
            descripcion="Descubre agrupaciones musicales y encuentra la música que buscas para tu evento."
        >
            {esMusico && (
    <div className="form-botones">
        <button
            type="button"
            className="su-btn su-btn-principal"
            onClick={() => {
                setFormularioAbierto(!formularioAbierto);
                setErrorFormulario("");
                setMensaje("");
            }}
        >
            {formularioAbierto ? "Cancelar" : "+ Crear agrupación"}
        </button>
    </div>
)}

            {mensaje && <p>{mensaje}</p>}

            {formularioAbierto && (
                <section className="su-card">
                    <div className="su-card-cuerpo">
                        <h2>Crear agrupación musical</h2>
                        <p>Completa los datos para registrar tu agrupación.</p>

                        <form className="form-agrupacion" onSubmit={guardarAgrupacion}>
                            <label htmlFor="nombre-agrupacion">
                                Nombre de la agrupación
                            </label>
                            <input
                                id="nombre-agrupacion"
                                type="text"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                maxLength={80}
                                required
                                placeholder="Ej. Los Sonidos"
                            />

                            <label htmlFor="genero-agrupacion">
                                Género musical
                            </label>
                            <input
                                id="genero-agrupacion"
                                type="text"
                                value={generoNuevo}
                                onChange={(e) => setGeneroNuevo(e.target.value)}
                                maxLength={60}
                                required
                                placeholder="Ej. Rock, Folklore, Jazz"
                            />

                            <label htmlFor="descripcion-agrupacion">
                                Descripción
                            </label>
                            <textarea
                                id="descripcion-agrupacion"
                                value={descripcion}
                                onChange={(e) => setDescripcion(e.target.value)}
                                maxLength={500}
                                rows={4}
                                placeholder="Cuéntanos sobre tu agrupación..."
                            />

                            {errorFormulario && (
                                <p className="texto-error">{errorFormulario}</p>
                            )}

                            <div className="form-botones">
                                <button
                                    type="submit"
                                    className="su-btn su-btn-principal"
                                    disabled={guardando}
                                >
                                    {guardando ? "Guardando..." : "Guardar agrupación"}
                                </button>

                                <button
                                    type="button"
                                    className="btn-claro"
                                    onClick={() => setFormularioAbierto(false)}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </section>
            )}

            <section className="su-filtros">
                <input
                    type="search"
                    placeholder="Buscar agrupación o género"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    maxLength={80}
                    aria-label="Buscar agrupaciones"
                />

                <select
                    value={genero}
                    onChange={(e) => setGenero(e.target.value)}
                    aria-label="Filtrar por género"
                >
                    <option value="">Todos los géneros</option>
                    {generos.map((g) => (
                        <option key={g} value={g}>
                            {g}
                        </option>
                    ))}
                </select>
            </section>

            {cargando ? (
                <p className="musicos-vacio">Cargando agrupaciones...</p>
            ) : error ? (
                <p className="texto-error">{error}</p>
            ) : visibles.length === 0 ? (
                <p className="musicos-vacio">
                    {agrupaciones.length === 0
                        ? "Todavía no hay agrupaciones registradas."
                        : "No hay agrupaciones que coincidan con tu búsqueda."}
                </p>
            ) : (
                <section className="su-grid-3">
                    {visibles.map((a, i) => (
                        <article key={a.id_agrupacion} className="su-card">
                            <Portada icono="🎸" semilla={i} />

                            <div className="su-card-cuerpo">
                                <span className="su-etiqueta su-etiqueta-suave">
                                    {a.genero_musical}
                                </span>

                                <h3>{a.nombre}</h3>

                                {idsAgrupacionesLider.has(a.id_agrupacion) && (
                                    <span className="su-etiqueta su-etiqueta-suave">
                                        Mi agrupación · Líder
                                    </span>
                                )}

                                <p>
                                    {a.descripcion || "Esta agrupación aún no tiene una descripción."}
                                </p>

                                <p className="su-dato">
                                    <i className="bi bi-people-fill" aria-hidden="true" />
                                    {a.total_integrantes} integrantes
                                </p>

                                <button
                                    type="button"
                                    className="su-btn su-btn-principal su-btn-bloque"
                                    onClick={() => abrirDetalle(a)}
                                >
                                    Ver agrupación
                                </button>

                                {puedeContratar && (
                                    <button
                                        type="button"
                                        className="su-btn su-btn-contorno su-btn-bloque"
                                        onClick={() => setContratar(a)}
                                    >
                                        Contratar
                                    </button>
                                )}

                                {idsAgrupacionesLider.has(a.id_agrupacion) && (
                                    <div className="form-botones">
                                        <button
                                            type="button"
                                            className="btn-claro"
                                            onClick={() => abrirEdicion(a)}
                                        >
                                            <i className="bi bi-pencil" aria-hidden="true" />{" "}
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            className="btn-claro"
                                            onClick={() => borrarAgrupacion(a)}
                                            disabled={eliminando === a.id_agrupacion}
                                        >
                                            <i className="bi bi-trash" aria-hidden="true" />{" "}
                                            {eliminando === a.id_agrupacion
                                                ? "Eliminando..."
                                                : "Eliminar"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </article>
                    ))}
                </section>
            )}

            {contratar && (
                <ContratarDesdePerfil
                    artista={{
                        tipo: "BANDA",
                        id: contratar.id_agrupacion,
                        nombre: contratar.nombre,
                        telefono: contratar.telefono_contacto
                    }}
                    onCerrar={() => setContratar(null)}
                    onHecho={(m) => {
                        setContratar(null);
                        setMensaje(m);
                    }}
                />
            )}

            {detalle && (
                <Modal
                    titulo={`Agrupación ${detalle.nombre}`}
                    onCerrar={() => setDetalle(null)}
                >
                    <Portada
                        icono="🎸"
                        semilla={detalle.id_agrupacion}
                        className="su-portada-modal"
                    />

                    <h2>{detalle.nombre}</h2>

                    <div className="musico-insignias centrado">
                        <span className="insignia">
                            {detalle.genero_musical}
                        </span>

                        <span className="insignia insignia-suave">
                            {detalle.total_integrantes} integrantes
                        </span>
                    </div>

                    <p className="modal-texto">
                        {detalle.descripcion || "Sin descripción."}
                    </p>

                    <p>
                        <strong>Creada por:</strong>{" "}
                        {detalle.nombre_creador} {detalle.apellido_creador}
                    </p>

                    {puedeContratar && (
                        <p>
                            <strong>Contacto:</strong> {detalle.telefono_contacto || "El líder todavía no registró un teléfono"}{" "}
                            {detalle.telefono_contacto && (
                                <a
                                    className="su-btn su-btn-principal su-btn-sm"
                                    href={enlaceWhatsApp(detalle.telefono_contacto, `Hola, te escribo desde StageUp por la banda ${detalle.nombre}. Quisiera contratarlos para un evento.`)}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    WhatsApp
                                </a>
                            )}{" "}
                            <button
                                type="button"
                                className="su-btn su-btn-contorno su-btn-sm"
                                onClick={() => {
                                    setContratar(detalle);
                                    setDetalle(null);
                                }}
                            >
                                Contratar
                            </button>
                        </p>
                    )}

                    <h3>Integrantes</h3>

                    {cargandoDetalle ? (
                        <p className="musicos-vacio">Cargando integrantes...</p>
                    ) : errorDetalle ? (
                        <p className="texto-error">{errorDetalle}</p>
                    ) : integrantes.length === 0 ? (
                        <p className="musicos-vacio">
                            No hay integrantes registrados.
                        </p>
                    ) : (
                        <ul>
                            {integrantes.map((i) => (
                                <li key={i.id_integrante}>
                                    <strong>
                                        {i.nombre} {i.apellido}
                                    </strong>
                                    {" — "}
                                    {i.instrumento}
                                    {i.es_lider && " · Líder"}
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="form-botones">
                        <button
                            type="button"
                            className="btn-claro"
                            onClick={() => setDetalle(null)}
                        >
                            Cerrar
                        </button>
                    </div>
                </Modal>
            )}

            {agrupacionEditando && (
                <Modal
                    titulo={`Editar ${agrupacionEditando.nombre}`}
                    onCerrar={() => {
                        if (!guardandoEdicion) {
                            setAgrupacionEditando(null);
                        }
                    }}
                >
                    <form className="form-agrupacion" onSubmit={guardarEdicion}>
                        <label htmlFor="nombre-editar">
                            Nombre de la agrupación
                        </label>
                        <input
                            id="nombre-editar"
                            type="text"
                            value={nombreEditar}
                            onChange={(e) => setNombreEditar(e.target.value)}
                            maxLength={80}
                            required
                        />

                        <label htmlFor="genero-editar">
                            Género musical
                        </label>
                        <input
                            id="genero-editar"
                            type="text"
                            value={generoEditar}
                            onChange={(e) => setGeneroEditar(e.target.value)}
                            maxLength={60}
                            required
                        />

                        <label htmlFor="descripcion-editar">
                            Descripción
                        </label>
                        <textarea
                            id="descripcion-editar"
                            value={descripcionEditar}
                            onChange={(e) => setDescripcionEditar(e.target.value)}
                            maxLength={500}
                            rows={4}
                        />

                        {errorEdicion && (
                            <p className="texto-error">{errorEdicion}</p>
                        )}

                        <div className="form-botones">
                            <button
                                type="submit"
                                className="su-btn su-btn-principal"
                                disabled={guardandoEdicion}
                            >
                                {guardandoEdicion ? "Guardando..." : "Guardar cambios"}
                            </button>

                            <button
                                type="button"
                                className="btn-claro"
                                onClick={() => setAgrupacionEditando(null)}
                                disabled={guardandoEdicion}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </Layout>
    );
}

export default Agrupaciones;
