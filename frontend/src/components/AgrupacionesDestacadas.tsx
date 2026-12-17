import { Link } from "react-router-dom";
import { AGRUPACIONES } from "../data/ejemplos";
import Portada from "./Portada";

function AgrupacionesDestacadas() {
    return (
        <section className="su-seccion">
            <div className="su-wrap">
                <header className="su-seccion-cab su-seccion-cab-fila">
                    <div>
                        <h2>Agrupaciones destacadas</h2>
                        <p>Descubre agrupaciones y encuentra la música que buscas.</p>
                    </div>
                    <Link to="/agrupaciones" className="su-btn su-btn-vidrio">
                        Ver todas
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                </header>

                <div className="su-grid-3">
                    {AGRUPACIONES.slice(0, 3).map((a, i) => (
                        <article key={a.id} className="su-card su-card-alta">
                            <Portada icono={a.icono} semilla={i + 2} />
                            <div className="su-card-cuerpo">
                                <span className="su-etiqueta su-etiqueta-suave">{a.genero}</span>
                                <h3>{a.nombre}</h3>
                                <p>{a.descripcion}</p>
                                <div className="su-card-pie">
                                    <span className="su-integrantes" aria-label={`${a.integrantes} integrantes`}>
                                        {Array.from({ length: Math.min(a.integrantes, 6) }, (_, k) => (
                                            <i key={k} className="bi bi-person-fill" aria-hidden="true" />
                                        ))}
                                    </span>
                                    <Link to="/agrupaciones" className="su-enlace">
                                        Ver agrupación
                                        <i className="bi bi-arrow-right" aria-hidden="true" />
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default AgrupacionesDestacadas;
