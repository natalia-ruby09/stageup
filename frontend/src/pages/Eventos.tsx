import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import Portada from "../components/Portada";
import { Barras } from "../components/Graficas";
import BotonPdf from "../components/BotonPdf";
import ContratarArtista from "../components/ContratarArtista";
import SolicitarPresentacion from "../components/SolicitarPresentacion";
import PanelContrataciones from "../components/PanelContrataciones";
import MisSolicitudes from "../components/MisSolicitudes";
import { bs } from "../utils/dinero";
import { obtenerUsuario } from "../utils/sesion";
import {
    obtenerEspacios,
    obtenerEventos,
    obtenerMisEventos,
    crearEvento,
    actualizarEvento,
    eliminarEvento,
    reservarEspacioEvento,
    cancelarReservaEspacioEvento,
    crearEspacio,
    actualizarEspacio,
    eliminarEspacio,
    type EspacioEvento,
    type Evento,
    type DatosEvento,
    type DatosEspacio
} from "../utils/eventos";

function fechaActual(): string {
    const fecha = new Date();
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
}

function partesFecha(iso: string) {
    const [anio, mes, dia] = iso.slice(0, 10).split("-").map(Number);
    const fecha = new Date(anio, mes - 1, dia);

    return {
        dia: String(dia),
        mes: fecha.toLocaleDateString("es-BO", {
            month: "short"
        }).replace(".", "").toUpperCase(),
        largo: fecha.toLocaleDateString("es-BO", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        })
    };
}

const EVENTO_VACIO: DatosEvento = {
    nombre: "",
    descripcion: "",
    fecha_evento: fechaActual(),
    hora_inicio: "18:00",
    hora_fin: "22:00"
};

const ESPACIO_VACIO: DatosEspacio = {
    nombre: "",
    descripcion: "",
    capacidad: 100,
    ubicacion: "",
    precio_evento: 0,
    caracteristicas: []
};

