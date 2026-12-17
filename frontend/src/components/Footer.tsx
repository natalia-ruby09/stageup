import { Link } from "react-router-dom";
import { obtenerToken } from "../utils/sesion";
import Marca from "./Marca";

function Footer() {
    const sesionIniciada = !!obtenerToken();

    return (
        <footer className="su-footer">
            <div className="su-wrap">
                <div className="su-footer-grid">
                    <div className="su-footer-marca">
                        <Link to="/" className="su-logo">
                            <Marca />
                            StageUp
                        </Link>
                        <p>
                            Conecta. Ensaya. Crea.
                            <br />
                            Haz que tu música suba al escenario.
                        </p>
                    </div>

                    <nav className="su-footer-col" aria-label="Plataforma">
                        <h3>Plataforma</h3>
                        <Link to="/">Inicio</Link>
                        <Link to="/musicos">Músicos</Link>
                        <Link to="/agrupaciones">Agrupaciones</Link>
                        <Link to="/salas">Salas</Link>
                        <Link to="/eventos">Eventos</Link>
                    </nav>

                    {!sesionIniciada && (
                        <nav className="su-footer-col" aria-label="Tu cuenta">
                            <h3>Tu cuenta</h3>
                            <Link to="/login">Iniciar sesión</Link>
                            <Link to="/registro">Registrarse</Link>
                            <Link to="/olvide-contrasena">Recuperar contraseña</Link>
                        </nav>
                    )}
                </div>

                <p className="su-footer-gigante" aria-hidden="true">
                    StageUp
                </p>

                <div className="su-footer-final">
                    <p>© 2026 StageUp. Todos los derechos reservados.</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
