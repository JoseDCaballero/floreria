import { guardarRamo, listarRamos } from "@/lib/db";
import { FLOR_POR_ID, LIENZO, LISTON_POR_ID, MAX_FLORES, PAPEL_POR_ID } from "@/lib/flores";
import { revisarPedido } from "@/lib/pedidos";
import type { FlorColocada, Pedido, RamoNuevo } from "@/lib/tipos";

const texto = (v: unknown, max: number, porDefecto = "") =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : porDefecto;
const num = (v: unknown, min: number, max: number, porDefecto: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : porDefecto;

function validarFlores(v: unknown): FlorColocada[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_FLORES) return null;
  const out: FlorColocada[] = [];
  for (const [i, f] of v.entries()) {
    const flor = FLOR_POR_ID[f?.tipo];
    if (!flor) return null;
    const color = flor.colores.some((c) => c.id === f.color) ? f.color : flor.colores[0].id;
    out.push({
      uid: `f${i}`,
      tipo: flor.id,
      color,
      x: Math.round(num(f.x, LIENZO.minX, LIENZO.maxX, 200)),
      y: Math.round(num(f.y, LIENZO.minY, LIENZO.maxY, 200)),
      rot: Math.round(num(f.rot, -180, 180, 0)),
      escala: Math.round(num(f.escala, 0.6, 1.6, 1) * 100) / 100,
    });
  }
  return out;
}

function validarPedido(v: unknown): Pedido | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Pedido;
  if (!Array.isArray(p.requisitos) || p.requisitos.length === 0 || p.requisitos.length > 5) return null;
  if (!PAPEL_POR_ID[p.papel]) return null;
  const requisitos = p.requisitos
    .filter((r) => FLOR_POR_ID[r?.tipo])
    .map((r) => ({
      tipo: r.tipo,
      color: FLOR_POR_ID[r.tipo].colores.some((c) => c.id === r.color) ? r.color : null,
      cantidad: Math.round(num(r.cantidad, 1, 10, 1)),
    }));
  if (requisitos.length === 0) return null;
  return { cliente: texto(p.cliente, 40, "Cliente"), ocasion: texto(p.ocasion, 60, ""), papel: p.papel, requisitos };
}

export async function GET() {
  return Response.json(await listarRamos(100));
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "JSON inválido" }, { status: 400 });
  }

  const flores = validarFlores(body.flores);
  if (!flores) return Response.json({ error: `El ramo debe tener entre 1 y ${MAX_FLORES} flores válidas.` }, { status: 400 });

  const papel = PAPEL_POR_ID[body.papel as string] ? (body.papel as string) : "kraft";
  const liston = LISTON_POR_ID[body.liston as string] ? (body.liston as string) : "rojo";
  const pedido = validarPedido(body.pedido);

  const nuevo: RamoNuevo = {
    nombre: texto(body.nombre, 60, "Ramo sin nombre"),
    autor: texto(body.autor, 40, "Anónimo"),
    para: texto(body.para, 40),
    mensaje: texto(body.mensaje, 280),
    papel,
    liston,
    flores,
    pedido,
    // el puntaje se calcula en el servidor para que no se pueda hacer trampa
    estrellas: pedido ? revisarPedido(pedido, flores, papel).estrellas : null,
  };

  const ramo = await guardarRamo(nuevo);
  return Response.json(ramo, { status: 201 });
}
