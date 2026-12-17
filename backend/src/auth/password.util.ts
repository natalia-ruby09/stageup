export type Fortaleza = "DEBIL" | "INTERMEDIA" | "FUERTE";

/**
 * Clasifica una contraseña como DEBIL, INTERMEDIA o FUERTE.
 *
 * Se cuentan 5 criterios:
 *   1. tiene minúscula   2. tiene mayúscula   3. tiene número
 *   4. tiene símbolo     5. tiene 12 o más caracteres
 *
 *  - Menos de 8 caracteres ................ DEBIL
 *  - 0 a 2 criterios ...................... DEBIL
 *  - 3 o 4 criterios ...................... INTERMEDIA
 *  - 5 criterios .......................... FUERTE
 *
 * (El frontend usa exactamente la misma regla para mostrar el indicador.)
 */
export function evaluarFortaleza(contrasena: string): Fortaleza {
    if (contrasena.length < 8) {
        return "DEBIL";
    }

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
