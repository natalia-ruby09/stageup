export interface Musico {
    id_musico: number;
    id_usuario: number;
    nombre: string;
    apellido: string;
    instrumento: string;
    genero_musical: string;
    nivel_experiencia: string;
    numero_presentaciones: number;
    disponibilidad: string | null;
    descripcion: string | null;
    // Solo lo ven clientes, administradores y el propio músico
    telefono: string | null;
}

export const NIVELES: { valor: string; etiqueta: string }[] = [
    { valor: "PRINCIPIANTE", etiqueta: "Principiante" },
    { valor: "INTERMEDIO", etiqueta: "Intermedio" },
    { valor: "AVANZADO", etiqueta: "Avanzado" },
    { valor: "PROFESIONAL", etiqueta: "Profesional" }
];

export function etiquetaNivel(valor: string): string {
    return NIVELES.find((n) => n.valor === valor)?.etiqueta || valor;
}

export function iniciales(nombre: string, apellido: string): string {
    return `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase();
}

// Sugerencias para los campos de texto (se puede escribir cualquier otro valor)
export const INSTRUMENTOS_SUGERIDOS = [
    "Guitarra", "Bajo", "Batería", "Teclado", "Piano", "Voz", "Violín",
    "Saxofón", "Trompeta", "Charango", "Zampoña", "Quena"
];

export const GENEROS_SUGERIDOS = [
    "Rock", "Pop", "Folklore", "Jazz", "Cumbia", "Reggae",
    "Metal", "Electrónica", "Clásica", "Blues"
];
