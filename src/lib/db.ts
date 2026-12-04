import "server-only";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import type { Ramo, RamoNuevo } from "./tipos";

// Ruta del archivo .sqlite donde se guardan TODOS los ramos.
// En producción se puede apuntar a un volumen persistente con DATABASE_PATH.
const DB_PATH =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "floreria.sqlite");

let db: Database.Database | null = null;

function getDb() {
  if (db) return db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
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
    );
    CREATE INDEX IF NOT EXISTS idx_ramos_creado ON ramos (creado_en DESC);
  `);
  return db;
}

type Fila = {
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
    ...f,
    flores: JSON.parse(f.flores),
    pedido: f.pedido ? JSON.parse(f.pedido) : null,
  };
}

export function guardarRamo(r: RamoNuevo): Ramo {
  const info = getDb()
    .prepare(
      `INSERT INTO ramos (nombre, autor, para, mensaje, papel, liston, flores, total, pedido, estrellas)
       VALUES (@nombre, @autor, @para, @mensaje, @papel, @liston, @flores, @total, @pedido, @estrellas)`
    )
    .run({
      ...r,
      flores: JSON.stringify(r.flores),
      total: r.flores.length,
      pedido: r.pedido ? JSON.stringify(r.pedido) : null,
      estrellas: r.estrellas ?? null,
    });
  return obtenerRamoSync(Number(info.lastInsertRowid))!;
}

function obtenerRamoSync(id: number): Ramo | null {
  const f = getDb().prepare("SELECT * FROM ramos WHERE id = ?").get(id) as Fila | undefined;
  return f ? aRamo(f) : null;
}

export async function obtenerRamo(id: number) {
  await connection();
  return obtenerRamoSync(id);
}

export async function listarRamos(limite = 60, offset = 0) {
  await connection();
  const filas = getDb()
    .prepare("SELECT * FROM ramos ORDER BY id DESC LIMIT ? OFFSET ?")
    .all(limite, offset) as Fila[];
  return filas.map(aRamo);
}

export async function estadisticas() {
  await connection();
  const d = getDb();
  const { total } = d.prepare("SELECT COUNT(*) AS total FROM ramos").get() as { total: number };
  const { flores } = d
    .prepare("SELECT COALESCE(SUM(total), 0) AS flores FROM ramos")
    .get() as { flores: number };
  return { total, flores };
}
