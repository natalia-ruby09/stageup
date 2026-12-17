import { api } from "./api";

export interface Solicitud {
    id_solicitud: number;
    id_evento: number;
    evento: string;
    fecha_evento: string;
    hora_inicio: string;
    hora_fin: string;
    id_agrupacion: number | null;
    id_musico: number;
    artista: string;
    tipo_artista: "BANDA" | "SOLISTA";
    solicitante: string;
    instrumento: string;
    genero_musical: string;
    mensaje: string | null;
    monto_propuesto: number | null;
    estado: "PENDIENTE" | "ACEPTADA" | "RECHAZADA" | "CANCELADA";
    id_contratacion: number | null;
}

export interface DatosSolicitud {
    id_evento: number;
    id_agrupacion?: number;
    mensaje?: string;
    monto_propuesto?: number;
}

export const crearSolicitud = (datos: DatosSolicitud) =>
    api<{ mensaje: string }>("/solicitudes", { method: "POST", body: datos });

export const obtenerMisSolicitudes = () => api<Solicitud[]>("/solicitudes/mias");

export const obtenerSolicitudes = (estado?: string) =>
    api<Solicitud[]>(`/solicitudes${estado ? `?estado=${estado}` : ""}`);

export const aceptarSolicitud = (id: number, monto_acordado: number) =>
    api<{ mensaje: string }>(`/solicitudes/${id}/aceptar`, { method: "PATCH", body: { monto_acordado } });

export const rechazarSolicitud = (id: number) =>
    api<{ mensaje: string }>(`/solicitudes/${id}/rechazar`, { method: "PATCH" });

export const cancelarSolicitud = (id: number) =>
    api<{ mensaje: string }>(`/solicitudes/${id}/cancelar`, { method: "PATCH" });
