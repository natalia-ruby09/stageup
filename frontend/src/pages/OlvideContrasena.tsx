import { useState } from "react";
import BotonTema from "../components/BotonTema";
import { Link } from "react-router-dom";
import { API_URL } from "../config";
import { mensajeDeError } from "../utils/sesion";

function OlvideContrasena() {
    const [correo, setCorreo] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [exito, setExito] = useState(false);
    const [cargando, setCargando] = useState(false);

    async function enviar(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMensaje("");
        setCargando(true);

        try {
            const respuesta = await fetch(`${API_URL}/auth/olvide-contrasena`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ correo })
            });
            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(mensajeDeError(datos, "No se pudo procesar la solicitud."));
            }

            setExito(true);
            setMensaje(datos.mensaje);
        } catch (error) {
            setExito(false);
            setMensaje(
                error instanceof Error ? error.message : "No se pudo conectar con el servidor."
            );
        } finally {
            setCargando(false);
        }
    }

    return (
        <main className="auth-page">
            <BotonTema className="auth-tema" />
            <section className="auth-card">
                <h1>Recuperar contraseña</h1>
                <p>Escribe tu correo y te enviaremos un enlace para crear una nueva contraseña.</p>

                <form onSubmit={enviar}>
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

                    <button type="submit" disabled={cargando}>
                        {cargando ? "Enviando..." : "Enviar enlace"}
                    </button>
                </form>

                {mensaje && (
                    <p role="status" className={exito ? "mensaje-exito" : "mensaje-error"}>
                        {mensaje}
                    </p>
                )}

                <p className="auth-enlaces">
                    <Link to="/login">Volver a iniciar sesión</Link>
                </p>
            </section>
        </main>
    );
}

export default OlvideContrasena;
