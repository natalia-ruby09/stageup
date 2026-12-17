import { Navigate, Outlet } from "react-router-dom";
import { obtenerToken, obtenerUsuario } from "../utils/sesion";

interface Props {
    // Si se indica, solo estos roles pueden entrar (ej. ["ADMINISTRADOR"])
    roles?: string[];
}

function RutaProtegida({ roles }: Props) {
    const token = obtenerToken();
    const usuario = obtenerUsuario();

    if (!token || !usuario) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(usuario.rol)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default RutaProtegida;
