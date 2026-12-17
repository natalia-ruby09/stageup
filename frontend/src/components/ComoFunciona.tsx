import { useVisible } from "../hooks/useVisible";

const PASOS = [
    {
        numero: 1,
        icono: "bi-person-circle",
        titulo: "Crea tu perfil",
        texto: "Regístrate como músico o como cliente y completa tu perfil."
    },
    {
        numero: 2,
        icono: "bi-people-fill",
        titulo: "Conecta y ensaya",
        texto: "Encuentra otros músicos, forma tu agrupación y reserva una sala de ensayo."
    },
    {
        numero: 3,
        icono: "bi-stars",
        titulo: "Sube al escenario",
        texto: "Las agrupaciones son contratadas para eventos en los espacios de StageUp."
    }
];

function ComoFunciona() {
    const [ref, visto] = useVisible<HTMLOListElement>(0.35);

    return (
        <section className="su-seccion">
            <div className="su-wrap">
                <header className="su-seccion-cab su-centro">
                    <h2>De tu primer ensayo a tu primer escenario</h2>
                    <p>Tres pasos, en este orden.</p>
                </header>

                <ol className={`su-pasos ${visto ? "su-pasos-vistos" : ""}`} ref={ref}>
                    {PASOS.map((p, i) => (
                        <li key={p.numero} className="su-paso" style={{ transitionDelay: `${i * 0.35}s` }}>
                            <span className="su-paso-nodo" aria-hidden="true">
                                <i className={`bi ${p.icono}`} />
                                <b>{p.numero}</b>
                            </span>
                            <h3>{p.titulo}</h3>
                            <p>{p.texto}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}

export default ComoFunciona;
