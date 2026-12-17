import PDFDocument from "pdfkit";

export interface ColumnaPdf {
    titulo: string;
    // Ancho relativo: una columna con 2 es el doble de ancha que una con 1
    ancho: number;
}

export interface OpcionesPdf {
    titulo: string;
    subtitulo?: string;
    generadoPor: string;
    columnas: ColumnaPdf[];
    filas: string[][];
    horizontal?: boolean;
    // Líneas de resumen que se muestran al final (totales, etc.)
    resumen?: string[];
}

const VIOLETA = "#5b21b6";
const GRIS_TEXTO = "#2a2236";
const GRIS_SUAVE = "#f3effa";
const ALTO_FILA = 22;

// Dibuja un reporte en PDF con una tabla que continúa en otra hoja cuando no cabe.
export function generarReportePdf(op: OpcionesPdf): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: "A4",
            layout: op.horizontal ? "landscape" : "portrait",
            margin: 40,
            bufferPages: true,
            info: { Title: op.titulo, Author: "StageUp", Creator: "StageUp" }
        });

        const trozos: Buffer[] = [];
        doc.on("data", (t: Buffer) => trozos.push(t));
        doc.on("end", () => resolve(Buffer.concat(trozos)));
        doc.on("error", reject);

        const margen = 40;
        const anchoUtil = doc.page.width - margen * 2;
        const totalRelativo = op.columnas.reduce((s, c) => s + c.ancho, 0);
        const anchos = op.columnas.map((c) => (c.ancho / totalRelativo) * anchoUtil);
        const limiteInferior = () => doc.page.height - margen - 24;

        // ---- Encabezado de la primera hoja ----
        doc.rect(0, 0, doc.page.width, 78).fill(VIOLETA);
        doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(22).text("StageUp", margen, 22);
        doc.font("Helvetica").fontSize(11).text(op.titulo, margen, 50);

        doc.fillColor(GRIS_TEXTO).fontSize(9);
        let y = 92;
        if (op.subtitulo) {
            doc.text(op.subtitulo, margen, y, { width: anchoUtil });
            y = doc.y + 2;
        }
        const fecha = new Date().toLocaleString("es-BO", { timeZone: "America/La_Paz" });
        doc.fillColor("#6b6280").text(`Generado por ${op.generadoPor} el ${fecha}`, margen, y, {
            width: anchoUtil
        });
        y = doc.y + 14;

        // ---- Fila de títulos de la tabla ----
        const dibujarTitulos = (posY: number) => {
            doc.rect(margen, posY, anchoUtil, ALTO_FILA).fill(VIOLETA);
            doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(9);
            let x = margen;
            op.columnas.forEach((c, i) => {
                doc.text(c.titulo, x + 5, posY + 7, {
                    width: anchos[i] - 10,
                    height: 12,
                    ellipsis: true,
                    lineBreak: false
                });
                x += anchos[i];
            });
            return posY + ALTO_FILA;
        };

        y = dibujarTitulos(y);

        // ---- Filas ----
        op.filas.forEach((fila, n) => {
            if (y + ALTO_FILA > limiteInferior()) {
                doc.addPage();
                y = dibujarTitulos(margen);
            }
            if (n % 2 === 0) {
                doc.rect(margen, y, anchoUtil, ALTO_FILA).fill(GRIS_SUAVE);
            }
            doc.fillColor(GRIS_TEXTO).font("Helvetica").fontSize(8.5);
            let x = margen;
            fila.forEach((valor, i) => {
                doc.text(valor, x + 5, y + 7, {
                    width: anchos[i] - 10,
                    height: 12,
                    ellipsis: true,
                    lineBreak: false
                });
                x += anchos[i];
            });
            y += ALTO_FILA;
        });

        if (op.filas.length === 0) {
            doc.fillColor("#6b6280").font("Helvetica-Oblique").fontSize(10);
            doc.text("No hay registros para mostrar.", margen + 5, y + 10);
            y += 34;
        }

        // ---- Resumen ----
        if (op.resumen && op.resumen.length > 0) {
            if (y + 20 + op.resumen.length * 14 > limiteInferior()) {
                doc.addPage();
                y = margen;
            }
            y += 14;
            doc.fillColor(VIOLETA).font("Helvetica-Bold").fontSize(10).text("Resumen", margen, y);
            y += 16;
            doc.fillColor(GRIS_TEXTO).font("Helvetica").fontSize(9);
            op.resumen.forEach((linea) => {
                doc.text(linea, margen, y, { width: anchoUtil });
                y += 14;
            });
        }

        // ---- Número de página en todas las hojas ----
        const { start, count } = doc.bufferedPageRange();
        for (let i = start; i < start + count; i++) {
            doc.switchToPage(i);
            doc.page.margins.bottom = 0; // evita que escribir en el pie cree una hoja nueva
            doc.fillColor("#6b6280").font("Helvetica").fontSize(8);
            doc.text(`StageUp · Página ${i + 1} de ${count}`, margen, doc.page.height - 30, {
                width: anchoUtil,
                align: "center",
                lineBreak: false
            });
        }

        doc.end();
    });
}

