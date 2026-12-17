import { useEffect, useState } from "react";
import { useVisible } from "../hooks/useVisible";

interface Props {
    valor: number;
    sufijo?: string;
    duracion?: number;
}

// Número que cuenta desde 0 hasta su valor cuando aparece en pantalla
function Contador({ valor, sufijo = "", duracion = 1200 }: Props) {
    const [ref, visto] = useVisible<HTMLSpanElement>();
    const [n, setN] = useState(0);

    useEffect(() => {
        if (!visto) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setN(valor);
            return;
        }
        let cuadro = 0;
        const inicio = performance.now();
        const paso = (ahora: number) => {
            const t = Math.min(1, (ahora - inicio) / duracion);
            setN(Math.round(valor * (1 - Math.pow(1 - t, 3))));
            if (t < 1) cuadro = requestAnimationFrame(paso);
        };
        cuadro = requestAnimationFrame(paso);
        return () => cancelAnimationFrame(cuadro);
    }, [visto, valor, duracion]);

    return (
        <span ref={ref}>
            {n}
            {sufijo}
        </span>
    );
}

export default Contador;
