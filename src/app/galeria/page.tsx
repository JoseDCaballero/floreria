import { Suspense } from "react";
import Link from "next/link";
import { estadisticas, listarRamos, tipoAlmacen } from "@/lib/db";
import { TarjetaRamo } from "@/components/TarjetaRamo";

export const metadata = { title: "Galería · Florería" };

async function Lista() {
  const [ramos, stats] = await Promise.all([listarRamos(120), estadisticas()]);
  if (ramos.length === 0)
    return (
      <p className="vacio-galeria">
        Todavía no hay ramos. <Link href="/">¡Arma el primero!</Link>
      </p>
    );
  return (
    <>
      {tipoAlmacen() === "temporal" && (
        <p className="aviso-almacen">
          ⚠️ Falta conectar la base de datos: estos ramos se guardan de forma temporal y se pueden perder. En Vercel ve a
          Storage → Turso y conéctala a este proyecto.
        </p>
      )}
      <div className="stats-fila">
        <p className="stats">
          {stats.total} ramos · {stats.flores} flores usadas
        </p>
        <a href="/api/ramos/descargar" className="boton secundario" download>
          ⬇️ Descargar todos (.sqlite)
        </a>
      </div>
      <div className="galeria">
        {ramos.map((r) => (
          <TarjetaRamo key={r.id} ramo={r} />
        ))}
      </div>
    </>
  );
}

export default function Galeria() {
  return (
    <div className="pagina">
      <h1>Galería de ramos</h1>
      <Suspense fallback={<p className="stats">Cortando flores…</p>}>
        <Lista />
      </Suspense>
    </div>
  );
}
