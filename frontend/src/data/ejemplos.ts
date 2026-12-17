// DATOS DE EJEMPLO para las vistas previas (agrupaciones, salas, espacios y eventos).
// Cuando estos módulos se conecten al backend, esta información vendrá de la base de datos.

export interface Agrupacion {
    id: number;
    nombre: string;
    genero: string;
    integrantes: number;
    descripcion: string;
    icono: string;
}

export interface Sala {
    id: number;
    nombre: string;
    precioHora: number;
    capacidad: number;
    descripcion: string;
    equipamiento: string[];
    icono: string;
}

export interface EspacioEvento {
    id: number;
    nombre: string;
    capacidad: number;
    ubicacion: string;
    precio: number;
    caracteristicas: string[];
    icono: string;
}

export interface EventoEjemplo {
    id: number;
    nombre: string;
    fecha: string;
    espacio: string;
    agrupaciones: string[];
    descripcion: string;
}

export const AGRUPACIONES: Agrupacion[] = [
    { id: 1, nombre: "Eclipse", genero: "Rock alternativo", integrantes: 4, icono: "🎸",
      descripcion: "Agrupación de músicos apasionados por los sonidos del rock." },
    { id: 2, nombre: "Ruido Norte", genero: "Rock / Pop", integrantes: 5, icono: "🥁",
      descripcion: "Combina diferentes estilos para crear su propio sonido." },
    { id: 3, nombre: "Alma Acústica", genero: "Acústico", integrantes: 3, icono: "🪕",
      descripcion: "Música en formato acústico para eventos y presentaciones especiales." },
    { id: 4, nombre: "Raíces Andinas", genero: "Folklore", integrantes: 6, icono: "🪈",
      descripcion: "Charango, quena y zampoña con arreglos modernos del folklore." },
    { id: 5, nombre: "Jazz Nocturno", genero: "Jazz", integrantes: 4, icono: "🎷",
      descripcion: "Cuarteto de jazz y blues para noches tranquilas." },
    { id: 6, nombre: "Ritmo Latino", genero: "Cumbia", integrantes: 7, icono: "🪇",
      descripcion: "Orquesta de cumbia y ritmos tropicales para bailar toda la noche." }
];

export const SALAS: Sala[] = [
    { id: 1, nombre: "Sala Rock", precioHora: 60, capacidad: 8, icono: "🎸",
      descripcion: "Ideal para bandas eléctricas: buen volumen y aislamiento.",
      equipamiento: ["Batería", "2 amplificadores de guitarra", "Amplificador de bajo", "3 micrófonos"] },
    { id: 2, nombre: "Sala Acústica", precioHora: 40, capacidad: 5, icono: "🪕",
      descripcion: "Espacio íntimo para ensayos acústicos y de voces.",
      equipamiento: ["Piano digital", "2 micrófonos", "Sillas y atriles"] },
    { id: 3, nombre: "Sala Pro", precioHora: 90, capacidad: 12, icono: "🎛️",
      descripcion: "La más amplia: para agrupaciones grandes y grabaciones simples.",
      equipamiento: ["Batería", "Consola de sonido", "4 micrófonos", "Teclado", "Parlantes de monitoreo"] }
];

export const ESPACIOS: EspacioEvento[] = [
    { id: 1, nombre: "Patio Cultural", capacidad: 120, ubicacion: "Patio abierto de la sede", precio: 800, icono: "🌿",
      caracteristicas: ["Al aire libre", "Escenario pequeño", "Iluminación básica"] },
    { id: 2, nombre: "Salón Escenario", capacidad: 250, ubicacion: "Planta principal de la sede", precio: 1500, icono: "🎤",
      caracteristicas: ["Techado", "Escenario amplio", "Sistema de sonido", "Camerinos"] },
    { id: 3, nombre: "Terraza Lounge", capacidad: 80, ubicacion: "Terraza superior de la sede", precio: 600, icono: "🌆",
      caracteristicas: ["Semicubierta", "Ambiente íntimo", "Ideal para formato acústico"] }
];

export const EVENTOS: EventoEjemplo[] = [
    { id: 1, nombre: "Noche de Rock Independiente", fecha: "2026-12-12", espacio: "Salón Escenario",
      agrupaciones: ["Eclipse", "Ruido Norte"], descripcion: "Una noche con las bandas locales de rock." },
    { id: 2, nombre: "Festival Folklore Joven", fecha: "2026-12-19", espacio: "Patio Cultural",
      agrupaciones: ["Raíces Andinas"], descripcion: "Música andina con nuevas generaciones." },
    { id: 3, nombre: "Tarde Acústica", fecha: "2027-01-09", espacio: "Terraza Lounge",
      agrupaciones: ["Alma Acústica", "Jazz Nocturno"], descripcion: "Formato íntimo para disfrutar al atardecer." }
];
