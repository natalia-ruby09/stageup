import { useTema } from "../context/TemaContext";

interface Props {
    className?: string;
}

function BotonTema({ className = "" }: Props) {
    const { tema, alternarTema } = useTema();
    const oscuro = tema === "oscuro";

    return (
        <button
            type="button"
            className={`boton-tema ${className}`.trim()}
            onClick={alternarTema}
            aria-label={oscuro ? "Activar modo claro" : "Activar modo oscuro"}
            title={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            aria-pressed={oscuro}
        >
            <i className={`bi ${oscuro ? "bi-sun-fill" : "bi-moon-stars-fill"}`} aria-hidden="true" />
            <span className="boton-tema-texto">{oscuro ? "Modo claro" : "Modo oscuro"}</span>
        </button>
    );
}

export default BotonTema;
