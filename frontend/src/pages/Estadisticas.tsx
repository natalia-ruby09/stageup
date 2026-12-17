import { useEffect, useMemo, useState } from "react";
import "../estilos/estadisticas.css";
import Layout from "../components/Layout";
import Contador from "../components/Contador";
import BotonPdf from "../components/BotonPdf";
import { Barras, Dona } from "../components/Graficas";
import { api } from "../utils/api";
import { obtenerUsuario } from "../utils/sesion";
import { etiquetaNivel } from "../utils/musicos";
import { bs } from "../utils/dinero";

interface Fila {
    etiqueta: string;
    total: number;
}

interface EstadisticasMusicos {
    total: number;
    porInstrumento: Fila[];
    porGenero: Fila[];
    porNivel: Fila[];
}

interface EstadisticasAccesos {
    porEvento: Fila[];
    porDia: { dia: string; evento: string; total: number }[];
}

interface Ingresos {
    alquiler_salas: { reservas: number; monto: number | string };
    alquiler_espacios: { reservas: number; monto: number | string };
    comisiones: { contrataciones: number; comision: number | string };
    total_ingresos: number;
    hay_demo: boolean;
    incluye_demo: boolean;
    por_mes: { mes: string; salas: number | string; espacios: number | string; comisiones: number | string }[];
}

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

// "2026-12" -> "Dic 2026"
function mesCorto(mes: string) {
    const [anio, m] = mes.split("-");
    return `${MESES[Number(m) - 1] ?? m} ${anio}`;
}

const ETIQUETA_EVENTO: Record<string, string> = {
    INGRESO: "Ingresos",
    SALIDA: "Salidas",
    INTENTO_FALLIDO: "Intentos fallidos",
    BLOQUEO: "Bloqueos"
};

// "2026-12-05" -> "05/12"
function diaCorto(dia: string) {
    const [, mes, d] = dia.split("-");
    return `${d}/${mes}`;
}

