import { Link } from "react-router-dom";
import { obtenerToken } from "../utils/sesion";

function LlamadaFinal() {
    const sesionIniciada = !!obtenerToken();

    return (
        <section className="su-seccion">
            <div className="su-wrap">
                <div className="su-cta">
                    <span className="su-cta-haz su-cta-haz-1" aria-hidden="true" />
                    <span className="su-cta-haz su-cta-haz-2" aria-hidden="true" />
                    <h2>Tu próximo ensayo empieza hoy</h2>
                    <p>
                        {sesionIniciada
                            ? "Elige una sala, arma tu agrupación y llega al próximo evento."
                            : "Crea tu perfil, forma tu agrupación y reserva tu primera sala."}
                    </p>
                    <div className="su-hero-botones su-centro">
                        {sesionIniciada ? (
                            <Link to="/salas" className="su-btn su-btn-blanco">
                                Reservar una sala
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        ) : (
                            <Link to="/registro" className="su-btn su-btn-blanco">
                                Crear mi cuenta
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        )}
                        <Link to="/eventos" className="su-btn su-btn-contorno">
                            Ver próximos eventos
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default LlamadaFinal;
