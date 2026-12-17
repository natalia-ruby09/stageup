import { useState } from "react";
import BotonTema from "../components/BotonTema";
import { Link } from "react-router-dom";
import { API_URL } from "../config";
import FortalezaContrasena from "../components/FortalezaContrasena";
import CampoContrasena from "../components/CampoContrasena";
import { evaluarFortaleza } from "../utils/fortaleza";
import { mensajeDeError } from "../utils/sesion";

function Registro() {
    const [nombre, setNombre] = useState("");
    const [apellido, setApellido] = useState("");
    const [correo, setCorreo] = useState("");
    const [rol, setRol] = useState("MUSICO");
    const [contrasena, setContrasena] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [exito, setExito] = useState(false);
    const [cargando, setCargando] = useState(false);

    const esDebil = evaluarFortaleza(contrasena) === "DEBIL";

    async function registrarUsuario(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMensaje("");
        setExito(false);

        if (esDebil) {
            setMensaje("La contraseña es débil. Mejórala para poder registrarte.");
            return;
        }

        setCargando(true);

        try {
            const respuesta = await fetch(`${API_URL}/auth/registro`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nombre, apellido, correo, rol, contrasena })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(mensajeDeError(datos, "No se pudo completar el registro."));
            }

            setExito(true);
            setMensaje("¡Tu cuenta se creó correctamente! Ya puedes iniciar sesión.");
            setNombre("");
            setApellido("");
            setCorreo("");
            setRol("MUSICO");
            setContrasena("");
        } catch (error) {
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
                <h1>Únete a StageUp</h1>
                <p>Crea tu cuenta y comienza tu camino musical.</p>

                <form onSubmit={registrarUsuario}>
                    <label htmlFor="nombre">Nombre</label>
                    <input
                        id="nombre"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                        maxLength={60}
                        autoComplete="given-name"
                    />

                    <label htmlFor="apellido">Apellido</label>
                    <input
                        id="apellido"
                        value={apellido}
                        onChange={(e) => setApellido(e.target.value)}
                        required
                        maxLength={60}
                        autoComplete="family-name"
                    />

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

                    <label htmlFor="rol">Quiero registrarme como</label>
                    <select id="rol" value={rol} onChange={(e) => setRol(e.target.value)}>
                        <option value="MUSICO">🎸 Músico</option>
                        <option value="CLIENTE">🎟️ Cliente / Organizador (veo eventos, organizo el mío y contrato artistas)</option>
                    </select>

                    <label htmlFor="contrasena">Contraseña</label>
                    <CampoContrasena
                        id="contrasena"
                        value={contrasena}
                        onChange={setContrasena}
                        minLength={8}
                        autoComplete="new-password"
                    />
                    <FortalezaContrasena contrasena={contrasena} />

                    <button type="submit" disabled={cargando || esDebil}>
                        {cargando ? "Creando cuenta..." : "Crear cuenta"}
                    </button>
                </form>

                {mensaje && (
                    <p role="status" className={exito ? "mensaje-exito" : "mensaje-error"}>
                        {mensaje}
                    </p>
                )}

                <p className="auth-enlaces">
                    ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
                </p>

                <p className="auth-enlaces">
                    <Link to="/">Volver al inicio</Link>
                </p>
            </section>
        </main>
    );
}

export default Registro;
