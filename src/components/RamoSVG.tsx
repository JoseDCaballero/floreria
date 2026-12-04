import type { PointerEvent, Ref } from "react";
import { FlorSVG } from "./FlorSVG";
import { LIENZO, LISTON_POR_ID, PAPEL_POR_ID, tono } from "@/lib/flores";
import type { FlorColocada } from "@/lib/tipos";

const NUDO = { x: 200, y: 402 };

type Props = {
  flores: FlorColocada[];
  papel: string;
  liston: string;
  seleccion?: string | null;
  onFlorPointerDown?: (e: PointerEvent<SVGGElement>, uid: string) => void;
  onFondoPointerDown?: () => void;
  ref?: Ref<SVGSVGElement>;
  className?: string;
  titulo?: string;
};

export function RamoSVG({ flores, papel, liston, seleccion, onFlorPointerDown, onFondoPointerDown, ref, className, titulo }: Props) {
  const p = PAPEL_POR_ID[papel]?.hex ?? "#c9a27a";
  const l = LISTON_POR_ID[liston]?.hex ?? "#c81d3a";
  const interactivo = Boolean(onFlorPointerDown);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${LIENZO.ancho} ${LIENZO.alto}`}
      className={className}
      role="img"
      aria-label={titulo ?? `Ramo con ${flores.length} flores`}
      style={interactivo ? { touchAction: "none", userSelect: "none" } : undefined}
    >
      <rect
        width={LIENZO.ancho}
        height={LIENZO.alto}
        fill="transparent"
        onPointerDown={onFondoPointerDown}
      />

      {/* papel trasero */}
      <path d="M200,470 L28,170 Q110,128 200,150 Q290,128 372,170 Z" fill={tono(p, 0.18)} stroke={tono(p, -0.18)} strokeWidth={2} />
      <path d="M200,470 L28,170 Q60,160 82,168 Z" fill={tono(p, -0.06)} opacity={0.6} />
      <path d="M200,470 L372,170 Q340,160 318,168 Z" fill={tono(p, -0.06)} opacity={0.6} />

      {/* hojas de fondo */}
      <g opacity={0.9}>
        {[-58, -38, -18, 18, 38, 58].map((g, i) => (
          <path
            key={g}
            d="M0,0 Q-14,-70 0,-140 Q14,-70 0,0Z"
            transform={`translate(${NUDO.x} ${NUDO.y - 60}) rotate(${g})`}
            fill={i % 2 ? "#5f9a5a" : "#4b8450"}
            stroke="#3a6b40"
            strokeWidth={1}
          />
        ))}
      </g>

      {/* tallos */}
      <g stroke="#4f8440" strokeWidth={3} fill="none" strokeLinecap="round">
        {flores.map((f) => (
          <path
            key={f.uid}
            d={`M${f.x},${f.y + 20 * f.escala} Q${(f.x + NUDO.x) / 2 + (f.x - NUDO.x) * 0.15},${(f.y + NUDO.y) / 2} ${NUDO.x + (f.x - NUDO.x) * 0.04},${NUDO.y + 30}`}
          />
        ))}
      </g>

      {/* flores */}
      {flores.map((f) => (
        <g
          key={f.uid}
          transform={`translate(${f.x} ${f.y}) rotate(${f.rot}) scale(${f.escala})`}
          onPointerDown={onFlorPointerDown ? (e) => onFlorPointerDown(e, f.uid) : undefined}
          style={interactivo ? { cursor: "grab" } : undefined}
        >
          <FlorSVG tipo={f.tipo} color={f.color} />
          {seleccion === f.uid && (
            <circle r={36} fill="none" stroke="#2b2230" strokeWidth={2 / f.escala} strokeDasharray={`${6 / f.escala} ${5 / f.escala}`} />
          )}
        </g>
      ))}

      {/* papel delantero (cono) */}
      <path d="M200,486 L86,292 Q200,330 314,292 Z" fill={p} stroke={tono(p, -0.22)} strokeWidth={2} strokeLinejoin="round" />
      <path d="M200,486 L86,292 Q130,308 168,316 Z" fill={tono(p, -0.1)} />
      <path d="M200,486 L314,292 Q290,302 262,312 Z" fill={tono(p, 0.12)} />

      {/* puntas de los tallos */}
      <g stroke="#4f8440" strokeWidth={3.5} strokeLinecap="round">
        <line x1={194} y1={480} x2={188} y2={508} />
        <line x1={200} y1={482} x2={200} y2={512} />
        <line x1={206} y1={480} x2={213} y2={507} />
      </g>

      {/* listón */}
      <g transform={`translate(${NUDO.x} ${NUDO.y})`}>
        <path d="M-58,-6 Q0,6 58,-6 L56,6 Q0,18 -56,6Z" fill={l} stroke={tono(l, -0.3)} strokeWidth={1} />
        <path d="M-4,4 Q-14,40 -28,62 L-18,64 Q-6,40 2,6Z" fill={tono(l, -0.08)} stroke={tono(l, -0.3)} strokeWidth={1} />
        <path d="M4,4 Q16,38 30,58 L20,62 Q6,40 -2,6Z" fill={l} stroke={tono(l, -0.3)} strokeWidth={1} />
        <path d="M0,0 Q-30,-30 -42,-6 Q-36,14 0,0Z" fill={l} stroke={tono(l, -0.3)} strokeWidth={1.2} />
        <path d="M0,0 Q30,-30 42,-6 Q36,14 0,0Z" fill={l} stroke={tono(l, -0.3)} strokeWidth={1.2} />
        <ellipse rx={8} ry={7} fill={tono(l, -0.12)} stroke={tono(l, -0.3)} strokeWidth={1.2} />
      </g>
    </svg>
  );
}
