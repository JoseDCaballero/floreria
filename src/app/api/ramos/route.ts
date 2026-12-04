import { guardarRamo, listarRamos } from "@/lib/db";
import { FLOR_POR_ID, LIENZO, LISTON_POR_ID, MAX_FLORES, PAPEL_POR_ID } from "@/lib/flores";
import type { FlorColocada, RamoNuevo } from "@/lib/tipos";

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

  const calificacion = body.calificacion;
  if (typeof calificacion !== "number" || !Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
    return Response.json({ error: "Califica tu ramo con 1 a 5 estrellas antes de guardarlo." }, { status: 400 });
  }

  const nuevo: RamoNuevo = {
    papel: PAPEL_POR_ID[body.papel as string] ? (body.papel as string) : "kraft",
    liston: LISTON_POR_ID[body.liston as string] ? (body.liston as string) : "rojo",
    flores,
    calificacion,
  };

  const ramo = await guardarRamo(nuevo);
  return Response.json(ramo, { status: 201 });
}
