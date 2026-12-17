import { useCallback, useEffect, useRef, useState } from "react";
import { API_URL } from "../config";

interface Props {
    // Cambia este número para pedir un CAPTCHA nuevo (por ejemplo, tras un intento fallido)
    refrescar: number;
    onCambio: (id: string, texto: string) => void;
}

function Captcha({ refrescar, onCambio }: Props) {
    const [id, setId] = useState("");
    const [imagen, setImagen] = useState("");
    const [texto, setTexto] = useState("");
    const [error, setError] = useState(false);

    // Se guarda la función en una referencia para que NO provoque
    // que el CAPTCHA se vuelva a cargar cada vez que se redibuja la página.
    const onCambioRef = useRef(onCambio);
    useEffect(() => {
        onCambioRef.current = onCambio;
    });

    const cargar = useCallback(async () => {
        setError(false);
        setTexto("");
        try {
            const respuesta = await fetch(`${API_URL}/auth/captcha`);
            const datos = await respuesta.json();
            setId(datos.id);
            setImagen("data:image/svg+xml;utf8," + encodeURIComponent(datos.svg));
            onCambioRef.current(datos.id, "");
        } catch {
            setError(true);
        }
    }, []);

    // Solo se vuelve a cargar al entrar a la página o cuando "refrescar" cambia
    useEffect(() => {
        cargar();
    }, [cargar, refrescar]);

    return (
        <div className="captcha">
            <label htmlFor="captcha">Verificación (escribe el texto de la imagen)</label>
            <div className="captcha-fila">
                {imagen && <img src={imagen} alt="CAPTCHA" width={170} height={56} />}
                <button type="button" className="btn-secundario" onClick={cargar}>
                    ↻ Nuevo
                </button>
            </div>
            {error && <small className="texto-error">No se pudo cargar el CAPTCHA.</small>}
            <input
                id="captcha"
                value={texto}
                onChange={(e) => {
                    setTexto(e.target.value);
                    onCambioRef.current(id, e.target.value);
                }}
                required
                maxLength={10}
                autoComplete="off"
                autoCapitalize="characters"
            />
        </div>
    );
}

export default Captcha;
