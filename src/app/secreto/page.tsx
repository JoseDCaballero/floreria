import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { estadisticasCompletas, listarRamos } from "@/lib/db";
import { FLOR_POR_ID, LISTON_POR_ID, PAPEL_POR_ID, describirFlores } from "@/lib/flores";
import { ETIQUETAS_CALIFICACION, estrellasTexto, nombreRamo } from "@/lib/tipos";
import { RamoSVG } from "@/components/RamoSVG";
import { FlorIcono } from "@/components/FlorSVG";

// Página oculta: no aparece en el menú ni en buscadores.
export const metadata: Metadata = { title: "🤫 Secreto · Florería", robots: { index: false, follow: false } };

const POR_PAGINA = 48;

function fechaHora(iso: string) {
  return new Date(iso.replace(" ", "T") + "Z").toLocaleString("es-MX", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Mexico_City",
  });
}

async function Resumen() {
  const s = await estadisticasCompletas();
  const max = s.porFlor[0]?.n ?? 1;
  const maxCal = Math.max(1, ...s.porCalificacion.map((c) => c.n));
  return (
    <section className="secreto-resumen">
      <div className="cifras">
        <div><strong>{s.ramos}</strong><span>ramos</span></div>
        <div><strong>{s.flores}</strong><span>flores usadas</span></div>
        <div>
          <strong>{s.promedio === null ? "—" : s.promedio.toFixed(1)} <small className="estrellas-texto">★</small></strong>
          <span>calificación promedio</span>
        </div>
        <div>
          <strong>{s.porCalificacion[4].n}</strong>
          <span>obras maestras ★★★★★</span>
        </div>
      </div>
      <div className="secreto-columnas">
        <div className="caja">
          <h3>Flores más usadas</h3>
          {s.porFlor.length === 0 && <p className="stats">Aún no hay flores.</p>}
          <ul className="barras">
            {s.porFlor.map((f) => (
              <li key={f.tipo}>
                <FlorIcono tipo={f.tipo} color={FLOR_POR_ID[f.tipo]?.colores[0].id ?? ""} size={26} />
                <span className="barra-nombre">{FLOR_POR_ID[f.tipo]?.nombre ?? f.tipo}</span>
                <span className="barra"><span style={{ width: `${(f.n / max) * 100}%` }} /></span>
                <span className="barra-n">{f.n}</span>
                <span className="barra-prom" title="Calificación promedio de los ramos que la usan">
                  {f.promedio === null ? "—" : `${f.promedio.toFixed(1)}★`}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="caja">
          <h3>Calificaciones</h3>
          <ul className="barras calificaciones">
            {[...s.porCalificacion].reverse().map((c) => (
              <li key={c.c}>
                <span className="estrellas-texto">{estrellasTexto(c.c)}</span>
                <span className="barra"><span style={{ width: `${(c.n / maxCal) * 100}%` }} /></span>
                <span className="barra-n">{c.n}</span>
              </li>
            ))}
          </ul>
          {s.ramos > s.calificados && <p className="stats">{s.ramos - s.calificados} sin calificar (de antes)</p>}
        </div>
      </div>
    </section>
  );
}

async function Lista({ searchParams }: { searchParams: Promise<{ pagina?: string | string[] }> }) {
  const sp = await searchParams;
  const pagina = Math.max(1, Number(Array.isArray(sp.pagina) ? sp.pagina[0] : sp.pagina) || 1);
  const ramos = await listarRamos(POR_PAGINA + 1, (pagina - 1) * POR_PAGINA);
  const hayMas = ramos.length > POR_PAGINA;
  const visibles = ramos.slice(0, POR_PAGINA);

  if (visibles.length === 0) return <p className="vacio-galeria">No hay ramos en esta página.</p>;

  return (
    <>
      <div className="secreto-lista">
        {visibles.map((r) => {
          const conteo = new Map<string, { tipo: string; color: string; n: number }>();
          for (const f of r.flores) {
            const k = `${f.tipo}:${f.color}`;
            conteo.set(k, { tipo: f.tipo, color: f.color, n: (conteo.get(k)?.n ?? 0) + 1 });
          }
          return (
            <article key={r.id} className="secreto-ramo">
              <Link href={`/ramo/${r.id}`} className="secreto-svg">
                <RamoSVG flores={r.flores} papel={r.papel} liston={r.liston} titulo={nombreRamo(r)} />
              </Link>
              <div className="secreto-datos">
                <p className="numero">#{r.id} · {fechaHora(r.creado_en)}</p>
                <h3><Link href={`/ramo/${r.id}`}>{nombreRamo(r)}</Link></h3>
                {r.calificacion !== null ? (
                  <p>
                    <span className="estrellas-texto">{estrellasTexto(r.calificacion)}</span> {ETIQUETAS_CALIFICACION[r.calificacion]}
                  </p>
                ) : (
                  <p className="sin-calificar">Sin calificar</p>
                )}
                <p className="secreto-flores">
                  {[...conteo.values()]
                    .map((c) => describirFlores(c.tipo, FLOR_POR_ID[c.tipo]?.colores.length > 1 ? c.color : null, c.n))
                    .join(", ")}
                </p>
                <p className="stats">
                  Papel {PAPEL_POR_ID[r.papel]?.nombre.toLowerCase()} · listón {LISTON_POR_ID[r.liston]?.nombre.toLowerCase()} · {r.total} flores
                </p>
              </div>
            </article>
          );
        })}
      </div>
      <nav className="paginas">
        {pagina > 1 ? <Link className="boton secundario" href={`/secreto?pagina=${pagina - 1}`}>← Más nuevos</Link> : <span />}
        <span className="stats">Página {pagina}</span>
        {hayMas ? <Link className="boton secundario" href={`/secreto?pagina=${pagina + 1}`}>Más viejos →</Link> : <span />}
      </nav>
    </>
  );
}

export default function Secreto(props: PageProps<"/secreto">) {
  return (
    <div className="pagina secreto">
      <div className="stats-fila">
        <h1>🤫 Todos los ramos</h1>
        <a href="/api/ramos/descargar" className="boton secundario" download>⬇️ Descargar .sqlite</a>
      </div>
      <Suspense fallback={<p className="stats">Contando flores…</p>}>
        <Resumen />
      </Suspense>
      <Suspense fallback={<p className="stats">Sacando ramos del refrigerador…</p>}>
        <Lista searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
