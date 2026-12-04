import Link from "next/link";
import { RamoSVG } from "./RamoSVG";
import type { Ramo } from "@/lib/tipos";

export function fechaBonita(iso: string) {
  const d = new Date(iso.replace(" ", "T") + "Z");
  return d.toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Mexico_City" });
}

export function TarjetaRamo({ ramo }: { ramo: Ramo }) {
  return (
    <Link href={`/ramo/${ramo.id}`} className="tarjeta">
      <RamoSVG flores={ramo.flores} papel={ramo.papel} liston={ramo.liston} className="tarjeta-svg" titulo={ramo.nombre} />
      <div className="tarjeta-texto">
        <strong>{ramo.nombre}</strong>
        <span>
          por {ramo.autor}
          {ramo.para ? ` · para ${ramo.para}` : ""}
        </span>
        <small>
          {ramo.total} flores · {fechaBonita(ramo.creado_en)}
          {ramo.estrellas !== null ? ` · ${"★".repeat(ramo.estrellas)}${"☆".repeat(3 - ramo.estrellas)}` : ""}
        </small>
      </div>
    </Link>
  );
}
