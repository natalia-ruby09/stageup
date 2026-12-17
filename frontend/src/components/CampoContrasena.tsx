import { useState } from "react";

interface Props {
    id: string;
    value: string;
    onChange: (valor: string) => void;
    autoComplete: string;
    minLength?: number;
    maxLength?: number;
}

// Campo de contraseña con botón para mostrar u ocultar lo escrito
function CampoContrasena({ id, value, onChange, autoComplete, minLength, maxLength = 72 }: Props) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="campo-contrasena">
            <input
                id={id}
                type={visible ? "text" : "password"}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                required
                minLength={minLength}
                maxLength={maxLength}
                autoComplete={autoComplete}
            />
            <button
                type="button"
                className="ver-contrasena"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={visible}
            >
                {visible ? "🙈" : "👁️"}
            </button>
        </div>
    );
}

export default CampoContrasena;
