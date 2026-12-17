import { useEffect } from "react";
import type { ReactNode } from "react";

interface Props {
    titulo: string;
    onCerrar: () => void;
    children: ReactNode;
}

// Ventana emergente: se cierra con la tecla Esc, con clic fuera o con el botón
function Modal({ titulo, onCerrar, children }: Props) {
    useEffect(() => {
        function alTeclear(e: KeyboardEvent) {
            if (e.key === "Escape") onCerrar();
        }
        document.addEventListener("keydown", alTeclear);
        return () => document.removeEventListener("keydown", alTeclear);
    }, [onCerrar]);

    return (
        <div className="modal-fondo" onClick={onCerrar}>
            <div
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-label={titulo}
                onClick={(e) => e.stopPropagation()}
            >
                {children}
            </div>
        </div>
    );
}

export default Modal;
