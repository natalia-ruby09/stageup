import { useEffect, useRef, useState } from "react";

// Avisa cuando un elemento entra en pantalla (una sola vez). Sirve para disparar
// animaciones de gráficas y contadores justo cuando la persona llega a esa parte.
export function useVisible<T extends HTMLElement>(umbral = 0.3) {
    const ref = useRef<T>(null);
    const [visto, setVisto] = useState(() => typeof IntersectionObserver === "undefined");

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === "undefined") return;

        const observador = new IntersectionObserver(
            ([entrada]) => {
                if (entrada.isIntersecting) {
                    setVisto(true);
                    observador.disconnect();
                }
            },
            { threshold: umbral }
        );
        observador.observe(el);
        return () => observador.disconnect();
    }, [umbral]);

    return [ref, visto] as const;
}
