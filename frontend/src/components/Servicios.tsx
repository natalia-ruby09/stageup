import type { CSSProperties, MouseEvent } from "react";
import { Link } from "react-router-dom";
import Portada from "./Portada";
import Contador from "./Contador";
import { AGRUPACIONES, ESPACIOS, SALAS } from "../data/ejemplos";

const SERVICIOS = [
    {
        a: "/musicos",
        titulo: "Encuentra músicos",
        texto: "Busca músicos según instrumento, género, experiencia y disponibilidad.",
        icono: "🎸",
        clase: "su-bento-a",
        dato: null as null | { n: number; txt: string }
    },
    {
        a: "/agrupaciones",
        titulo: "Forma tu agrupación",
        texto: "Conecta con otros músicos, envía invitaciones y crea tu propia agrupación.",
        icono: "🥁",
        clase: "su-bento-b",
        dato: { n: AGRUPACIONES.length, txt: "agrupaciones" }
    },
    {
        a: "/salas",
        titulo: "Reserva una sala",
        texto: "Encuentra espacios equipados para ensayar y reserva el horario que necesites.",
        icono: "🎛️",
        clase: "su-bento-c",
        dato: { n: SALAS.length, txt: "salas de ensayo" }
    },
    {
        a: "/eventos",
        titulo: "Llega al escenario",
        texto: "Las agrupaciones pueden ser contratadas para participar en eventos.",
        icono: "🎤",
        clase: "su-bento-d",
        dato: { n: ESPACIOS.length, txt: "espacios para eventos" }
    }
];

// La luz sigue al cursor dentro de cada tarjeta
function seguirCursor(e: MouseEvent<HTMLElement>) {
    const caja = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - caja.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - caja.top}px`);
}

function Servicios() {
    return (
        <section className="su-seccion">
            <div className="su-wrap">
                <header className="su-seccion-cab">
                    <h2>Todo lo que necesitas para tu música</h2>
                    <p>Cuatro herramientas en un solo lugar, desde el primer ensayo hasta el concierto.</p>
                </header>

                <div className="su-bento">
                    {SERVICIOS.map((s, i) => (
                        <Link
                            key={s.a}
                            to={s.a}
                            className={`su-bento-card ${s.clase}`}
                            onMouseMove={seguirCursor}
                            style={{ "--mx": "50%", "--my": "0%" } as CSSProperties}
                        >
                            <Portada icono={s.icono} semilla={i} />
                            <span className="su-bento-foco" aria-hidden="true" />
                            <div className="su-bento-contenido">
                                {s.dato && (
                                    <span className="su-etiqueta">
                                        <Contador valor={s.dato.n} /> {s.dato.txt}
                                    </span>
                                )}
                                <h3>{s.titulo}</h3>
                                <p>{s.texto}</p>
                            </div>
                            <span className="su-bento-flecha" aria-hidden="true">
                                <i className="bi bi-arrow-up-right" />
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Servicios;
