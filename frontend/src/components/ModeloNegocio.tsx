import { bs, COMISION_STAGEUP, desglosarContratacion } from "../utils/dinero";
import { Dona } from "./Graficas";
import Contador from "./Contador";

const EJEMPLO = 1000;

const FUENTES = [
    {
        icono: "bi-sliders",
        titulo: "Alquiler de salas de ensayo",
        texto: "Los músicos pagan por usar una sala durante el horario que reservan."
    },
    {
        icono: "bi-mic-fill",
        titulo: "Alquiler de espacios para eventos",
        texto: "StageUp alquila sus espacios para eventos y contrata a los artistas que se presentan en ellos."
    },
    {
        icono: "bi-people-fill",
        titulo: "Comisión por contratación",
        texto: "Cuando una agrupación es contratada, StageUp registra una comisión."
    }
];

function ModeloNegocio() {
    const { comision, agrupacion } = desglosarContratacion(EJEMPLO);
    const pctComision = Math.round(COMISION_STAGEUP * 100);

    return (
        <section className="su-seccion">
            <div className="su-wrap">
                <header className="su-seccion-cab">
                    <h2>Así genera ingresos la plataforma</h2>
                    <p>Tres fuentes de ingreso. En una contratación, el reparto es este.</p>
                </header>

                <div className="su-modelo">
                    <ul className="su-fuentes">
                        {FUENTES.map((f) => (
                            <li key={f.titulo}>
                                <span className="su-fuente-icono" aria-hidden="true">
                                    <i className={`bi ${f.icono}`} />
                                </span>
                                <div>
                                    <h3>{f.titulo}</h3>
                                    <p>{f.texto}</p>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="su-panel">
                        <h3>Una contratación de {bs(EJEMPLO)}</h3>
                        <Dona
                            descripcion={`De ${bs(EJEMPLO)}, la agrupación recibe ${bs(agrupacion)} y StageUp cobra ${bs(comision)}.`}
                            centro={
                                <>
                                    <strong>
                                        <Contador valor={100 - pctComision} sufijo=" %" />
                                    </strong>
                                    <span>para la agrupación</span>
                                </>
                            }
                            partes={[
                                { etiqueta: "La agrupación recibe", valor: agrupacion, texto: bs(agrupacion) },
                                {
                                    etiqueta: `Comisión de StageUp (${pctComision} %)`,
                                    valor: comision,
                                    texto: bs(comision)
                                }
                            ]}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default ModeloNegocio;
