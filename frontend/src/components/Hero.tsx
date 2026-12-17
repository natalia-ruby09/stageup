import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import heroMusica from "../assets/images/hero-musica.jpg";
import { obtenerToken } from "../utils/sesion";
import { SALAS, EVENTOS } from "../data/ejemplos";
import { bs } from "../utils/dinero";
import Ecualizador from "./Ecualizador";

// El titular entra palabra por palabra: es el único movimiento de entrada de la página
const LINEAS = [["Tu", "música"], ["merece", "un"], ["escenario."]];

function Hero() {
    const sesionIniciada = !!obtenerToken();
    const sala = SALAS[0];
    const evento = EVENTOS[0];
    let indice = 0;

    return (
        <section className="su-hero">
            <div className="su-wrap su-hero-grid">
                <div className="su-hero-texto">
                    <p className="su-pildora">
                        <span className="su-vivo" aria-hidden="true" />
                        {SALAS.length} salas listas para ensayar
                    </p>

                    <h1 className="su-titular">
                        {LINEAS.map((linea, l) => (
                            <span key={l} className="su-linea">
                                {linea.map((palabra) => {
                                    const i = indice++;
                                    return (
                                        <span key={palabra} className="su-palabra">
                                            <span style={{ "--d": `${0.15 + i * 0.09}s` } as CSSProperties}>
                                                {palabra}
                                            </span>
                                        </span>
                                    );
                                })}
                            </span>
                        ))}
                    </h1>

                    <p className="su-hero-descripcion">
                        Conecta con músicos, forma tu agrupación, reserva salas para ensayar y lleva tu
                        música a nuevos escenarios.
                    </p>

                    <div className="su-hero-botones">
                        <Link to="/musicos" className="su-btn su-btn-principal">
                            Explorar músicos
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                        <Link to="/agrupaciones" className="su-btn su-btn-vidrio">
                            Descubrir agrupaciones
                        </Link>
                    </div>

                    {!sesionIniciada && (
                        <p className="su-hero-nota">
                            ¿Aún no tienes cuenta? <Link to="/registro">Regístrate</Link> y crea tu perfil
                            musical.
                        </p>
                    )}
                </div>

                <div className="su-escena">
                    <div className="su-vinilo" aria-hidden="true" />
                    <div className="su-arco">
                        <img src={heroMusica} alt="Músicos tocando en un escenario" />
                        <span className="su-arco-luz" aria-hidden="true" />
                    </div>

                    <Link to="/salas" className="su-ficha su-ficha-a">
                        <i className="bi bi-sliders" aria-hidden="true" />
                        <span>
                            <strong>{sala.nombre}</strong>
                            {bs(sala.precioHora)} por hora
                        </span>
                    </Link>
                    <Link to="/eventos" className="su-ficha su-ficha-b">
                        <i className="bi bi-calendar-event-fill" aria-hidden="true" />
                        <span>
                            <strong>{evento.nombre}</strong>
                            {evento.espacio}
                        </span>
                    </Link>
                </div>
            </div>

            <Ecualizador barras={72} className="su-hero-eq" />
        </section>
    );
}

export default Hero;
