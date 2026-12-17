
export interface Agrupacion {
    id_agrupacion: number;
    nombre: string;
    genero_musical: string;
    descripcion: string | null;
    fecha_creacion: string;
    id_musico_creador: number;
    nombre_creador: string;
    apellido_creador: string;
    total_integrantes: number;
    // Teléfono del líder; solo lo ven clientes y administradores
    telefono_contacto: string | null;
}

export interface IntegranteAgrupacion {
    id_integrante: number;
    id_musico: number;
    es_lider: boolean;
    fecha_ingreso: string;
    nombre: string;
    apellido: string;
    instrumento: string;
    genero_musical: string;
    nivel_experiencia: string;
}

export interface DatosAgrupacion {
    nombre: string;
    genero_musical: string;
    descripcion: string;
}


import { api } from "./api";

export async function obtenerAgrupaciones(): Promise<Agrupacion[]> {
    return api<Agrupacion[]>("/agrupaciones");
}

export async function obtenerDetalleAgrupacion(
    id: number
): Promise<Agrupacion> {
    return api<Agrupacion>(`/agrupaciones/${id}`);
}

export async function obtenerIntegrantes(
    id: number
): Promise<IntegranteAgrupacion[]> {
    return api<IntegranteAgrupacion[]>(`/agrupaciones/${id}/integrantes`);
}

export async function obtenerMisAgrupaciones(): Promise<MiAgrupacion[]> {
    return api<MiAgrupacion[]>("/agrupaciones/mias");
}

export async function crearAgrupacion(
    datos: DatosAgrupacion
) {
    return api("/agrupaciones", {
        method: "POST",
        body: datos
    });
}

export async function actualizarAgrupacion(
    id: number,
    datos: Partial<DatosAgrupacion>
) {
    return api(`/agrupaciones/${id}`, {
        method: "PATCH",
        body: datos
    });
}

export async function eliminarAgrupacion(id: number) {
    return api(`/agrupaciones/${id}`, {
        method: "DELETE"
    });
}


export interface MiAgrupacion {
    id_agrupacion: number;
    nombre: string;
    genero_musical: string;
    descripcion: string | null;
    fecha_creacion: string;
    es_lider: boolean;
    fecha_ingreso: string;
}

export interface InvitacionRecibida {
    id_invitacion: number;
    id_agrupacion: number;
    nombre_agrupacion: string;
    nombre_remitente: string;
    apellido_remitente: string;
    mensaje: string | null;
    estado: "PENDIENTE" | "ACEPTADA" | "RECHAZADA" | "CANCELADA";
    fecha_envio: string;
}

export async function obtenerInvitacionesRecibidas(): Promise<InvitacionRecibida[]> {
    return api<InvitacionRecibida[]>("/agrupaciones/invitaciones/recibidas");
}

export async function responderInvitacion(id: number, decision: "ACEPTAR" | "RECHAZAR") {
    return api<{ mensaje: string }>(`/agrupaciones/invitaciones/${id}`, {
        method: "PATCH",
        body: { respuesta: decision }
    });
}
