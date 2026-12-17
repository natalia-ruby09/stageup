import { useState } from "react";
import BotonTema from "../components/BotonTema";
import { Link, useSearchParams } from "react-router-dom";
import { API_URL } from "../config";
import FortalezaContrasena from "../components/FortalezaContrasena";
import CampoContrasena from "../components/CampoContrasena";
import { evaluarFortaleza } from "../utils/fortaleza";
import { mensajeDeError } from "../utils/sesion";

function RestablecerContrasena() {
    const [params] = useSearchParams();
    const token = params.get("token") || "";

    const [contrasena, setContrasena] = useState("");
    const [confirmacion, setConfirmacion] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [exito, setExito] = useState(false);
    const [cargando, setCargando] = useState(false);

    const esDebil = evaluarFortaleza(contrasena) === "DEBIL";

    async function enviar(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMensaje("");

        if (contrasena !== confirmacion) {
            setMensaje("Las contraseñas no coinciden.");
            return;
        }

        setCargando(true);

        try {
            const respuesta = await fetch(`${API_URL}/auth/restablecer-contrasena`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, contrasena })
            });
            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(mensajeDeError(datos, "No se pudo cambiar la contraseña."));
            }

            setExito(true);
            setMensaje(datos.mensaje);
            setContrasena("");
            setConfirmacion("");
        } catch (error) {
            setExito(false);
            setMensaje(
                error instanceof Error ? error.message : "No se pudo conectar con el servidor."
            );
        } finally {
            setCargando(false);
        }
    }

    if (!token) {
        return (
            <main className="auth-page">
            <BotonTema className="auth-tema" />
                <section className="auth-card">
                    <h1>Enlace inválido</h1>
                    <p>Este enlace no tiene el código necesario. Solicita uno nuevo.</p>
                    <p className="auth-enlaces">
                        <Link to="/olvide-contrasena">Solicitar nuevo enlace</Link>
                    </p>
                </section>
            </main>
        );
    }

    return (
        <main className="auth-page">
            <BotonTema className="auth-tema" />
            <section className="auth-card">
                <h1>Nueva contraseña</h1>
                <p>Elige una contraseña nueva para tu cuenta.</p>

                <form onSubmit={enviar}>
                    <label htmlFor="contrasena">Nueva contraseña</label>
                    <CampoContrasena
                        id="contrasena"
                        value={contrasena}
                        onChange={setContrasena}
                        minLength={8}
                        autoComplete="new-password"
                    />
                    <FortalezaContrasena contrasena={contrasena} />

                    <label htmlFor="confirmacion">Repite la contraseña</label>
                    <CampoContrasena
                        id="confirmacion"
                        value={confirmacion}
                        onChange={setConfirmacion}
                        autoComplete="new-password"
                    />

                    <button type="submit" disabled={cargando || esDebil || exito}>
                        {cargando ? "Guardando..." : "Guardar contraseña"}
                    </button>
                </form>

                {mensaje && (
                    <p role="status" className={exito ? "mensaje-exito" : "mensaje-error"}>
                        {mensaje}
                    </p>
                )}

                <p className="auth-enlaces">
                    <Link to="/login">Ir a iniciar sesión</Link>
                </p>
            </section>
        </main>
    );
}

export default RestablecerContrasena;