function Eventos() {
    const usuario = obtenerUsuario();
    const rol = usuario?.rol || "";

    // El cliente organiza sus eventos y contrata artistas; el administrador gestiona todos
    const esOrganizador = rol === "CLIENTE" || rol === "ADMINISTRADOR";
    const esAdmin = rol === "ADMINISTRADOR";
    const esMusico = rol === "MUSICO";
    

    const [espacios, setEspacios] = useState<EspacioEvento[]>([]);
    const [eventos, setEventos] = useState<Evento[]>([]);
    const [misEventos, setMisEventos] = useState<Evento[]>([]);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [procesando, setProcesando] = useState(false);

    const [modalEvento, setModalEvento] = useState(false);
    const [eventoEditando, setEventoEditando] = useState<Evento | null>(null);
    const [datosEvento, setDatosEvento] = useState<DatosEvento>(EVENTO_VACIO);

    const [modalEspacio, setModalEspacio] = useState(false);
    const [espacioEditando, setEspacioEditando] = useState<EspacioEvento | null>(null);
    const [datosEspacio, setDatosEspacio] = useState<DatosEspacio>(ESPACIO_VACIO);
    const [caracteristicasTexto, setCaracteristicasTexto] = useState("");

    const [eventoContratar, setEventoContratar] = useState<Evento | null>(null);
    const [eventoSolicitud, setEventoSolicitud] = useState<Evento | null>(null);
    const [refresco, setRefresco] = useState(0);

    const [eventoReserva, setEventoReserva] = useState<Evento | null>(null);
    const [espacioSeleccionado, setEspacioSeleccionado] = useState("");

    async function cargarDatos(silencioso = false) {
        try {
            if (!silencioso) setCargando(true);
            setError("");

            const [datosEspacios, datosEventos, datosMios] = await Promise.all([
                obtenerEspacios(),
                obtenerEventos(),
                esOrganizador ? obtenerMisEventos() : Promise.resolve([] as Evento[])
            ]);

            setEspacios(datosEspacios);
            setEventos(datosEventos);
            setMisEventos(datosMios);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo cargar la información de eventos."
            );
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarDatos();
    }, []);

    function abrirCrearEvento() {
        setEventoEditando(null);
        setDatosEvento({ ...EVENTO_VACIO, fecha_evento: fechaActual() });
        setError("");
        setMensaje("");
        setModalEvento(true);
    }

    function abrirEditarEvento(evento: Evento) {
        setEventoEditando(evento);
        setDatosEvento({
            nombre: evento.nombre,
            descripcion: evento.descripcion || "",
            fecha_evento: evento.fecha_evento.slice(0, 10),
            hora_inicio: evento.hora_inicio.slice(0, 5),
            hora_fin: evento.hora_fin.slice(0, 5)
        });
        setError("");
        setMensaje("");
        setModalEvento(true);
    }

    async function guardarEvento(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setMensaje("");

        if (!datosEvento.nombre.trim()) {
            setError("El nombre del evento es obligatorio.");
            return;
        }

        if (datosEvento.hora_inicio >= datosEvento.hora_fin) {
            setError("La hora de fin debe ser posterior a la hora de inicio.");
            return;
        }

        try {
            setProcesando(true);

            if (eventoEditando) {
                await actualizarEvento(eventoEditando.id_evento, datosEvento);
                setMensaje("El evento se actualizó correctamente.");
            } else {
                await crearEvento(datosEvento);
                setMensaje("El evento se creó correctamente.");
            }

            setModalEvento(false);
            await cargarDatos();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo guardar el evento."
            );
        } finally {
            setProcesando(false);
        }
    }

    async function cancelarEvento(evento: Evento) {
        const confirmar = window.confirm(
            `¿Deseas cancelar el evento "${evento.nombre}"? Esta acción también cancelará sus reservas y contrataciones pendientes o aceptadas.`
        );

        if (!confirmar) return;

        try {
            setError("");
            setMensaje("");
            setProcesando(true);

            await eliminarEvento(evento.id_evento);

            setMensaje("El evento se canceló correctamente.");
            await cargarDatos();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo cancelar el evento."
            );
        } finally {
            setProcesando(false);
        }
    }

    function abrirReserva(evento: Evento) {
        setEventoReserva(evento);
        setEspacioSeleccionado("");
        setError("");
        setMensaje("");
    }

    async function reservarEspacio() {
        if (!eventoReserva || !espacioSeleccionado) {
            setError("Selecciona un espacio para continuar.");
            return;
        }

        try {
            setError("");
            setMensaje("");
            setProcesando(true);

            await reservarEspacioEvento(
                eventoReserva.id_evento,
                Number(espacioSeleccionado)
            );

            setMensaje("El espacio se reservó correctamente.");
            setEventoReserva(null);
            await cargarDatos();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo reservar el espacio."
            );
        } finally {
            setProcesando(false);
        }
    }

    async function cancelarReserva(evento: Evento) {
        const confirmar = window.confirm(
            `¿Deseas cancelar la reserva del espacio para "${evento.nombre}"?`
        );

        if (!confirmar) return;

        try {
            setError("");
            setMensaje("");
            setProcesando(true);

            await cancelarReservaEspacioEvento(evento.id_evento);

            setMensaje("La reserva del espacio se canceló correctamente.");
            await cargarDatos();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo cancelar la reserva."
            );
        } finally {
            setProcesando(false);
        }
    }

    function abrirCrearEspacio() {
        setEspacioEditando(null);
        setDatosEspacio({ ...ESPACIO_VACIO });
        setCaracteristicasTexto("");
        setError("");
        setMensaje("");
        setModalEspacio(true);
    }

    function abrirEditarEspacio(espacio: EspacioEvento) {
        setEspacioEditando(espacio);
        setDatosEspacio({
            nombre: espacio.nombre,
            descripcion: espacio.descripcion || "",
            capacidad: espacio.capacidad,
            ubicacion: espacio.ubicacion,
            precio_evento: Number(espacio.precio_evento),
            caracteristicas: espacio.caracteristicas
        });
        setCaracteristicasTexto(espacio.caracteristicas.join(", "));
        setError("");
        setMensaje("");
        setModalEspacio(true);
    }

    async function guardarEspacio(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setMensaje("");

        if (
            !datosEspacio.nombre.trim() ||
            !datosEspacio.ubicacion.trim() ||
            datosEspacio.capacidad < 1 ||
            datosEspacio.precio_evento < 0
        ) {
            setError("Revisa los datos del espacio. Hay campos obligatorios o valores inválidos.");
            return;
        }

        const datos: DatosEspacio = {
            ...datosEspacio,
            nombre: datosEspacio.nombre.trim(),
            descripcion: datosEspacio.descripcion?.trim(),
            ubicacion: datosEspacio.ubicacion.trim(),
            caracteristicas: caracteristicasTexto
                .split(",")
                .map((c) => c.trim())
                .filter(Boolean)
        };

        try {
            setProcesando(true);

            if (espacioEditando) {
                await actualizarEspacio(espacioEditando.id_espacio, datos);
                setMensaje("El espacio se actualizó correctamente.");
            } else {
                await crearEspacio(datos);
                setMensaje("El espacio se registró correctamente.");
            }

            setModalEspacio(false);
            await cargarDatos();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo guardar el espacio."
            );
        } finally {
            setProcesando(false);
        }
    }

    async function borrarEspacio(espacio: EspacioEvento) {
        const confirmar = window.confirm(
            `¿Deseas eliminar el espacio "${espacio.nombre}"?`
        );

        if (!confirmar) return;

        try {
            setError("");
            setMensaje("");
            setProcesando(true);

            await eliminarEspacio(espacio.id_espacio);

            setMensaje("El espacio se eliminó correctamente.");
            await cargarDatos();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo eliminar el espacio."
            );
        } finally {
            setProcesando(false);
        }
    }

    return (
        <Layout
            sobretitulo="Llega al escenario"
            titulo="Eventos y lugares"
            descripcion={
                esMusico
                    ? "Mira los próximos eventos y pide presentarte en ellos."
                    : esOrganizador
                      ? "Descubre los próximos conciertos, organiza tu propio evento y contrata bandas o solistas."
                      : "Descubre los próximos conciertos, quiénes se presentan y dónde serán."
            }
        >
            {mensaje && (
                <div className="su-aviso">
                    <p>{mensaje}</p>
                </div>
            )}

            {error && (
                <div className="su-aviso" role="alert">
                    <p>{error}</p>
                    <button
                        type="button"
                        className="su-btn su-btn-vidrio"
                        onClick={() => setError("")}
                    >
                        Cerrar aviso
                    </button>
                </div>
            )}

            {cargando && (
                <div className="su-panel">
                    <p>Cargando eventos y espacios...</p>
                </div>
            )}

            {!cargando && (
                <>
                    {esOrganizador && (
                        <section className="su-panel su-panel-ancho">
                            <h2>{esAdmin ? "Administrar eventos" : "Mis eventos"}</h2>
                            <p>Crea tu evento, reserva su espacio y contrata bandas y solistas.</p>

                            <button
                                type="button"
                                className="su-btn su-btn-principal"
                                onClick={abrirCrearEvento}
                            >
                                <i className="bi bi-plus-circle" aria-hidden="true" /> Crear evento
                            </button>

                            {misEventos.length === 0 ? (
                                <p className="su-aviso">
                                    Todavía no has registrado eventos.
                                </p>
                            ) : (
                                <div className="su-tabla-contenedor">
                                    <table className="su-tabla">
                                        <thead>
                                            <tr>
                                                <th>Evento</th>
                                                <th>Fecha</th>
                                                <th>Horario</th>
                                                <th>Espacio</th>
                                                <th>Artistas</th>
                                                <th>Estado</th>
                                                <th>Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {misEventos.map((ev) => (
                                                <tr key={ev.id_evento}>
                                                    <td>{ev.nombre}</td>
                                                    <td>{ev.fecha_evento.slice(0, 10)}</td>
                                                    <td>{ev.hora_inicio} - {ev.hora_fin}</td>
                                                    <td>{ev.espacio?.nombre || "Sin reservar"}</td>
                                                    <td>{ev.artistas.length === 0 ? "—" : ev.artistas.map((a) => a.nombre).join(", ")}</td>
                                                    <td>{ev.estado}</td>
                                                    <td>
                                                        {ev.espacio && (<BotonPdf ruta={`/comprobantes/espacio/${ev.id_evento}`} archivo={`comprobante-espacio-${ev.id_evento}.pdf`} texto="Comprobante" />)}{" "}
                                                        {ev.estado === "PROGRAMADO" && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    className="su-btn su-btn-vidrio"
                                                                    onClick={() => abrirEditarEvento(ev)}
                                                                >
                                                                    Editar
                                                                </button>{" "}
                                                                <button
                                                                    type="button"
                                                                    className="su-btn su-btn-vidrio"
                                                                    onClick={() => cancelarEvento(ev)}
                                                                    disabled={procesando}
                                                                >
                                                                    Cancelar
                                                                </button>{" "}
                                                                <button
                                                                    type="button"
                                                                    className="su-btn su-btn-principal"
                                                                    onClick={() => setEventoContratar(ev)}
                                                                >
                                                                    Contratar artista
                                                                </button>{" "}
                                                                {!ev.espacio ? (
                                                                    <button
                                                                        type="button"
                                                                        className="su-btn su-btn-principal"
                                                                        onClick={() => abrirReserva(ev)}
                                                                    >
                                                                        Reservar espacio
                                                                    </button>
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        className="su-btn su-btn-vidrio"
                                                                        onClick={() => cancelarReserva(ev)}
                                                                        disabled={procesando}
                                                                    >
                                                                        Cancelar reserva
                                                                    </button>
                                                                )}
                                                            </>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    )}

                    {esOrganizador && (
                        <PanelContrataciones refresco={refresco} onCambio={() => cargarDatos(true)} />
                    )}

                    <div className="su-row-encabezado">
                        <h2 className="su-sub">Espacios para eventos</h2>

                        {esAdmin && (
                            <button
                                type="button"
                                className="su-btn su-btn-principal"
                                onClick={abrirCrearEspacio}
                            >
                                <i className="bi bi-plus-circle" aria-hidden="true" /> Agregar espacio
                            </button>
                        )}
                    </div>

                    {espacios.length === 0 ? (
                        <p className="su-aviso">
                            Todavía no hay espacios disponibles.
                        </p>
                    ) : (
                        <section className="su-grid-3">
                            {espacios.map((e, i) => (
                                <article key={e.id_espacio} className="su-card">
                                    <Portada icono="🎭" semilla={i + 3} />

                                    <div className="su-card-cuerpo">
                                        <h3>{e.nombre}</h3>

                                        {e.descripcion && <p>{e.descripcion}</p>}

                                        <p className="su-precio">
                                            {bs(Number(e.precio_evento))}
                                            <small> por evento</small>
                                        </p>

                                        <p className="su-dato">
                                            <i className="bi bi-people-fill" aria-hidden="true" />
                                            Capacidad: {e.capacidad} personas
                                        </p>

                                        <p className="su-dato">
                                            <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                                            {e.ubicacion}
                                        </p>

                                        {e.caracteristicas.length > 0 && (
                                            <ul className="su-chips">
                                                {e.caracteristicas.map((c) => (
                                                    <li key={c}>{c}</li>
                                                ))}
                                            </ul>
                                        )}

                                        {esAdmin && (
                                            <div className="form-botones">
                                                <button
                                                    type="button"
                                                    className="su-btn su-btn-vidrio"
                                                    onClick={() => abrirEditarEspacio(e)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="su-btn su-btn-vidrio"
                                                    onClick={() => borrarEspacio(e)}
                                                    disabled={procesando}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </section>
                    )}

                    {espacios.length > 0 && (
                        <section className="su-panel su-panel-ancho">
                            <h2>Capacidad de cada espacio</h2>
                            <Barras
                                datos={espacios.map((e) => ({
                                    etiqueta: e.nombre,
                                    valor: e.capacidad,
                                    texto: `${e.capacidad} personas`
                                }))}
                            />
                        </section>
                    )}

                    {esMusico && <MisSolicitudes refresco={refresco} />}

                    <h2 className="su-sub">Próximos eventos</h2>

                    {eventos.length === 0 ? (
                        <p className="su-aviso">
                            Todavía no hay próximos eventos programados.
                        </p>
                    ) : (
                        <section className="su-eventos">
                            {eventos.map((ev) => {
                                const f = partesFecha(ev.fecha_evento);

                                return (
                                    <article key={ev.id_evento} className="su-ticket">
                                        <div className="su-ticket-fecha" aria-hidden="true">
                                            <strong>{f.dia}</strong>
                                            <span>{f.mes}</span>
                                        </div>

                                        <div className="su-ticket-info">
                                            <h3>{ev.nombre}</h3>

                                            {ev.descripcion && <p>{ev.descripcion}</p>}

                                            <p className="su-dato">
                                                <i className="bi bi-calendar3" aria-hidden="true" />
                                                {f.largo}
                                            </p>

                                            <p className="su-dato">
                                                <i className="bi bi-clock" aria-hidden="true" />
                                                {ev.hora_inicio} - {ev.hora_fin}
                                            </p>

                                            <p className="su-dato">
                                                <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                                                {ev.espacio
                                                    ? ev.espacio.nombre
                                                    : "Espacio pendiente de reserva"}
                                            </p>

                                            {ev.espacio && (
                                                <p className="su-dato">
                                                    <i className="bi bi-geo" aria-hidden="true" />
                                                    {ev.espacio.ubicacion}
                                                </p>
                                            )}

                                            <p className="su-dato">
                                                <i className="bi bi-person" aria-hidden="true" />
                                                Organiza: {ev.organizador}
                                            </p>

                                            {ev.artistas.length > 0 ? (
                                                <>
                                                    <p className="su-dato">
                                                        <i className="bi bi-music-note-beamed" aria-hidden="true" />
                                                        Se presentan:
                                                    </p>
                                                    <ul className="su-chips">
                                                        {ev.artistas.map((a) => (
                                                            <li key={`${a.tipo}-${a.id_agrupacion ?? a.id_musico}`}>
                                                                {a.tipo === "BANDA" ? "🎸" : "🎤"} {a.nombre}
                                                                <small> · {a.genero_musical}</small>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </>
                                            ) : (
                                                <p className="su-dato">
                                                    <i className="bi bi-music-note" aria-hidden="true" />
                                                    Artistas por confirmar
                                                </p>
                                            )}

                                            {esMusico && (
                                                <button
                                                    type="button"
                                                    className="su-btn su-btn-principal"
                                                    onClick={() => {
                                                        setMensaje("");
                                                        setEventoSolicitud(ev);
                                                    }}
                                                >
                                                    Quiero presentarme
                                                </button>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </section>
                    )}
                </>
            )}

            {eventoContratar && (
                <ContratarArtista
                    evento={eventoContratar}
                    onCerrar={() => setEventoContratar(null)}
                    onHecho={async (m) => {
                        setEventoContratar(null);
                        setMensaje(m);
                        setRefresco((n) => n + 1);
                        await cargarDatos(true);
                    }}
                />
            )}

            {eventoSolicitud && (
                <SolicitarPresentacion
                    evento={eventoSolicitud}
                    onCerrar={() => setEventoSolicitud(null)}
                    onHecho={(m) => {
                        setEventoSolicitud(null);
                        setMensaje(m);
                        setRefresco((n) => n + 1);
                    }}
                />
            )}

            {modalEvento && (
                <Modal
                    titulo={eventoEditando ? "Editar evento" : "Crear evento"}
                    onCerrar={() => setModalEvento(false)}
                >
                    <h2>{eventoEditando ? "Editar evento" : "Crear evento"}</h2>

                    <form onSubmit={guardarEvento}>
                        <label htmlFor="evento-nombre">Nombre del evento</label>
                        <input
                            id="evento-nombre"
                            type="text"
                            maxLength={100}
                            required
                            value={datosEvento.nombre}
                            onChange={(e) => setDatosEvento({
                                ...datosEvento,
                                nombre: e.target.value
                            })}
                        />

                        <label htmlFor="evento-descripcion">Descripción</label>
                        <textarea
                            id="evento-descripcion"
                            maxLength={500}
                            value={datosEvento.descripcion || ""}
                            onChange={(e) => setDatosEvento({
                                ...datosEvento,
                                descripcion: e.target.value
                            })}
                        />

                        <label htmlFor="evento-fecha">Fecha</label>
                        <input
                            id="evento-fecha"
                            type="date"
                            min={fechaActual()}
                            required
                            value={datosEvento.fecha_evento}
                            onChange={(e) => setDatosEvento({
                                ...datosEvento,
                                fecha_evento: e.target.value
                            })}
                        />

                        <label htmlFor="evento-inicio">Hora de inicio</label>
                        <input
                            id="evento-inicio"
                            type="time"
                            required
                            value={datosEvento.hora_inicio}
                            onChange={(e) => setDatosEvento({
                                ...datosEvento,
                                hora_inicio: e.target.value
                            })}
                        />

                        <label htmlFor="evento-fin">Hora de fin</label>
                        <input
                            id="evento-fin"
                            type="time"
                            required
                            value={datosEvento.hora_fin}
                            onChange={(e) => setDatosEvento({
                                ...datosEvento,
                                hora_fin: e.target.value
                            })}
                        />

                        <div className="form-botones">
                            <button
                                type="submit"
                                className="su-btn su-btn-principal"
                                disabled={procesando}
                            >
                                {procesando ? "Guardando..." : "Guardar evento"}
                            </button>
                            <button
                                type="button"
                                className="su-btn su-btn-vidrio"
                                onClick={() => setModalEvento(false)}
                            >
                                Cerrar
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {modalEspacio && (
                <Modal
                    titulo={espacioEditando ? "Editar espacio" : "Agregar espacio"}
                    onCerrar={() => setModalEspacio(false)}
                >
                    <h2>{espacioEditando ? "Editar espacio" : "Registrar espacio"}</h2>

                    <form onSubmit={guardarEspacio}>
                        <label htmlFor="espacio-nombre">Nombre</label>
                        <input
                            id="espacio-nombre"
                            type="text"
                            maxLength={80}
                            required
                            value={datosEspacio.nombre}
                            onChange={(e) => setDatosEspacio({
                                ...datosEspacio,
                                nombre: e.target.value
                            })}
                        />

                        <label htmlFor="espacio-descripcion">Descripción</label>
                        <textarea
                            id="espacio-descripcion"
                            maxLength={300}
                            value={datosEspacio.descripcion || ""}
                            onChange={(e) => setDatosEspacio({
                                ...datosEspacio,
                                descripcion: e.target.value
                            })}
                        />

                        <label htmlFor="espacio-capacidad">Capacidad</label>
                        <input
                            id="espacio-capacidad"
                            type="number"
                            min="1"
                            required
                            value={datosEspacio.capacidad}
                            onChange={(e) => setDatosEspacio({
                                ...datosEspacio,
                                capacidad: Number(e.target.value)
                            })}
                        />

                        <label htmlFor="espacio-ubicacion">Ubicación</label>
                        <input
                            id="espacio-ubicacion"
                            type="text"
                            maxLength={150}
                            required
                            value={datosEspacio.ubicacion}
                            onChange={(e) => setDatosEspacio({
                                ...datosEspacio,
                                ubicacion: e.target.value
                            })}
                        />

                        <label htmlFor="espacio-precio">Precio por evento (Bs.)</label>
                        <input
                            id="espacio-precio"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={datosEspacio.precio_evento}
                            onChange={(e) => setDatosEspacio({
                                ...datosEspacio,
                                precio_evento: Number(e.target.value)
                            })}
                        />

                        <label htmlFor="espacio-caracteristicas">
                            Características (separadas por comas)
                        </label>
                        <textarea
                            id="espacio-caracteristicas"
                            maxLength={600}
                            placeholder="Escenario, iluminación, sonido..."
                            value={caracteristicasTexto}
                            onChange={(e) => setCaracteristicasTexto(e.target.value)}
                        />

                        <div className="form-botones">
                            <button
                                type="submit"
                                className="su-btn su-btn-principal"
                                disabled={procesando}
                            >
                                {procesando ? "Guardando..." : "Guardar espacio"}
                            </button>
                            <button
                                type="button"
                                className="su-btn su-btn-vidrio"
                                onClick={() => setModalEspacio(false)}
                            >
                                Cerrar
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {eventoReserva && (
                <Modal
                    titulo="Reservar espacio"
                    onCerrar={() => setEventoReserva(null)}
                >
                    <h2>Reservar espacio</h2>
                    <p>
                        Evento: <strong>{eventoReserva.nombre}</strong>
                    </p>
                    <p>
                        Fecha: {eventoReserva.fecha_evento.slice(0, 10)}
                    </p>
                    <p>
                        Horario: {eventoReserva.hora_inicio} - {eventoReserva.hora_fin}
                    </p>

                    <label htmlFor="reserva-espacio">Selecciona un espacio</label>
                    <select
                        id="reserva-espacio"
                        value={espacioSeleccionado}
                        onChange={(e) => setEspacioSeleccionado(e.target.value)}
                    >
                        <option value="">Seleccionar...</option>
                        {espacios.map((e) => (
                            <option key={e.id_espacio} value={e.id_espacio}>
                                {e.nombre} - {bs(Number(e.precio_evento))}
                            </option>
                        ))}
                    </select>

                    {espacioSeleccionado && (
                        <p>
                            Precio del espacio:{" "}
                            <strong>
                                {bs(Number(
                                    espacios.find(
                                        (e) => e.id_espacio === Number(espacioSeleccionado)
                                    )?.precio_evento || 0
                                ))}
                            </strong>
                        </p>
                    )}

                    <div className="form-botones">
                        <button
                            type="button"
                            className="su-btn su-btn-principal"
                            onClick={reservarEspacio}
                            disabled={procesando || !espacioSeleccionado}
                        >
                            {procesando ? "Reservando..." : "Confirmar reserva"}
                        </button>
                        <button
                            type="button"
                            className="su-btn su-btn-vidrio"
                            onClick={() => setEventoReserva(null)}
                        >
                            Cerrar
                        </button>
                    </div>
                </Modal>
            )}
        </Layout>
    );
}

export default Eventos;
