
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./App.css";
import "./estilos/escenario.css";
import { TemaProvider } from "./context/TemaContext";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Servicios from "./components/Servicios";
import AgrupacionesDestacadas from "./components/AgrupacionesDestacadas";
import ComoFunciona from "./components/ComoFunciona";
import ModeloNegocio from "./components/ModeloNegocio";
import Footer from "./components/Footer";
import Fondo from "./components/Fondo";
import Marquesina from "./components/Marquesina";
import LlamadaFinal from "./components/LlamadaFinal";
import RutaProtegida from "./components/RutaProtegida";

import Registro from "./pages/Registro";
import Login from "./pages/Login";
import OlvideContrasena from "./pages/OlvideContrasena";
import RestablecerContrasena from "./pages/RestablecerContrasena";
import AdminAccesos from "./pages/AdminAccesos";
import Musicos from "./pages/Musicos";
import MiEspacio from "./pages/MiEspacio";
import Estadisticas from "./pages/Estadisticas";
import Agrupaciones from "./pages/Agrupaciones";
import Salas from "./pages/Salas";
import Eventos from "./pages/Eventos";
import NoEncontrada from "./pages/NoEncontrada";

function Inicio() {
    return (
        <div>
            <Navbar />
            <Hero />
            <Marquesina />
            <Servicios />
            <ComoFunciona />
            <AgrupacionesDestacadas />
            <ModeloNegocio />
            <LlamadaFinal />
            <Footer />
        </div>
    );
}

function App() {
    return (
        <TemaProvider>
            <Fondo />
            <div className="su-app">
            <BrowserRouter>
                <Routes>
                <Route path="/" element={<Inicio />} />
                <Route path="/registro" element={<Registro />} />
                <Route path="/login" element={<Login />} />
                <Route path="/olvide-contrasena" element={<OlvideContrasena />} />
                <Route path="/restablecer" element={<RestablecerContrasena />} />

                {/* Vistas previas con datos de ejemplo: se pueden ver sin iniciar sesión */}
                <Route path="/agrupaciones" element={<Agrupaciones />} />
                <Route path="/salas" element={<Salas />} />
                <Route path="/eventos" element={<Eventos />} />

                <Route element={<RutaProtegida />}>
                    <Route path="/musicos" element={<Musicos />} />
                    <Route path="/mi-espacio" element={<MiEspacio />} />
                    <Route path="/estadisticas" element={<Estadisticas />} />
                </Route>

                <Route element={<RutaProtegida roles={["ADMINISTRADOR"]} />}>
                    <Route path="/admin/accesos" element={<AdminAccesos />} />
                </Route>

                <Route path="*" element={<NoEncontrada />} />
                </Routes>
            </BrowserRouter>
            </div>
        </TemaProvider>
    );
}

export default App;
