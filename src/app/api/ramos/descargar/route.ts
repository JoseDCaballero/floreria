import { createClient } from "@libsql/client";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { todasLasFilas } from "@/lib/db";

const ESQUEMA_EXPORTADO = `
  CREATE TABLE ramos (
    id           INTEGER PRIMARY KEY,
    nombre       TEXT    NOT NULL DEFAULT '',
    papel        TEXT    NOT NULL,
    liston       TEXT    NOT NULL,
    flores       TEXT    NOT NULL,   -- JSON con cada flor y su posición
    total        INTEGER NOT NULL,   -- número de flores
    calificacion INTEGER,            -- 1 a 5 estrellas
    creado_en    TEXT    NOT NULL
  )`;

/** Descarga un archivo .sqlite con TODOS los ramos guardados. */
export async function GET() {
  const filas = await todasLasFilas();

  // Se arma un archivo SQLite nuevo en la carpeta temporal y se envía.
  const archivo = path.join(os.tmpdir(), `floreria-${Date.now()}-${Math.random().toString(36).slice(2)}.sqlite`);
  const db = createClient({ url: `file:${archivo}` });
  try {
    await db.execute(ESQUEMA_EXPORTADO);
    if (filas.length) {
      await db.batch(
        filas.map((f) => ({
          sql: `INSERT INTO ramos (id, nombre, papel, liston, flores, total, calificacion, creado_en)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [f.id, f.nombre, f.papel, f.liston, f.flores, f.total, f.calificacion, f.creado_en],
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
