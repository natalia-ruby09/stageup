export type Fortaleza = "DEBIL" | "INTERMEDIA" | "FUERTE";

// Misma regla que el backend (backend/src/auth/password.util.ts):
//  - menos de 8 caracteres o 0-2 criterios ... DÉBIL
//  - 3 o 4 criterios ......................... INTERMEDIA
//  - 5 criterios ............................. FUERTE
// Criterios: minúscula, mayúscula, número, símbolo y 12 o más caracteres.
export function evaluarFortaleza(contrasena: string): Fortaleza {
    if (contrasena.length < 8) return "DEBIL";

    const criterios = [
        /[a-z]/.test(contrasena),
        /[A-Z]/.test(contrasena),
        /\d/.test(contrasena),
        /[^A-Za-z0-9]/.test(contrasena),
        contrasena.length >= 12
    ].filter(Boolean).length;

    if (criterios <= 2) return "DEBIL";
    if (criterios <= 4) return "INTERMEDIA";
    return "FUERTE";
}
