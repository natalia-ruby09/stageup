import { api } from "./api";

export interface Contratacion {
    id_contratacion: number;
    id_evento: number;
    evento: string;
    fecha_evento: string;
    hora_inicio: string;
    hora_fin: string;
    id_agrupacion: number | null;
    id_musico: number | null;
    artista: string;
    tipo_artista: "BANDA" | "SOLISTA";
    es_demo: boolean;
    monto_acordado: number;
    porcentaje_comision: number;
    monto_comision: number;
    monto_agrupacion: number;
    estado: "PENDIENTE" | "ACEPTADA" | "RECHAZADA" | "CANCELADA" | "COMPLETADA";
    acciones: ("ACEPTADA" | "RECHAZADA" | "CANCELADA" | "COMPLETADA")[];
}

export interface DatosContratacion {
    id_evento: number;
    id_agrupacion?: number;
    id_musico?: number;
    monto_acordado: number;
}

export function obtenerContrataciones(): Promise<Contratacion[]> {
    return api<Contratacion[]>("/contrataciones");
}

export function contratarArtista(datos: DatosContratacion) {
    return api<{ mensaje: string; contratacion: Contratacion }>("/contrataciones", { method: "POST", body: datos });
}

export function cambiarEstadoContratacion(id: number, estado: string) {
    return api<{ mensaje: string }>(`/contrataciones/${id}/estado`, { method: "PATCH", body: { estado } });
}

export const ETIQUETA_ESTADO: Record<string, string> = {
    PENDIENTE: "Pendiente",
    ACEPTADA: "Confirmada",
    RECHAZADA: "Rechazada",
    CANCELADA: "Cancelada",
    COMPLETADA: "Completada"
};

export const VERBO_ACCION: Record<string, string> = {
    ACEPTADA: "Aceptar",
    RECHAZADA: "Rechazar",
    CANCELADA: "Cancelar",
    COMPLETADA: "Marcar completada"
};
