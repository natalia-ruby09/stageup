import { useState } from "react";
import BotonTema from "../components/BotonTema";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import Captcha from "../components/Captcha";
import CampoContrasena from "../components/CampoContrasena";
import { guardarSesion, mensajeDeError } from "../utils/sesion";

function Login() {
    const [correo, setCorreo] = useState("");
    const [contrasena, setContrasena] = useState("");
    const [captchaId, setCaptchaId] = useState("");
    const [captchaTexto, setCaptchaTexto] = useState("");
    const [refrescarCaptcha, setRefrescarCaptcha] = useState(0);
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    const navigate = useNavigate();

    async function iniciarSesion(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMensaje("");
        setCargando(true);

        try {
            const respuesta = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ correo, contrasena, captchaId, captchaTexto })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(mensajeDeError(datos, "No se pudo iniciar sesión."));
            }

            guardarSesion(datos.access_token, datos.usuario);
            navigate(datos.usuario?.rol === "MUSICO" ? "/mi-espacio" : "/");
        } catch (error) {
            setMensaje(
                error instanceof Error ? error.message : "No se pudo conectar con el servidor."
            );
            setContrasena("");
            // Cada intento usa un CAPTCHA nuevo
            setRefrescarCaptcha((n) => n + 1);
        } finally {
            setCargando(false);
        }
    }

    return (
        <main className="auth-page">
            <BotonTema className="auth-tema" />
            <section className="auth-card">
                <h1>Bienvenido a StageUp</h1>
                <p>Inicia sesión y continúa tu camino musical.</p>

                <form onSubmit={iniciarSesion}>
                    <label htmlFor="correo">Correo electrónico</label>
                    <input
                        id="correo"
                        type="email"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        required
                        maxLength={120}
                        autoComplete="email"
                    />

                    <label htmlFor="contrasena">Contraseña</label>
                    <CampoContrasena
                        id="contrasena"
                        value={contrasena}
                        onChange={setContrasena}
                        autoComplete="current-password"
                    />

                    <Captcha
                        refrescar={refrescarCaptcha}
                        onCambio={(id, texto) => {
                            setCaptchaId(id);
                            setCaptchaTexto(texto);
                        }}
                    />

                    <button type="submit" disabled={cargando}>
                        {cargando ? "Ingresando..." : "Iniciar sesión"}
                    </button>
                </form>

                {mensaje && (
                    <p role="alert" className="mensaje-error">
                        {mensaje}
                    </p>
                )}

                <p className="auth-enlaces">
                    <Link to="/olvide-contrasena">¿Olvidaste tu contraseña?</Link>
                </p>

                <p className="auth-enlaces">
                    ¿Todavía no tienes cuenta? <Link to="/registro">Regístrate</Link>
                </p>

                <p className="auth-enlaces">
                    <Link to="/">Volver al inicio</Link>
                </p>
            </section>
        </main>
    );
}

export default Login;
