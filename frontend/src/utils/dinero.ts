export const COMISION_STAGEUP = 0.1; // 10 % por contratación

export function bs(monto: number): string {
    return `Bs ${monto.toLocaleString("es-BO", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

// Desglose de una contratación: lo que cobra StageUp y lo que recibe la agrupación
export function desglosarContratacion(monto: number) {
    const comision = Math.round(monto * COMISION_STAGEUP * 100) / 100;
    return { comision, agrupacion: Math.round((monto - comision) * 100) / 100 };
}
