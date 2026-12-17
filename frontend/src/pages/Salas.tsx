import { useCallback, useEffect, useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import Portada from "../components/Portada";
import BotonPdf from "../components/BotonPdf";
import {
    obtenerSalas,
    obtenerDisponibilidad,
    crearSala,
    actualizarSala,
    eliminarSala,
    obtenerEquipamiento,
    crearEquipo,
    eliminarEquipo,
    crearReservaSala,
    obtenerMisReservasSala,
    obtenerTodasLasReservasSala,
    cancelarReservaSala,
    type Sala,
    type Equipo,
    type ReservaSala,
    type DisponibilidadSala
} from "../utils/salas";
import { obtenerToken, obtenerUsuario } from "../utils/sesion";
import { bs } from "../utils/dinero";

function fechaActual(): string {
    const f = new Date();
    return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
}

function minutos(hora: string): number {
    return Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
}

interface FormSala {
    nombre: string;
    descripcion: string;
    precio_hora: string;
    capacidad: string;
    equipamiento: number[];
}

const salaVacia: FormSala = { nombre: "", descripcion: "", precio_hora: "50", capacidad: "5", equipamiento: [] };

function Salas() {
    const usuario = obtenerUsuario();
    const autenticado = Boolean(obtenerToken());
    const esAdmin = usuario?.rol === "ADMINISTRADOR";

    const [salas, setSalas] = useState<Sala[]>([]);
    const [equipos, setEquipos] = useState<Equipo[]>([]);
    const [reservas, setReservas] = useState<ReservaSala[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [aviso, setAviso] = useState("");

    // Reserva
    const [detalle, setDetalle] = useState<Sala | null>(null);
    const [fecha, setFecha] = useState(fechaActual());
    const [horaInicio, setHoraInicio] = useState("18:00");
    const [horaFin, setHoraFin] = useState("20:00");
    const [disponibilidad, setDisponibilidad] = useState<DisponibilidadSala | null>(null);
    const [errorReserva, setErrorReserva] = useState("");
    const [procesando, setProcesando] = useState(false);

    // Administración
    const [formAbierto, setFormAbierto] = useState(false);
    const [editando, setEditando] = useState<Sala | null>(null);
    const [form, setForm] = useState<FormSala>(salaVacia);
    const [errorForm, setErrorForm] = useState("");
    const [nuevoEquipo, setNuevoEquipo] = useState("");

    const cargar = useCallback(async () => {
        try {
            setCargando(true);
            setError("");
            setSalas(await obtenerSalas());
            if (autenticado) {
                setReservas(esAdmin ? await obtenerTodasLasReservasSala() : await obtenerMisReservasSala());
            }
            if (esAdmin) setEquipos(await obtenerEquipamiento());
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudieron cargar las salas.");
        } finally {
            setCargando(false);
        }
    }, [autenticado, esAdmin]);

    useEffect(() => {
        void cargar();
    }, [cargar]);

    // Horarios ocupados de la sala elegida
    useEffect(() => {
        if (!detalle || !fecha) return;
        let cancelado = false;
        obtenerDisponibilidad(detalle.id_sala, fecha)
            .then((d) => !cancelado && setDisponibilidad(d))
            .catch(() => !cancelado && setDisponibilidad(null));
        return () => {
            cancelado = true;
        };
    }, [detalle, fecha]);

    const horas = Math.max(0, (minutos(horaFin) - minutos(horaInicio)) / 60);

    async function reservar() {
        if (!detalle) return;
        setErrorReserva("");
        if (horas <= 0) return setErrorReserva("La hora de fin debe ser posterior a la de inicio.");
        if (fecha < fechaActual()) return setErrorReserva("No puedes reservar en una fecha pasada.");
        try {
            setProcesando(true);
            await crearReservaSala({ id_sala: detalle.id_sala, fecha, hora_inicio: horaInicio, hora_fin: horaFin });
            setAviso("¡Reserva confirmada! Puedes descargar tu comprobante abajo.");
            setDetalle(null);
            await cargar();
        } catch (e) {
            setErrorReserva(e instanceof Error ? e.message : "No se pudo reservar.");
        } finally {
            setProcesando(false);
        }
    }

    async function cancelar(id: number) {
        if (!window.confirm("¿Cancelar esta reserva?")) return;
        try {
            await cancelarReservaSala(id);
            setAviso("Reserva cancelada.");
            await cargar();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo cancelar.");
        }
    }

    function abrirFormulario(sala: Sala | null) {
        setEditando(sala);
        setErrorForm("");
        setForm(
            sala
                ? {
                      nombre: sala.nombre,
                      descripcion: sala.descripcion ?? "",
                      precio_hora: String(sala.precio_hora),
                      capacidad: String(sala.capacidad),
                      equipamiento: sala.equipamiento.map((e) => e.id_equipamiento)
                  }
                : salaVacia
        );
        setFormAbierto(true);
    }

    async function guardarSala() {
        setErrorForm("");
        const precio = Number(form.precio_hora);
        const capacidad = Number(form.capacidad);
        if (!form.nombre.trim()) return setErrorForm("El nombre es obligatorio.");
        if (!(precio > 0)) return setErrorForm("El precio por hora debe ser mayor a 0.");
        if (!Number.isInteger(capacidad) || capacidad < 1) return setErrorForm("La capacidad debe ser un entero de al menos 1.");
        const datos = {
            nombre: form.nombre.trim(),
            descripcion: form.descripcion.trim() || undefined,
            precio_hora: precio,
            capacidad,
            equipamiento: form.equipamiento.map((id) => ({ id_equipamiento: id, cantidad: 1 }))
        };
        try {
            if (editando) await actualizarSala(editando.id_sala, datos);
            else await crearSala(datos);
            setFormAbierto(false);
            setAviso(editando ? "Sala actualizada." : "Sala registrada.");
            await cargar();
        } catch (e) {
            setErrorForm(e instanceof Error ? e.message : "No se pudo guardar.");
        }
    }

    async function darDeBaja(sala: Sala) {
        if (!window.confirm(`¿Dar de baja la sala "${sala.nombre}"? No se borra: queda inactiva.`)) return;
        try {
            await eliminarSala(sala.id_sala);
            setAviso("Sala dada de baja.");
            await cargar();
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo dar de baja.");
        }
    }

    async function agregarEquipo() {
        if (!nuevoEquipo.trim()) return;
        try {
            await crearEquipo({ nombre: nuevoEquipo.trim() });
            setNuevoEquipo("");
            setEquipos(await obtenerEquipamiento());
        } catch (e) {
            setErrorForm(e instanceof Error ? e.message : "No se pudo crear el equipo.");
        }
    }

    async function quitarEquipo(id: number) {
        try {
            await eliminarEquipo(id);
            setEquipos(await obtenerEquipamiento());
            setForm((f) => ({ ...f, equipamiento: f.equipamiento.filter((x) => x !== id) }));
        } catch (e) {
            setErrorForm(e instanceof Error ? e.message : "No se pudo quitar el equipo.");
        }
    }

    return (
        <Layout
            sobretitulo="SALAS PARA PRACTICAR"
            titulo="Salas de ensayo"
            descripcion={
                esAdmin
                    ? "Registra y administra las salas, su equipamiento y las reservas."
                    : "Elige una sala, revisa los horarios libres y reserva."
            }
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

            {esAdmin && (
                <div className="su-acciones-fila">
                    <button type="button" className="su-btn su-btn-principal" onClick={() => abrirFormulario(null)}>
                        <i className="bi bi-plus-lg" aria-hidden="true" /> Registrar sala
                    </button>
                </div>
            )}

            {cargando ? (
                <p>Cargando salas...</p>
            ) : salas.length === 0 ? (
                <p>Todavía no hay salas registradas.</p>
            ) : (
                <section className="su-grid-3">
                    {salas.map((s, i) => (
                        <article key={s.id_sala} className="su-card">
                            <Portada icono="🎸" semilla={i} />
                            <div className="su-card-cuerpo">
                                <h3>{s.nombre}</h3>
                                <p>{s.descripcion || "Sala de ensayo"}</p>
                                <p>
                                    <strong>{bs(Number(s.precio_hora))}</strong> por hora · hasta {s.capacidad} personas
                                </p>
                                {s.equipamiento.length > 0 && (
                                    <p>
                                        <small>{s.equipamiento.map((e) => e.nombre).join(" · ")}</small>
                                    </p>
                                )}
                                {esAdmin ? (
                                    <div className="form-botones">
                                        <button type="button" className="su-btn su-btn-contorno su-btn-sm" onClick={() => abrirFormulario(s)}>
                                            Editar
                                        </button>
                                        <button type="button" className="su-btn su-btn-contorno su-btn-sm" onClick={() => darDeBaja(s)}>
                                            Dar de baja
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        className="su-btn su-btn-principal su-btn-bloque"
                                        onClick={() => {
                                            setErrorReserva("");
                                            setDetalle(s);
                                        }}
                                    >
                                        Ver horarios y reservar
                                    </button>
                                )}
                            </div>
                        </article>
                    ))}
                </section>
            )}

            {autenticado && (
                <section className="su-seccion">
                    <div className="su-seccion-cab-fila">
                        <h2>{esAdmin ? "Todas las reservas" : "Mis reservas"}</h2>
                    </div>
                    {reservas.length === 0 ? (
                        <p>No hay reservas todavía.</p>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table className="su-tabla">
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Sala</th>
                                        {esAdmin && <th>Cliente</th>}
                                        <th>Fecha</th>
                                        <th>Horario</th>
                                        <th>Monto</th>
                                        <th>Estado</th>
                                        <th>Comprobante</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reservas.map((r) => (
                                        <tr key={r.id_reserva_sala}>
                                            <td>RS-{String(r.id_reserva_sala).padStart(5, "0")}</td>
                                            <td>{r.sala}</td>
                                            {esAdmin && <td>{r.usuario}</td>}
                                            <td>{String(r.fecha).slice(0, 10)}</td>
                                            <td>
                                                {r.hora_inicio} - {r.hora_fin}
                                            </td>
                                            <td>{bs(Number(r.monto_total))}</td>
                                            <td>{r.estado}</td>
                                            <td>
                                                <BotonPdf
                                                    ruta={`/comprobantes/sala/${r.id_reserva_sala}`}
                                                    archivo={`comprobante-sala-${r.id_reserva_sala}.pdf`}
                                                    texto="PDF"
                                                />{" "}
                                                {r.estado === "CONFIRMADA" && (
                                                    <button
                                                        type="button"
                                                        className="su-btn su-btn-contorno su-btn-sm"
                                                        onClick={() => cancelar(r.id_reserva_sala)}
                                                    >
                                                        Cancelar
                                                    </button>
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

            {detalle && (
                <Modal titulo={`Reservar ${detalle.nombre}`} onCerrar={() => setDetalle(null)}>
                    <h2>{detalle.nombre}</h2>
                    <p>
                        {bs(Number(detalle.precio_hora))} por hora · capacidad {detalle.capacidad}
                    </p>
                    {!autenticado ? (
                        <p>
                            Para reservar necesitas <a href="/login">iniciar sesión</a>.
                        </p>
                    ) : (
                        <>
                            <label htmlFor="fecha-sala">Fecha</label>
                            <input id="fecha-sala" type="date" min={fechaActual()} value={fecha} onChange={(e) => setFecha(e.target.value)} />
                            <label htmlFor="hora-inicio">Hora de inicio</label>
                            <input id="hora-inicio" type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} />
                            <label htmlFor="hora-fin">Hora de fin</label>
                            <input id="hora-fin" type="time" value={horaFin} onChange={(e) => setHoraFin(e.target.value)} />

                            <h4>Horarios ocupados ese día</h4>
                            {!disponibilidad ? (
                                <p>Consultando...</p>
                            ) : disponibilidad.ocupado.length === 0 ? (
                                <p>No hay reservas confirmadas para esta fecha.</p>
                            ) : (
                                <ul>
                                    {disponibilidad.ocupado.map((h, i) => (
                                        <li key={i}>
                                            {h.hora_inicio} - {h.hora_fin}
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <p>
                                Costo estimado: <strong>{bs(horas * Number(detalle.precio_hora))}</strong>
                            </p>
                            {errorReserva && <p role="alert" className="mensaje-error">{errorReserva}</p>}
                            <button
                                type="button"
                                className="su-btn su-btn-principal su-btn-bloque"
                                disabled={procesando}
                                onClick={reservar}
                            >
                                {procesando ? "Procesando..." : "Confirmar reserva"}
                            </button>
                        </>
                    )}
                    <div className="form-botones">
                        <button type="button" className="su-btn su-btn-vidrio" onClick={() => setDetalle(null)}>
                            Cerrar
                        </button>
                    </div>
                </Modal>
            )}

            {formAbierto && (
                <Modal titulo={editando ? "Editar sala" : "Registrar sala"} onCerrar={() => setFormAbierto(false)}>
                    <h2>{editando ? "Editar sala" : "Registrar sala"}</h2>
                    <label htmlFor="s-nombre">Nombre</label>
                    <input id="s-nombre" maxLength={80} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
                    <label htmlFor="s-desc">Descripción</label>
                    <textarea id="s-desc" maxLength={300} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
                    <label htmlFor="s-precio">Precio por hora (Bs)</label>
                    <input id="s-precio" type="number" min="0.01" step="0.01" value={form.precio_hora} onChange={(e) => setForm({ ...form, precio_hora: e.target.value })} />
                    <label htmlFor="s-cap">Capacidad</label>
                    <input id="s-cap" type="number" min="1" step="1" value={form.capacidad} onChange={(e) => setForm({ ...form, capacidad: e.target.value })} />

                    <h4>Equipamiento</h4>
                    {equipos.map((eq) => (
                        <div key={eq.id_equipamiento}>
                            <label>
                                <input
                                    type="checkbox"
                                    checked={form.equipamiento.includes(eq.id_equipamiento)}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            equipamiento: e.target.checked
                                                ? [...form.equipamiento, eq.id_equipamiento]
                                                : form.equipamiento.filter((x) => x !== eq.id_equipamiento)
                                        })
                                    }
                                />{" "}
                                {eq.nombre}
                            </label>{" "}
                            <button type="button" className="su-btn su-btn-contorno su-btn-sm" onClick={() => quitarEquipo(eq.id_equipamiento)}>
                                Quitar
                            </button>
                        </div>
                    ))}
                    <input placeholder="Nuevo equipo (ej. Batería)" maxLength={80} value={nuevoEquipo} onChange={(e) => setNuevoEquipo(e.target.value)} />
                    <button type="button" className="su-btn su-btn-contorno su-btn-sm" onClick={agregarEquipo}>
                        Agregar equipo
                    </button>

                    {errorForm && <p role="alert" className="mensaje-error">{errorForm}</p>}
                    <div className="form-botones">
                        <button type="button" className="su-btn su-btn-principal" onClick={guardarSala}>
                            Guardar
                        </button>
                        <button type="button" className="su-btn su-btn-vidrio" onClick={() => setFormAbierto(false)}>
                            Cancelar
                        </button>
                    </div>
                </Modal>
            )}
        </Layout>
    );
}

export default Salas;
