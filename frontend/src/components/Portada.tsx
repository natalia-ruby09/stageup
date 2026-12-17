import type { CSSProperties } from "react";

// Cada emoji de los datos de ejemplo se dibuja con un icono de Bootstrap Icons
const ICONOS: Record<string, string> = {
    "🎸": "bi-music-note-beamed",
    "🥁": "bi-disc-fill",
    "🪕": "bi-music-note-list",
    "🪈": "bi-wind",
    "🎷": "bi-moon-stars-fill",
    "🪇": "bi-boombox-fill",
    "🎛️": "bi-sliders",
    "🎤": "bi-mic-fill",
    "🌿": "bi-tree-fill",
    "🌆": "bi-buildings-fill",
    "🤝": "bi-people-fill"
};

export function nombreIcono(emoji: string) {
    return ICONOS[emoji] ?? "bi-music-note-beamed";
}

interface Props {
    icono?: string;
    semilla?: number;
    // Opcional: una foto real. Si la pones, se mezcla con los colores de la portada.
    foto?: string;
    className?: string;
}

// Portada ilustrada: degradado + luz de escenario + anillos de disco + ecualizador.
// Reemplaza a las imágenes externas que a veces no cargaban y dejaban solo un icono.
function Portada({ icono = "🎵", semilla = 0, foto, className = "" }: Props) {
    return (
        <div className={`su-portada su-p${semilla % 6} ${className}`.trim()} aria-hidden="true">
            {foto && <img className="su-portada-foto" src={foto} alt="" loading="lazy" />}
            <span className="su-portada-haz" />
            <span className="su-portada-anillos" />
            <i className={`bi ${nombreIcono(icono)} su-portada-icono`} />
            <div className="su-portada-eq">
                {Array.from({ length: 20 }, (_, i) => {
                    const a = Math.abs(Math.sin((i + semilla * 3) * 9.13) * 4375.5) % 1;
                    const estilo = {
                        "--h": `${25 + a * 75}%`,
                        "--d": `${1 + a * 1.2}s`,
                        "--l": `${-a * 2}s`
                    } as CSSProperties;
                    return <span key={i} style={estilo} />;
                })}
            </div>
        </div>
    );
}

export default Portada;
