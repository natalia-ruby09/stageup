
import { api } from "./api";

// ==============================
// ESPACIOS PARA EVENTOS
// ==============================

export interface EspacioEvento {
    id_espacio: number;
    nombre: string;
    descripcion: string | null;
    capacidad: number;
    ubicacion: string;
    precio_evento: number;
    caracteristicas: string[];
}

export interface DatosEspacio {
    nombre: string;
    descripcion?: string;
    capacidad: number;
    ubicacion: string;
    precio_evento: number;
    caracteristicas?: string[];
}

export interface DisponibilidadEspacio {
    id_espacio: number;
    fecha: string;
    ocupado: {
        hora_inicio: string;
        hora_fin: string;
    }[];
}

// ==============================
// EVENTOS
// ==============================

export interface AgrupacionContratada {
    id_agrupacion: number;
    nombre: string;
    genero_musical: string;
}

export interface ArtistaEvento {
    tipo: "BANDA" | "SOLISTA";
    id_agrupacion: number | null;
    id_musico: number | null;
    nombre: string;
    genero_musical: string;
    instrumento: string | null;
}

export interface EspacioReservado {
    id_reserva_evento: number;
    id_espacio: number;
    nombre: string;
    ubicacion: string;
    capacidad: number;
    monto_total: number;
}

export interface Evento {
    id_evento: number;
    id_organizador: number;
    organizador: string;
    nombre: string;
    descripcion: string | null;
    fecha_evento: string;
    hora_inicio: string;
    hora_fin: string;
    estado: string;
    espacio: EspacioReservado | null;
    agrupaciones: AgrupacionContratada[];
    artistas: ArtistaEvento[];
    contrataciones_vigentes: number;
}

export interface DatosEvento {
    nombre: string;
    descripcion?: string;
    fecha_evento: string;
    hora_inicio: string;
    hora_fin: string;
}

export interface ReservaEvento {
    id_reserva_evento: number;
    id_espacio: number;
    espacio: string;
    id_evento: number;
    evento: string;
    organizador: string;
    fecha: string;
    hora_inicio: string;
    hora_fin: string;
    monto_total: number;
    estado: string;
    fecha_creacion: string;
}

// ==============================
// FUNCIONES DE ESPACIOS
// ==============================

export function obtenerEspacios(): Promise<EspacioEvento[]> {
    return api<EspacioEvento[]>("/espacios");
}

export function obtenerEspacio(id: number): Promise<EspacioEvento> {
    return api<EspacioEvento>(`/espacios/${id}`);
}

export function obtenerDisponibilidadEspacio(
    id: number,
    fecha: string
): Promise<DisponibilidadEspacio> {
    return api<DisponibilidadEspacio>(
        `/espacios/${id}/disponibilidad?fecha=${encodeURIComponent(fecha)}`
    );
}

export function crearEspacio(datos: DatosEspacio) {
    return api<{ mensaje: string; espacio: EspacioEvento }>("/espacios", {
        method: "POST",
        body: datos
    });
}

export function actualizarEspacio(
    id: number,
    datos: Partial<DatosEspacio>
) {
    return api<{ mensaje: string; espacio: EspacioEvento }>(`/espacios/${id}`, {
        method: "PATCH",
        body: datos
    });
}

export function eliminarEspacio(id: number) {
    return api<{ mensaje: string }>(`/espacios/${id}`, {
        method: "DELETE"
    });
}

// ==============================
// FUNCIONES DE EVENTOS
// ==============================

export function obtenerEventos(): Promise<Evento[]> {
    return api<Evento[]>("/eventos");
}

export function obtenerMisEventos(): Promise<Evento[]> {
    return api<Evento[]>("/eventos/mios");
}

export function obtenerEvento(id: number): Promise<Evento> {
    return api<Evento>(`/eventos/${id}`);
}

export function crearEvento(datos: DatosEvento) {
    return api<{ mensaje: string; evento: Evento }>("/eventos", {
        method: "POST",
        body: datos
    });
}

export function actualizarEvento(
    id: number,
    datos: Partial<DatosEvento>
) {
    return api<{ mensaje: string; evento: Evento }>(`/eventos/${id}`, {
        method: "PATCH",
        body: datos
    });
}

export function eliminarEvento(id: number) {
    return api<{ mensaje: string }>(`/eventos/${id}`, {
        method: "DELETE"
    });
}

// ==============================
// RESERVAS DE ESPACIOS
// ==============================

export function reservarEspacioEvento(
    idEvento: number,
    idEspacio: number
) {
    return api<{
        mensaje: string;
        id_reserva_evento: number;
        evento: Evento;
    }>(`/eventos/${idEvento}/reserva-espacio`, {
        method: "POST",
        body: { id_espacio: idEspacio }
    });
}

export function cancelarReservaEspacioEvento(idEvento: number) {
    return api<{ mensaje: string; evento: Evento }>(
        `/eventos/${idEvento}/reserva-espacio`,
        {
            method: "DELETE"
        }
    );
}

// ==============================
// ADMINISTRACIÓN DE RESERVAS
// ==============================

export function obtenerReservasEvento(
    estado?: "CONFIRMADA" | "CANCELADA"
): Promise<ReservaEvento[]> {
    const consulta = estado ? `?estado=${estado}` : "";
    return api<ReservaEvento[]>(`/reservas-evento${consulta}`);
}
