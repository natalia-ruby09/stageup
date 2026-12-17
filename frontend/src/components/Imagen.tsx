import { useState } from "react";

interface Props {
    src: string;
    alt: string;
    // Emoji que se muestra si la imagen no carga (sin internet, enlace roto, etc.)
    icono?: string;
}

// Imagen con respaldo: si no carga, muestra un bloque de color con un icono en vez de un hueco vacío
function Imagen({ src, alt, icono = "🎵" }: Props) {
    const [fallo, setFallo] = useState(false);

    if (fallo) {
        return (
            <div className="imagen-respaldo" role="img" aria-label={alt}>
                <span aria-hidden="true">{icono}</span>
            </div>
        );
    }

    return <img src={src} alt={alt} loading="lazy" onError={() => setFallo(true)} />;
}

export default Imagen;