function Estadisticas() {
    const usuario = obtenerUsuario();
    const esAdmin = usuario?.rol === "ADMINISTRADOR";

    const [musicos, setMusicos] = useState<EstadisticasMusicos | null>(null);
    const [accesos, setAccesos] = useState<EstadisticasAccesos | null>(null);
    const [ingresos, setIngresos] = useState<Ingresos | null>(null);
    const [verDemo, setVerDemo] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelado = false;

        api<EstadisticasMusicos>("/musicos/estadisticas")
            .then((d) => !cancelado && setMusicos(d))
            .catch((e) => !cancelado && setError(e instanceof Error ? e.message : "No se pudieron cargar los datos."));

        if (esAdmin) {
            api<EstadisticasAccesos>("/auth/accesos/estadisticas")
                .then((d) => !cancelado && setAccesos(d))
                .catch(() => undefined);
            api<Ingresos>(`/estadisticas/ingresos?demo=${verDemo}`)
                .then((d) => !cancelado && setIngresos(d))
                .catch(() => undefined);
        }

        return () => {
            cancelado = true;
        };
    }, [esAdmin, verDemo]);

    // Ingresos al sistema por día (últimos 7 días)
    const ingresosPorDia = useMemo(
        () => (accesos ? accesos.porDia.filter((f) => f.evento === "INGRESO") : []),
        [accesos]
    );

    const pct = (valor: number, total: number) => `${valor} · ${Math.round((valor / (total || 1)) * 100)}%`;

    return (
        <Layout
            sobretitulo="Datos de la plataforma"
            titulo="Estadísticas"
            descripcion="Una mirada a la comunidad de músicos registrados en StageUp, con datos reales de la base de datos."
        >
            <div className="su-est-acciones">
                <BotonPdf ruta="/musicos/reporte/pdf" archivo="reporte-musicos.pdf" texto="Reporte de músicos (PDF)" />
                {esAdmin && (
                    <BotonPdf ruta="/auth/accesos/reporte/pdf" archivo="reporte-accesos.pdf" texto="Reporte de accesos (PDF)" />
                )}
            </div>


            {esAdmin && ingresos && (
                <>
                    <h2 className="su-est-titulo">Resumen de ingresos de StageUp</h2>
                    {ingresos.hay_demo && (
                        <p>
                            <label>
                                <input type="checkbox" checked={verDemo} onChange={(e) => setVerDemo(e.target.checked)} /> Incluir datos de
                                demostración <span className="su-demo-tag">DEMO</span>
                            </label>
                            <br />
                            <small>
                                {ingresos.incluye_demo
                                    ? "Estás viendo cifras que incluyen datos ficticios de demostración."
                                    : "Estás viendo solo los ingresos reales."}
                            </small>
                        </p>
                    )}
                    <section className="su-kpi-grid" aria-label="Ingresos">
                        <article className="su-kpi">
                            <small>Ingresos totales</small>
                            <strong>{bs(Number(ingresos.total_ingresos))}</strong>
                        </article>
                        <article className="su-kpi">
                            <small>Alquiler de salas ({ingresos.alquiler_salas.reservas})</small>
                            <strong>{bs(Number(ingresos.alquiler_salas.monto))}</strong>
                        </article>
                        <article className="su-kpi">
                            <small>Espacios para eventos ({ingresos.alquiler_espacios.reservas})</small>
                            <strong>{bs(Number(ingresos.alquiler_espacios.monto))}</strong>
                        </article>
                        <article className="su-kpi">
                            <small>Comisiones ({ingresos.comisiones.contrataciones})</small>
                            <strong>{bs(Number(ingresos.comisiones.comision))}</strong>
                        </article>
                    </section>
                    <section className="su-est-grid">
                        <article className="su-panel su-est-ancho">
                            <h2>Ingresos por mes</h2>
                            {ingresos.por_mes.length > 0 ? (
                                <Barras
                                    datos={ingresos.por_mes.map((f) => {
                                        const total = Number(f.salas) + Number(f.espacios) + Number(f.comisiones);
                                        return { etiqueta: mesCorto(f.mes), valor: total, texto: bs(total) };
                                    })}
                                />
                            ) : (
                                <p className="su-est-vacio">Todavía no hay reservas ni contrataciones que generen ingresos.</p>
                            )}
                        </article>
                    </section>
                </>
            )}

            {error && (
                <p role="alert" className="mensaje-error">
                    {error}
                </p>
            )}
            {!musicos && !error && <p className="su-est-vacio">Cargando estadísticas...</p>}

            {musicos && musicos.total === 0 && (
                <p className="su-est-vacio">
                    Todavía no hay músicos registrados. Cuando se creen perfiles, aquí aparecerán las gráficas.
                </p>
            )}

            {musicos && musicos.total > 0 && (
                <>
                    <section className="su-kpi-grid" aria-label="Resumen">
                        <article className="su-kpi">
                            <small>Músicos activos</small>
                            <strong>
                                <Contador valor={musicos.total} />
                            </strong>
                        </article>
                        <article className="su-kpi">
                            <small>Instrumento más común</small>
                            <strong>{musicos.porInstrumento[0]?.etiqueta ?? "—"}</strong>
                        </article>
                        <article className="su-kpi">
                            <small>Género más común</small>
                            <strong>{musicos.porGenero[0]?.etiqueta ?? "—"}</strong>
                        </article>
                        <article className="su-kpi">
                            <small>Nivel más frecuente</small>
                            <strong>{musicos.porNivel[0] ? etiquetaNivel(musicos.porNivel[0].etiqueta) : "—"}</strong>
                        </article>
                    </section>

                    <section className="su-est-grid">
                        <article className="su-panel">
                            <h2>Músicos por instrumento</h2>
                            <Barras
                                datos={musicos.porInstrumento.map((f) => ({
                                    etiqueta: f.etiqueta,
                                    valor: f.total,
                                    texto: pct(f.total, musicos.total)
                                }))}
                            />
                        </article>

                        <article className="su-panel">
                            <h2>Géneros musicales</h2>
                            <Dona
                                descripcion="Músicos por género musical"
                                centro={
                                    <>
                                        <strong>{musicos.total}</strong>
                                        <span>músicos</span>
                                    </>
                                }
                                partes={musicos.porGenero.map((f) => ({
                                    etiqueta: f.etiqueta,
                                    valor: f.total,
                                    texto: pct(f.total, musicos.total)
                                }))}
                            />
                        </article>

                        <article className="su-panel su-est-ancho">
                            <h2>Nivel de experiencia</h2>
                            <Barras
                                datos={musicos.porNivel.map((f) => ({
                                    etiqueta: etiquetaNivel(f.etiqueta),
                                    valor: f.total,
                                    texto: pct(f.total, musicos.total)
                                }))}
                            />
                        </article>
                    </section>
                </>
            )}

            {esAdmin && accesos && accesos.porEvento.length > 0 && (
                <>
                    <h2 className="su-est-titulo">Actividad del sistema (solo administrador)</h2>
                    <section className="su-est-grid">
                        <article className="su-panel">
                            <h2>Accesos por tipo de evento</h2>
                            <Dona
                                descripcion="Accesos al sistema por tipo de evento"
                                centro={
                                    <>
                                        <strong>{accesos.porEvento.reduce((s, f) => s + f.total, 0)}</strong>
                                        <span>registros</span>
                                    </>
                                }
                                partes={accesos.porEvento.map((f) => ({
                                    etiqueta: ETIQUETA_EVENTO[f.etiqueta] ?? f.etiqueta,
                                    valor: f.total,
                                    texto: String(f.total)
                                }))}
                            />
                        </article>

                        <article className="su-panel">
                            <h2>Ingresos por día (últimos 7 días)</h2>
                            {ingresosPorDia.length > 0 ? (
                                <Barras
                                    datos={ingresosPorDia.map((f) => ({
                                        etiqueta: diaCorto(f.dia),
                                        valor: f.total,
                                        texto: String(f.total)
                                    }))}
                                />
                            ) : (
                                <p className="su-est-vacio">No hay ingresos en los últimos 7 días.</p>
                            )}
                        </article>
                    </section>
                </>
            )}
        </Layout>
    );
}

export default Estadisticas;
