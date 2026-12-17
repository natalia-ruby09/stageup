// Ayudas para contactar a un músico o a una banda por teléfono / WhatsApp

// Deja solo los dígitos: "+591 7000 0101" -> "59170000101"
function digitos(telefono: string): string {
    return telefono.replace(/\D/g, "");
}

// Número en formato internacional para WhatsApp. Un celular boliviano de 8 dígitos (empieza con 6 o 7) recibe el 591
export function numeroInternacional(telefono: string): string {
    const d = digitos(telefono);
    if (d.length === 8 && /^[67]/.test(d)) return `591${d}`;
    return d.replace(/^00/, "");
}

export function enlaceWhatsApp(telefono: string, mensaje?: string): string {
    const texto = mensaje ? `?text=${encodeURIComponent(mensaje)}` : "";
    return `https://wa.me/${numeroInternacional(telefono)}${texto}`;
}

export function enlaceLlamada(telefono: string): string {
    return `tel:+${numeroInternacional(telefono)}`;
}
