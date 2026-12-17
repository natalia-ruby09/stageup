// Logo de StageUp: cuatro barras de ecualizador que suben (de "Up").
function Marca({ tam = 34 }: { tam?: number }) {
    return (
        <svg className="su-marca" width={tam} height={tam} viewBox="0 0 32 32" aria-hidden="true">
            <defs>
                <linearGradient id="su-marca-grad" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stopColor="#7c3aed" />
                    <stop offset="1" stopColor="#ff4fa3" />
                </linearGradient>
            </defs>
            <rect width="32" height="32" rx="10" fill="url(#su-marca-grad)" />
            <rect x="6.5" y="17" width="3.6" height="8" rx="1.8" fill="#fff" />
            <rect x="12" y="12" width="3.6" height="13" rx="1.8" fill="#fff" />
            <rect x="17.5" y="7" width="3.6" height="18" rx="1.8" fill="#fff" />
            <rect x="23" y="13" width="3.6" height="12" rx="1.8" fill="#ffd27a" />
        </svg>
    );
}

export default Marca;
