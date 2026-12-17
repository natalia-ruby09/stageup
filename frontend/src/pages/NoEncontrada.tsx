import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function NoEncontrada() {
    return (
        <div>
            <Navbar />
            <main className="no-encontrada">
                <p className="no-encontrada-icono" aria-hidden="true">
                    🎼
                </p>
                <h1>Página no encontrada</h1>
                <p>La página que buscas no existe o fue movida.</p>
                <Link to="/" className="btn-primario enlace-boton">
                    Volver al inicio
                </Link>
            </main>
            <Footer />
        </div>
    );
}

export default NoEncontrada;
