import Link from "next/link";
import { RamoSVG } from "./RamoSVG";
import { estrellasTexto, nombreRamo, type Ramo } from "@/lib/tipos";

export function fechaBonita(iso: string) {
  const d = new Date(iso.replace(" ", "T") + "Z");
  return d.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Mexico_City" });
}

export function TarjetaRamo({ ramo }: { ramo: Ramo }) {
  return (
    <Link href={`/ramo/${ramo.id}`} className="tarjeta">
      <RamoSVG flores={ramo.flores} papel={ramo.papel} liston={ramo.liston} className="tarjeta-svg" titulo={nombreRamo(ramo)} />
      <div className="tarjeta-texto">
        <strong>{nombreRamo(ramo)}</strong>
        {ramo.calificacion !== null ? (
          <span className="estrellas-texto" aria-label={`${ramo.calificacion} de 5 estrellas`}>{estrellasTexto(ramo.calificacion)}</span>
        ) : (
          <span className="sin-calificar">Sin calificar</span>
        )}
        <small>
          {ramo.total} flores · {fechaBonita(ramo.creado_en)}
        </small>
      </div>
    </Link>
  );
}
