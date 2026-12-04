import { Suspense } from "react";
import Link from "next/link";
import { estadisticas, listarRamos } from "@/lib/db";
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
      <p className="stats">
        {stats.total} ramos · {stats.flores} flores usadas
      </p>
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
