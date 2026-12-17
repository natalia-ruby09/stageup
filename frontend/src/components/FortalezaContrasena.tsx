import { evaluarFortaleza } from "../utils/fortaleza";

const ETIQUETAS = {
    DEBIL: { texto: "Débil", nivel: 1 },
    INTERMEDIA: { texto: "Intermedia", nivel: 2 },
    FUERTE: { texto: "Fuerte", nivel: 3 }
} as const;

function FortalezaContrasena({ contrasena }: { contrasena: string }) {
    if (!contrasena) return null;

    const fortaleza = evaluarFortaleza(contrasena);
    const { texto, nivel } = ETIQUETAS[fortaleza];

    return (
        <div className="fortaleza" aria-live="polite">
            <div className="fortaleza-barra">
                {[1, 2, 3].map((n) => (
                    <span
                        key={n}
                        className={n <= nivel ? `activa nivel-${nivel}` : ""}
                    />
                ))}
            </div>
            <small className={`fortaleza-texto nivel-${nivel}`}>
                Contraseña {texto.toLowerCase()}
                {fortaleza === "DEBIL" &&
                    " — usa 8+ caracteres con mayúsculas, minúsculas, números y símbolos"}
            </small>
        </div>
    );
}

export default FortalezaContrasena;
