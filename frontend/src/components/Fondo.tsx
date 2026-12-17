// Fondo fijo de toda la aplicación: luces de escenario que se mueven despacio,
// manchas de color que flotan y un grano muy fino para dar textura.
function Fondo() {
    return (
        <div className="su-fondo" aria-hidden="true">
            <div className="su-fondo-orbe su-orbe-1" />
            <div className="su-fondo-orbe su-orbe-2" />
            <div className="su-fondo-orbe su-orbe-3" />
            <div className="su-haz su-haz-1" />
            <div className="su-haz su-haz-2" />
            <div className="su-haz su-haz-3" />
            <div className="su-fondo-suelo" />
            <div className="su-fondo-grano" />
        </div>
    );
}

export default Fondo;
