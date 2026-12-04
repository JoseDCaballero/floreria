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
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre     TEXT    NOT NULL,
    autor      TEXT    NOT NULL DEFAULT 'Anónimo',
    para       TEXT    NOT NULL DEFAULT '',
    mensaje    TEXT    NOT NULL DEFAULT '',
    papel      TEXT    NOT NULL,
    liston     TEXT    NOT NULL,
    flores     TEXT    NOT NULL,          -- JSON con cada flor y su posición
    total      INTEGER NOT NULL,          -- número de flores
    pedido     TEXT,                      -- JSON del pedido (modo pedidos)
    estrellas  INTEGER,                   -- 0-3 si fue un pedido
    creado_en  TEXT    NOT NULL DEFAULT (datetime('now'))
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
  creado_en: string;
};

function aRamo(f: Fila): Ramo {
  return {
    id: Number(f.id),
    nombre: f.nombre,
    autor: f.autor,
    para: f.para,
    mensaje: f.mensaje,
    papel: f.papel,
    liston: f.liston,
    flores: JSON.parse(f.flores),
    total: Number(f.total),
    pedido: f.pedido ? JSON.parse(f.pedido) : null,
    estrellas: f.estrellas === null ? null : Number(f.estrellas),
    creado_en: f.creado_en,
  };
}

export async function guardarRamo(r: RamoNuevo): Promise<Ramo> {
  const db = await getDb();
  const res = await db.execute({
    sql: `INSERT INTO ramos (nombre, autor, para, mensaje, papel, liston, flores, total, pedido, estrellas)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    args: [
      r.nombre, r.autor, r.para, r.mensaje, r.papel, r.liston,
      JSON.stringify(r.flores), r.flores.length,
      r.pedido ? JSON.stringify(r.pedido) : null,
      r.estrellas ?? null,
    ] satisfies InValue[],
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
  const [gen, autores, flores] = await Promise.all([
    db.execute(`SELECT COUNT(*) AS ramos, COALESCE(SUM(total), 0) AS flores,
                       COUNT(pedido) AS pedidos, AVG(estrellas) AS promedio,
                       SUM(CASE WHEN estrellas = 3 THEN 1 ELSE 0 END) AS perfectos
                FROM ramos`),
    db.execute(`SELECT autor, COUNT(*) AS ramos FROM ramos GROUP BY autor ORDER BY ramos DESC, autor LIMIT 8`),
    db.execute(`SELECT json_extract(j.value, '$.tipo') AS tipo, COUNT(*) AS n
                FROM ramos, json_each(ramos.flores) AS j
                GROUP BY tipo ORDER BY n DESC`),
  ]);
  const g = gen.rows[0];
  return {
    ramos: Number(g.ramos),
    flores: Number(g.flores),
    pedidos: Number(g.pedidos),
    perfectos: Number(g.perfectos ?? 0),
    promedio: g.promedio === null ? null : Number(g.promedio),
    autores: autores.rows.map((r) => ({ autor: String(r.autor), ramos: Number(r.ramos) })),
    porFlor: flores.rows.map((r) => ({ tipo: String(r.tipo), n: Number(r.n) })),
  };
}