export interface OpcionesComprobante {
    titulo: string;
    codigo: string;
    estado: string;
    // Pares "etiqueta: valor" que se muestran como ficha
    datos: [string, string][];
    // Líneas de importe (la última se resalta como total)
    importes: [string, string][];
    nota?: string;
}

// Comprobante de una operación (reserva o contratación) de una sola hoja.
// Ojo: es un comprobante de RESERVA, no un recibo de pago (el sistema no registra pagos).
export function generarComprobantePdf(op: OpcionesComprobante): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: "A4",
            margin: 50,
            info: { Title: op.titulo, Author: "StageUp", Creator: "StageUp" }
        });
        const trozos: Buffer[] = [];
        doc.on("data", (t: Buffer) => trozos.push(t));
        doc.on("end", () => resolve(Buffer.concat(trozos)));
        doc.on("error", reject);

        const ancho = doc.page.width - 100;

        doc.rect(0, 0, doc.page.width, 90).fill(VIOLETA);
        doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(26).text("StageUp", 50, 24);
        doc.font("Helvetica").fontSize(12).text(op.titulo, 50, 58);

        let y = 115;
        doc.fillColor(GRIS_TEXTO).font("Helvetica-Bold").fontSize(11).text(`Código: ${op.codigo}`, 50, y);
        doc.text(`Estado: ${op.estado}`, 50, y, { width: ancho, align: "right" });
        y += 26;

        op.datos.forEach(([etiqueta, valor], i) => {
            if (i % 2 === 0) doc.rect(50, y - 4, ancho, 24).fill(GRIS_SUAVE);
            doc.fillColor("#6b6280").font("Helvetica").fontSize(9).text(etiqueta, 58, y + 2, { width: 150 });
            doc.fillColor(GRIS_TEXTO).font("Helvetica-Bold").fontSize(10).text(valor, 210, y + 1, { width: ancho - 170 });
            y += 24;
        });

        y += 14;
        op.importes.forEach(([etiqueta, valor], i) => {
            const ultimo = i === op.importes.length - 1;
            doc.fillColor(ultimo ? VIOLETA : GRIS_TEXTO)
                .font(ultimo ? "Helvetica-Bold" : "Helvetica")
                .fontSize(ultimo ? 14 : 10);
            doc.text(etiqueta, 50, y, { width: ancho - 140 });
            doc.text(valor, 50, y, { width: ancho, align: "right" });
            y += ultimo ? 24 : 18;
        });

        if (op.nota) {
            doc.fillColor("#6b6280").font("Helvetica-Oblique").fontSize(8.5).text(op.nota, 50, y + 20, { width: ancho });
        }
        const fecha = new Date().toLocaleString("es-BO", { timeZone: "America/La_Paz" });
        doc.fillColor("#6b6280").font("Helvetica").fontSize(8);
        doc.text(`Emitido el ${fecha} · StageUp`, 50, doc.page.height - 50, {
            width: ancho,
            align: "center",
            lineBreak: false
        });
        doc.end();
    });
}
