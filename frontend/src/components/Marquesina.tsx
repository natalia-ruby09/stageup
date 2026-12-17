const GENEROS = [
    "Rock alternativo",
    "Folklore",
    "Jazz",
    "Cumbia",
    "Acústico",
    "Pop",
    "Blues",
    "Música andina"
];

// Cinta de géneros que se desplaza lento. Se repite dos veces para que el bucle no tenga corte.
function Marquesina() {
    const fila = (copia: number) =>
        GENEROS.map((g) => (
            <span key={`${copia}-${g}`} className="su-marq-item">
                {g}
                <i className="bi bi-music-note-beamed" aria-hidden="true" />
            </span>
        ));

    return (
        <div className="su-marq" aria-hidden="true">
            <div className="su-marq-pista">
                {fila(1)}
                {fila(2)}
            </div>
        </div>
    );
}

export default Marquesina;
