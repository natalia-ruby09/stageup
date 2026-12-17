import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import { limpiarSesion, obtenerToken, obtenerUsuario } from "../utils/sesion";
import BotonTema from "./BotonTema";
import Marca from "./Marca";

const ENLACES = [
    { a: "/", texto: "Inicio" },
    { a: "/musicos", texto: "Buscar músicos" },
    { a: "/agrupaciones", texto: "Grupos musicales" },
    { a: "/salas", texto: "Salas para practicar" },
    { a: "/eventos", texto: "Eventos y lugares" }
];

function Navbar() {
    const navigate = useNavigate();
    const token = obtenerToken();
    const usuario = obtenerUsuario();
    const [abierto, setAbierto] = useState(false);
    const [desplazado, setDesplazado] = useState(false);

    // La barra se vuelve de vidrio cuando bajas por la página
    useEffect(() => {
        const alDesplazar = () => setDesplazado(window.scrollY > 12);
        alDesplazar();
        window.addEventListener("scroll", alDesplazar, { passive: true });
        return () => window.removeEventListener("scroll", alDesplazar);
    }, []);

    const cerrarMenu = () => setAbierto(false);

    async function cerrarSesion() {
        // Avisa al servidor para registrar la SALIDA en el log de accesos
        try {
            await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch {
            // Si el servidor no responde, igual se cierra la sesión local
        }
        limpiarSesion();
        cerrarMenu();
        navigate("/login");
    }

    const claseEnlace = ({ isActive }: { isActive: boolean }) => (isActive ? "activo" : "");

    return (
        <header className={`su-nav ${abierto ? "abierto" : ""} ${desplazado ? "su-nav-vidrio" : ""}`}>
            <div className="su-wrap su-nav-in">
                <Link to="/" className="su-logo" onClick={cerrarMenu}>
                    <Marca />
                    StageUp
                </Link>

                <button
                    type="button"
                    className="navbar-toggle"
                    aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={abierto}
                    onClick={() => setAbierto((v) => !v)}
                >
                    <span />
                    <span />
                    <span />
                </button>

                <div className="su-nav-panel">
                    <nav className="su-menu" aria-label="Principal">
                        {ENLACES.map((e) => (
                            <NavLink key={e.a} to={e.a} end={e.a === "/"} className={claseEnlace} onClick={cerrarMenu}>
                                {e.texto}
                            </NavLink>
                        ))}
                        {usuario?.rol === "MUSICO" && (
                            <NavLink to="/mi-espacio" className={claseEnlace} onClick={cerrarMenu}>
                                Mi espacio
                            </NavLink>
                        )}
                        {token && (
                            <NavLink to="/estadisticas" className={claseEnlace} onClick={cerrarMenu}>
                                Estadísticas
                            </NavLink>
                        )}
                        {usuario?.rol === "ADMINISTRADOR" && (
                            <NavLink to="/admin/accesos" className={claseEnlace} onClick={cerrarMenu}>
                                Accesos
                            </NavLink>
                        )}
                    </nav>

                    <div className="su-nav-acciones">
                        <BotonTema />
                        {token ? (
                            <>
                                <span className="usuario-chip">
                                    <span className="usuario-inicial" aria-hidden="true">
                                        {(usuario?.nombre || "?").charAt(0).toUpperCase()}
                                    </span>
                                    {usuario?.nombre || "Usuario"}
                                </span>
                                <button type="button" className="su-btn su-btn-vidrio su-btn-sm" onClick={cerrarSesion}>
                                    Cerrar sesión
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="su-btn su-btn-vidrio su-btn-sm" onClick={cerrarMenu}>
                                    Iniciar sesión
                                </Link>
                                <Link to="/registro" className="su-btn su-btn-principal su-btn-sm" onClick={cerrarMenu}>
                                    Registrarse
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Navbar;
