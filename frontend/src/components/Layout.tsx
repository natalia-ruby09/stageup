import type { ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Ecualizador from "./Ecualizador";

interface Props {
    sobretitulo: string;
    titulo: string;
    descripcion: string;
    children: ReactNode;
}

// Estructura común de las páginas internas: menú, encabezado, contenido y pie
function Layout({ sobretitulo, titulo, descripcion, children }: Props) {
    return (
        <div>
            <Navbar />
            <main className="su-wrap su-pagina">
                <header className="su-pagina-cab">
                    <div>
                        <p className="su-pildora">{sobretitulo}</p>
                        <h1>{titulo}</h1>
                        <p className="su-pagina-desc">{descripcion}</p>
                    </div>
                    <Ecualizador barras={14} className="su-pagina-eq" />
                </header>
                {children}
            </main>
            <Footer />
        </div>
    );
}

export default Layout;
