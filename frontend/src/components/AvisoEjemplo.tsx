// Aviso para los módulos que todavía no están conectados al backend
function AvisoEjemplo({ modulo }: { modulo: string }) {
    return (
        <p className="aviso-ejemplo" role="note">
            <strong>Vista previa del módulo de {modulo}.</strong> Los datos que ves son de ejemplo:
            este módulo se conectará al backend en la siguiente etapa del proyecto.
        </p>
    );
}

export default AvisoEjemplo;
