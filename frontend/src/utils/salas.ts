import { api } from "./api";

export interface Equipo {
    id_equipamiento: number;
    nombre: string;
    descripcion: string | null;
}

export interface EquipoSala {
    id_equipamiento: number;
    nombre: string;
    cantidad: number;
}

export interface Sala {
    id_sala: number;
    nombre: string;
    descripcion: string | null;
    precio_hora: number;
    capacidad: number;
    equipamiento: EquipoSala[];
}

export interface DatosSala {
    nombre: string;
    descripcion?: string;
    precio_hora: number;
    capacidad: number;
    equipamiento?: {
        id_equipamiento: number;
        cantidad: number;
    }[];
}

export interface DatosEquipo {
    nombre: string;
    descripcion?: string;
}

export interface ReservaSala {
    id_reserva_sala: number;
    id_sala: number;
    sala: string;
    id_usuario: number;
    usuario: string;
    fecha: string;
    hora_inicio: string;
    hora_fin: string;
    precio_hora_aplicado: number;
    monto_total: number;
    estado: "CONFIRMADA" | "CANCELADA";
    fecha_creacion: string;
}

export interface DatosReservaSala {
    id_sala: number;
    fecha: string;
    hora_inicio: string;
    hora_fin: string;
}

export interface DisponibilidadSala {
    id_sala: number;
    fecha: string;
    ocupado: {
        hora_inicio: string;
        hora_fin: string;
    }[];
}

export async function obtenerSalas(): Promise<Sala[]> {
    return api<Sala[]>("/salas");
}

export async function obtenerSala(id: number): Promise<Sala> {
    return api<Sala>(`/salas/${id}`);
}

export async function obtenerDisponibilidad(id: number, fecha: string): Promise<DisponibilidadSala> {
    return api<DisponibilidadSala>(`/salas/${id}/disponibilidad?fecha=${encodeURIComponent(fecha)}`);
}

export async function crearSala(datos: DatosSala) {
    return api<{ mensaje: string; sala: Sala }>("/salas", {
        method: "POST",
        body: datos
    });
}

export async function actualizarSala(id: number, datos: Partial<DatosSala>) {
    return api<{ mensaje: string; sala: Sala }>(`/salas/${id}`, {
        method: "PATCH",
        body: datos
    });
}

export async function eliminarSala(id: number) {
    return api<{ mensaje: string }>(`/salas/${id}`, { method: "DELETE" });
}

/* ---------- Equipamiento ---------- */
export async function obtenerEquipamiento(): Promise<Equipo[]> {
    return api<Equipo[]>("/equipamiento");
}

export async function crearEquipo(datos: DatosEquipo) {
    return api<{ mensaje: string }>("/equipamiento", { method: "POST", body: datos });
}

export async function actualizarEquipo(id: number, datos: Partial<DatosEquipo>) {
    return api<{ mensaje: string }>(`/equipamiento/${id}`, { method: "PATCH", body: datos });
}

export async function eliminarEquipo(id: number) {
    return api<{ mensaje: string }>(`/equipamiento/${id}`, { method: "DELETE" });
}

/* ---------- Reservas de sala ---------- */
export async function crearReservaSala(datos: DatosReservaSala) {
    return api<{ mensaje: string; reserva: ReservaSala }>("/reservas-sala", { method: "POST", body: datos });
}

export async function obtenerMisReservasSala(): Promise<ReservaSala[]> {
    return api<ReservaSala[]>("/reservas-sala/mias");
}

export async function obtenerTodasLasReservasSala(): Promise<ReservaSala[]> {
    return api<ReservaSala[]>("/reservas-sala");
}

export async function cancelarReservaSala(id: number) {
    return api<{ mensaje: string }>(`/reservas-sala/${id}/cancelar`, { method: "PATCH" });
}
