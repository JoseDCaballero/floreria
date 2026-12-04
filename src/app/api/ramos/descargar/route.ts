import { createClient } from "@libsql/client";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { ESQUEMA, todasLasFilas } from "@/lib/db";

/** Descarga un archivo .sqlite con TODOS los ramos guardados. */
export async function GET() {
  const filas = await todasLasFilas();

  // Se arma un archivo SQLite nuevo en la carpeta temporal y se envía.
  const archivo = path.join(os.tmpdir(), `floreria-${Date.now()}-${Math.random().toString(36).slice(2)}.sqlite`);
  const db = createClient({ url: `file:${archivo}` });
  try {
    await db.execute(ESQUEMA);
    if (filas.length) {
      await db.batch(
        filas.map((f) => ({
          sql: `INSERT INTO ramos (id, nombre, autor, para, mensaje, papel, liston, flores, total, pedido, estrellas, creado_en)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [f.id, f.nombre, f.autor, f.para, f.mensaje, f.papel, f.liston, f.flores, f.total, f.pedido, f.estrellas, f.creado_en],
        })),
        "write"
      );
    }
    db.close();
    const bytes = await fs.readFile(archivo);
    const fecha = new Date().toISOString().slice(0, 10);
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/vnd.sqlite3",
        "Content-Disposition": `attachment; filename="floreria-${fecha}.sqlite"`,
        "Cache-Control": "no-store",
      },
    });
  } finally {
    db.close();
    await fs.rm(archivo, { force: true });
    await fs.rm(`${archivo}-journal`, { force: true });
  }
}
