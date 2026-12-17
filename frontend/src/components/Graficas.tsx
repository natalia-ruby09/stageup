import { useVisible } from "../hooks/useVisible";
import type { ReactNode } from "react";

/* ---------- Dona ---------- */
interface Parte {
    etiqueta: string;
    valor: number;
    texto: string;
}

interface DonaProps {
    partes: Parte[];
    centro: ReactNode;
    descripcion: string;
}

const R = 76;
const LARGO = 2 * Math.PI * R;

// Gráfica de dona en SVG puro: se dibuja sola cuando llega a pantalla
export function Dona({ partes, centro, descripcion }: DonaProps) {
    const [ref, visto] = useVisible<HTMLDivElement>(0.4);
    const total = partes.reduce((s, p) => s + p.valor, 0) || 1;
    let acumulado = 0;

    return (
        <div className="su-dona" ref={ref}>
            <div className="su-dona-dibujo" role="img" aria-label={descripcion}>
                <svg viewBox="0 0 200 200" aria-hidden="true">
                    <circle className="su-dona-pista" cx="100" cy="100" r={R} />
                    {partes.map((p, i) => {
                        const largo = (p.valor / total) * LARGO;
                        const hueco = Math.min(6, largo / 3);
                        const desfase = -acumulado;
                        acumulado += largo;
                        return (
                            <circle
                                key={p.etiqueta}
                                className={`su-dona-seg su-seg-${i}`}
                                cx="100"
                                cy="100"
                                r={R}
                                strokeDasharray={`${visto ? Math.max(0, largo - hueco) : 0} ${LARGO}`}
                                strokeDashoffset={desfase}
                                transform="rotate(-90 100 100)"
                            />
                        );
                    })}
                </svg>
                <div className="su-dona-centro">{centro}</div>
            </div>

            <dl className="su-leyenda">
                {partes.map((p, i) => (
                    <div key={p.etiqueta} className="su-leyenda-fila">
                        <dt>
                            <span className={`su-punto su-punto-${i}`} aria-hidden="true" />
                            {p.etiqueta}
                        </dt>
                        <dd>{p.texto}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

/* ---------- Barras horizontales ---------- */
interface Barra {
    etiqueta: string;
    valor: number;
    texto: string;
}

export function Barras({ datos }: { datos: Barra[] }) {
    const [ref, visto] = useVisible<HTMLUListElement>(0.3);
    const max = Math.max(...datos.map((d) => d.valor), 1);

    return (
        <ul className="su-barras" ref={ref}>
            {datos.map((d, i) => (
                <li key={d.etiqueta}>
                    <div className="su-barra-texto">
                        <span>{d.etiqueta}</span>
                        <strong>{d.texto}</strong>
                    </div>
                    <div className="su-barra-pista" aria-hidden="true">
                        <div
                            className={`su-barra-relleno su-barra-${i % 3}`}
                            style={{
                                width: visto ? `${(d.valor / max) * 100}%` : "0%",
                                transitionDelay: `${i * 120}ms`
                            }}
                        />
                    </div>
                </li>
            ))}
        </ul>
    );
}
