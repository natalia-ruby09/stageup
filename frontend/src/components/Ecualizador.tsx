import type { CSSProperties } from "react";

interface Props {
    barras?: number;
    className?: string;
}

// Barras que suben y bajan como un ecualizador. Las alturas y los tiempos son fijos
// (calculados con una fórmula) para que no cambien en cada render.
function Ecualizador({ barras = 48, className = "" }: Props) {
    return (
        <div className={`su-eq ${className}`.trim()} aria-hidden="true">
            {Array.from({ length: barras }, (_, i) => {
                const azar = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
                const azar2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
                const estilo = {
                    "--h": `${28 + azar * 72}%`,
                    "--d": `${0.9 + azar2 * 1.4}s`,
                    "--l": `${-azar * 2}s`,
                    "--hu": `${268 + (i / barras) * 70}`
                } as CSSProperties;
                return <span key={i} style={estilo} />;
            })}
        </div>
    );
}

export default Ecualizador;
