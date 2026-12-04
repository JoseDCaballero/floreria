import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerRamo } from "@/lib/db";
import { FLOR_POR_ID, LISTON_POR_ID, PAPEL_POR_ID, describirFlores } from "@/lib/flores";
import { RamoSVG } from "@/components/RamoSVG";
import { fechaBonita } from "@/components/TarjetaRamo";

async function Detalle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  const ramo = Number.isInteger(n) && n > 0 ? await obtenerRamo(n) : null;
  if (!ramo) notFound();

  // conteo por flor y color
  const conteo = new Map<string, { tipo: string; color: string; n: number }>();
  for (const f of ramo.flores) {
    const k = `${f.tipo}:${f.color}`;
    conteo.set(k, { tipo: f.tipo, color: f.color, n: (conteo.get(k)?.n ?? 0) + 1 });
  }

  return (
    <div className="detalle">
      <RamoSVG flores={ramo.flores} papel={ramo.papel} liston={ramo.liston} className="detalle-svg" titulo={ramo.nombre} />
      <div className="detalle-info">
        <p className="numero">Ramo #{ramo.id}</p>
        <h1>{ramo.nombre}</h1>
        <p>
          Armado por <strong>{ramo.autor}</strong> el {fechaBonita(ramo.creado_en)}
        </p>
        {(ramo.para || ramo.mensaje) && (
          <blockquote className="tarjetita">
            {ramo.para && <p className="para">Para {ramo.para}:</p>}
            {ramo.mensaje && <p>{ramo.mensaje}</p>}
          </blockquote>
        )}
        <h3>Lleva</h3>
        <ul className="lista-flores">
          {[...conteo.values()].map((c) => (
            <li key={`${c.tipo}${c.color}`}>{describirFlores(c.tipo, FLOR_POR_ID[c.tipo]?.colores.length > 1 ? c.color : null, c.n)}</li>
          ))}
        </ul>
        <p>
          Papel {PAPEL_POR_ID[ramo.papel]?.nombre.toLowerCase()} con listón {LISTON_POR_ID[ramo.liston]?.nombre.toLowerCase()}.
        </p>
        {ramo.pedido && ramo.estrellas !== null && (
          <p className="calificacion">
            Pedido de {ramo.pedido.cliente} para {ramo.pedido.ocasion}: <span className="estrellas-texto">{"★".repeat(ramo.estrellas)}{"☆".repeat(3 - ramo.estrellas)}</span>
          </p>
        )}
        <div className="acciones">
          <Link href="/" className="boton">Armar uno nuevo</Link>
          <Link href="/galeria" className="boton secundario">Galería</Link>
        </div>
      </div>
    </div>
  );
}

export default function PaginaRamo(props: PageProps<"/ramo/[id]">) {
  return (
    <div className="pagina">
      <Suspense fallback={<p className="stats">Buscando el ramo…</p>}>
        <Detalle params={props.params} />
      </Suspense>
    </div>
  );
}
