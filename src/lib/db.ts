import "server-only";
import { createClient, type Client, type InValue } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import type { Ramo, RamoNuevo } from "./tipos";

/*
 * ¿Dónde se guardan los ramos?
 * - En Vercel: en una base SQLite de Turso (variables TURSO_DATABASE_URL y TURSO_AUTH_TOKEN,
 *   que la integración de Turso en Vercel crea sola).
 * - En tu computadora o en Docker: en el archivo data/floreria.sqlite (o DATABASE_PATH).
 * - En Vercel SIN Turso: en /tmp (temporal, se borra; solo para que el juego no truene).
 */
function destino() {
  if (process.env.TURSO_DATABASE_URL) {
    return { url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN, tipo: "turso" as const };
  }
  const archivo = process.env.DATABASE_PATH
    ?? (process.env.VERCEL ? "/tmp/floreria.sqlite" : path.join(process.cwd(), "data", "floreria.sqlite"));
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  return { url: `file:${archivo}`, archivo, tipo: process.env.VERCEL ? ("temporal" as const) : ("archivo" as const) };
}

export const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS ramos (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre       TEXT    NOT NULL DEFAULT '',
    autor        TEXT    NOT NULL DEFAULT '',   -- ya no se usa (versiones anteriores)
    para         TEXT    NOT NULL DEFAULT '',   -- ya no se usa
    mensaje      TEXT    NOT NULL DEFAULT '',   -- ya no se usa
    papel        TEXT    NOT NULL,
    liston       TEXT    NOT NULL,
    flores       TEXT    NOT NULL,              -- JSON con cada flor y su posición
    total        INTEGER NOT NULL,              -- número de flores
    pedido       TEXT,                          -- ya no se usa
    estrellas    INTEGER,                       -- ya no se usa
    calificacion INTEGER CHECK (calificacion BETWEEN 1 AND 5), -- 1 a 5 estrellas
    creado_en    TEXT    NOT NULL DEFAULT (datetime('now'))
  )`;

let listo: Promise<Client> | null = null;

function getDb() {
  listo ??= (async () => {
    const d = destino();
    if (d.tipo === "temporal") {
      console.warn("[florería] Sin TURSO_DATABASE_URL: los ramos se guardan en /tmp y se perderán. Conecta Turso en Vercel → Storage.");
    }
    const c = createClient({ url: d.url, authToken: "authToken" in d ? d.authToken : undefined });
    await c.execute(ESQUEMA);
    // migración: bases creadas antes de que existiera la calificación
    const cols = await c.execute("PRAGMA table_info(ramos)");
    if (!cols.rows.some((r) => r.name === "calificacion")) {
      await c.execute("ALTER TABLE ramos ADD COLUMN calificacion INTEGER CHECK (calificacion BETWEEN 1 AND 5)");
    }
    await c.execute("CREATE INDEX IF NOT EXISTS idx_ramos_creado ON ramos (creado_en DESC)");
    return c;
  })().catch((e) => {
    listo = null; // reintentar en la siguiente petición
    throw e;
  });
  return listo;
}

export function tipoAlmacen() {
  if (process.env.TURSO_DATABASE_URL) return "turso";
  return process.env.VERCEL ? "temporal" : "archivo";
}

export type Fila = {
  id: number;
  nombre: string;
  autor: string;
  para: string;
  mensaje: string;
  papel: string;
  liston: string;
  flores: string;
  total: number;
  pedido: string | null;
  estrellas: number | null;
  calificacion: number | null;
  creado_en: string;
};

function aRamo(f: Fila): Ramo {
  return {
    id: Number(f.id),
    nombre: f.nombre === "Ramo sin nombre" ? "" : f.nombre,
    papel: f.papel,
    liston: f.liston,
    flores: JSON.parse(f.flores),
    total: Number(f.total),
    calificacion: f.calificacion === null ? null : Number(f.calificacion),
    creado_en: f.creado_en,
  };
}

export async function guardarRamo(r: RamoNuevo): Promise<Ramo> {
  const db = await getDb();
  const res = await db.execute({
    // nombre se manda vacío a propósito: en tablas creadas por versiones anteriores es NOT NULL sin default
    sql: `INSERT INTO ramos (nombre, papel, liston, flores, total, calificacion) VALUES ('', ?, ?, ?, ?, ?) RETURNING *`,
    args: [r.papel, r.liston, JSON.stringify(r.flores), r.flores.length, r.calificacion] satisfies InValue[],
  });
  return aRamo(res.rows[0] as unknown as Fila);
}

export async function obtenerRamo(id: number) {
  await connection();
  const db = await getDb();
  const res = await db.execute({ sql: "SELECT * FROM ramos WHERE id = ?", args: [id] });
  return res.rows[0] ? aRamo(res.rows[0] as unknown as Fila) : null;
}

export async function listarRamos(limite = 60, offset = 0) {
  await connection();
  const db = await getDb();
  const res = await db.execute({ sql: "SELECT * FROM ramos ORDER BY id DESC LIMIT ? OFFSET ?", args: [limite, offset] });
  return res.rows.map((f) => aRamo(f as unknown as Fila));
}

/** Todas las filas tal cual están en la base (para exportar). */
export async function todasLasFilas() {
  await connection();
  const db = await getDb();
  const res = await db.execute("SELECT * FROM ramos ORDER BY id");
  return res.rows as unknown as Fila[];
}

export async function estadisticas() {
  await connection();
  const db = await getDb();
  const res = await db.execute("SELECT COUNT(*) AS total, COALESCE(SUM(total), 0) AS flores FROM ramos");
  const f = res.rows[0];
  return { total: Number(f.total), flores: Number(f.flores) };
}

/** Números para la pantalla secreta. */
export async function estadisticasCompletas() {
  await connection();
  const db = await getDb();
  const [gen, dist, flores] = await Promise.all([
    db.execute(`SELECT COUNT(*) AS ramos, COALESCE(SUM(total), 0) AS flores,
                       COUNT(calificacion) AS calificados, AVG(calificacion) AS promedio
                FROM ramos`),
    db.execute(`SELECT calificacion AS c, COUNT(*) AS n FROM ramos WHERE calificacion IS NOT NULL GROUP BY calificacion`),
    db.execute(`SELECT json_extract(j.value, '$.tipo') AS tipo, COUNT(*) AS n,
                       AVG(ramos.calificacion) AS promedio
                FROM ramos, json_each(ramos.flores) AS j
                GROUP BY tipo ORDER BY n DESC`),
  ]);
  const g = gen.rows[0];
  const porCalificacion = [1, 2, 3, 4, 5].map((c) => ({
    c,
    n: Number(dist.rows.find((r) => Number(r.c) === c)?.n ?? 0),
  }));
  return {
    ramos: Number(g.ramos),
    flores: Number(g.flores),
    calificados: Number(g.calificados),
    promedio: g.promedio === null ? null : Number(g.promedio),
    porCalificacion,
    porFlor: flores.rows.map((r) => ({
      tipo: String(r.tipo),
      n: Number(r.n),
      promedio: r.promedio === null ? null : Number(r.promedio),
    })),
  };
}
