import type { ReactNode } from "react";
import { colorDe, tono, type ColorFlor } from "@/lib/flores";

// Pseudo-aleatorio determinista para que cada flor se dibuje siempre igual.
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function anillo(n: number, dist: number, forma: (k: number) => ReactNode, giro = 0) {
  return Array.from({ length: n }, (_, k) => (
    <g key={k} transform={`rotate(${(k * 360) / n + giro}) translate(0 ${-dist})`}>
      {forma(k)}
    </g>
  ));
}

function volante(n: number, rExt: number, rInt: number, semilla = 0) {
  const pts: string[] = [];
  for (let k = 0; k < n * 2; k++) {
    const a = (k * Math.PI) / n;
    const r = k % 2 === 0 ? rExt - rnd(k + semilla) * 3 : rInt + rnd(k * 3 + semilla) * 2;
    pts.push(`${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`);
  }
  return pts.join(" ");
}

const puntiaguda = (largo: number, ancho: number) =>
  `M0,${largo / 2} Q${-ancho},0 0,${-largo / 2} Q${ancho},0 0,${largo / 2}Z`;

const DIBUJOS: Record<string, (c: ColorFlor) => ReactNode> = {
  rosa: (c) => (
    <>
      {anillo(5, 12, () => <ellipse rx={14} ry={16} fill={c.hex} stroke={c.sombra} strokeWidth={1.2} />, 18)}
      <circle r={17} fill={tono(c.hex, -0.06)} stroke={c.sombra} strokeWidth={1.2} />
      <path
        d="M1,-1 a3,3 0 1,1 -4,3 a7,7 0 1,1 11,-4 a11,11 0 1,1 -18,-5 M-12,9 q8,8 18,1"
        fill="none"
        stroke={c.sombra}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </>
  ),
  jazmin: (c) => (
    <>
      <path d="M-14,-4 q-8,-10 -16,-6 q6,8 16,6z M14,-10 q10,-6 16,0 q-8,6 -16,0z" fill="#5f9a4e" />
      {[
        [-11, -6, 0],
        [10, -11, 20],
        [2, 9, 40],
      ].map(([x, y, g], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${g})`}>
          {anillo(5, 7, () => <ellipse rx={4.2} ry={8} fill={c.hex} stroke={c.sombra} strokeWidth={0.9} />)}
          <circle r={2.4} fill="#f2d46b" />
        </g>
      ))}
      <ellipse cx={-2} cy={-20} rx={2.6} ry={5} fill="#f6e7ea" stroke={c.sombra} strokeWidth={0.8} />
      <ellipse cx={16} cy={8} rx={2.6} ry={5} transform="rotate(30 16 8)" fill="#f6e7ea" stroke={c.sombra} strokeWidth={0.8} />
    </>
  ),
  clavel: (c) => (
    <>
      <polygon points={volante(26, 27, 21, 1)} fill={c.hex} stroke={c.sombra} strokeWidth={1.2} strokeLinejoin="round" />
      <polygon points={volante(20, 20, 14, 2)} fill={tono(c.hex, -0.08)} stroke={c.sombra} strokeWidth={1} strokeLinejoin="round" />
      <polygon points={volante(13, 12, 6, 3)} fill={tono(c.hex, -0.16)} stroke={c.sombra} strokeWidth={1} strokeLinejoin="round" />
    </>
  ),
  margarita: (c) => (
    <>
      {anillo(18, 15, () => <ellipse rx={4.6} ry={13} fill={c.hex} stroke={c.sombra} strokeWidth={0.9} />)}
      <circle r={9} fill="#f4c430" stroke="#c98d0e" strokeWidth={1.2} />
      {anillo(8, 4.5, () => <circle r={1.1} fill="#c98d0e" />)}
    </>
  ),
  girasol: (c) => (
    <>
      {anillo(20, 25, () => <path d={puntiaguda(22, 7)} fill={c.sombra} />, 9)}
      {anillo(20, 24, () => <path d={puntiaguda(22, 7)} fill={c.hex} stroke={c.sombra} strokeWidth={0.8} />)}
      <circle r={15} fill="#6b3e1f" />
      <circle r={11} fill="#4a2a14" />
      {Array.from({ length: 22 }, (_, k) => {
        const a = k * 2.4;
        const r = Math.sqrt(k) * 2.2;
        return <circle key={k} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={1} fill="#8a5a2b" />;
      })}
    </>
  ),
  tulipan: (c) => (
    <>
      <path d="M0,16 Q-12,4 -8,-24 Q0,-32 8,-24 Q12,4 0,16Z" fill={c.sombra} />
      <path
        d="M0,16 Q-18,12 -17,-8 Q-17,-22 -9,-30 Q-4,-16 0,-12 Q4,-16 9,-30 Q17,-22 17,-8 Q18,12 0,16Z"
        fill={c.hex}
        stroke={c.sombra}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <path d="M0,16 Q-6,0 0,-12 Q6,0 0,16" fill="none" stroke={c.sombra} strokeWidth={1.2} />
      <path d="M-11,-4 Q-10,-18 -6,-24" fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeLinecap="round" />
    </>
  ),
  lirio: (c) => (
    <>
      {anillo(6, 15, (k) => (
        <g>
          <path d={puntiaguda(32, 10)} fill={k % 2 ? c.hex : tono(c.hex, -0.05)} stroke={c.sombra} strokeWidth={1} />
          <path d="M0,12 L0,-10" stroke={c.sombra} strokeWidth={0.9} />
          <circle cx={-2.5} cy={4} r={0.9} fill={c.sombra} />
          <circle cx={2.5} cy={1} r={0.9} fill={c.sombra} />
        </g>
      ), 30)}
      {anillo(6, 0, () => (
        <g>
          <line x1={0} y1={0} x2={0} y2={-14} stroke="#bfae6a" strokeWidth={1} />
          <ellipse cy={-15} rx={1.6} ry={2.6} fill="#c0541b" />
        </g>
      ))}
      <circle r={3} fill="#9fbf6a" />
    </>
  ),
  gerbera: (c) => (
    <>
      {anillo(24, 18, () => <ellipse rx={3.6} ry={12} fill={c.hex} stroke={c.sombra} strokeWidth={0.7} />)}
      {anillo(18, 11, () => <ellipse rx={2.6} ry={6.5} fill={tono(c.hex, -0.12)} />, 10)}
      <circle r={7.5} fill="#3b2a1a" />
      <circle r={4} fill="#6b4c2a" />
    </>
  ),
  peonia: (c) => (
    <>
      {anillo(8, 16, () => <circle r={11} fill={c.hex} stroke={c.sombra} strokeWidth={1} />)}
      {anillo(7, 9, () => <circle r={9} fill={tono(c.hex, 0.12)} stroke={c.sombra} strokeWidth={0.9} />, 20)}
      <circle r={8} fill={tono(c.hex, 0.22)} stroke={c.sombra} strokeWidth={0.9} />
      <path d="M-4,-2 q4,-4 8,0 M-5,3 q5,3 10,0" fill="none" stroke={c.sombra} strokeWidth={1.1} strokeLinecap="round" />
    </>
  ),
  cempasuchil: (c) => (
    <>
      <polygon points={volante(34, 28, 23, 5)} fill={c.sombra} />
      <polygon points={volante(30, 25, 19, 6)} fill={c.hex} stroke={c.sombra} strokeWidth={0.8} strokeLinejoin="round" />
      <polygon points={volante(24, 18, 12, 7)} fill={tono(c.hex, 0.12)} stroke={c.sombra} strokeWidth={0.8} strokeLinejoin="round" />
      <polygon points={volante(16, 11, 5, 8)} fill={c.hex} stroke={c.sombra} strokeWidth={0.8} strokeLinejoin="round" />
      <circle r={3} fill={c.sombra} />
    </>
  ),
  orquidea: (c) => (
    <>
      <ellipse cy={-17} rx={7} ry={15} fill={c.hex} stroke={c.sombra} strokeWidth={1} />
      <ellipse cy={-17} rx={7} ry={15} transform="rotate(135)" fill={c.hex} stroke={c.sombra} strokeWidth={1} />
      <ellipse cy={-17} rx={7} ry={15} transform="rotate(-135)" fill={c.hex} stroke={c.sombra} strokeWidth={1} />
      <ellipse cx={-15} cy={-3} rx={13} ry={11} transform="rotate(-15 -15 -3)" fill={tono(c.hex, 0.1)} stroke={c.sombra} strokeWidth={1} />
      <ellipse cx={15} cy={-3} rx={13} ry={11} transform="rotate(15 15 -3)" fill={tono(c.hex, 0.1)} stroke={c.sombra} strokeWidth={1} />
      <path d="M-9,4 Q-13,22 0,25 Q13,22 9,4 Q0,0 -9,4Z" fill={c.id === "blanco" ? "#d65a8a" : c.sombra} />
      <path d="M-4,8 Q0,14 4,8" fill="none" stroke="#f9d342" strokeWidth={2.2} strokeLinecap="round" />
      <ellipse cy={1} rx={3.5} ry={4.5} fill="#fff8ee" />
    </>
  ),
  hortensia: (c) => {
    const pts: [number, number][] = [[0, 0]];
    for (const [r, n] of [[10, 6], [20, 12]] as const)
      for (let k = 0; k < n; k++) pts.push([Math.cos((k / n) * 6.283 + r) * r, Math.sin((k / n) * 6.283 + r) * r]);
    return (
      <>
        <circle r={27} fill={c.sombra} opacity={0.35} />
        {pts.map(([x, y], i) => (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rnd(i) * 90).toFixed(0)})`}>
            {anillo(4, 4, () => <circle r={4.2} fill={i % 3 ? c.hex : tono(c.hex, 0.18)} stroke={c.sombra} strokeWidth={0.6} />)}
            <circle r={1.3} fill={c.sombra} />
          </g>
        ))}
      </>
    );
  },
  lavanda: (c) => (
    <>
      <line x1={0} y1={30} x2={0} y2={-34} stroke="#6f8f5a" strokeWidth={2} />
      {Array.from({ length: 12 }, (_, i) => {
        const y = 24 - i * 5.2;
        const s = 1 - i * 0.045;
        return (
          <g key={i}>
            <ellipse cx={-3.2 * s} cy={y} rx={3 * s} ry={4.4 * s} fill={i % 2 ? c.hex : c.sombra} />
            <ellipse cx={3.2 * s} cy={y - 2} rx={3 * s} ry={4.4 * s} fill={i % 2 ? c.sombra : c.hex} />
          </g>
        );
      })}
    </>
  ),
  dalia: (c) => (
    <>
      {anillo(16, 18, () => <path d={puntiaguda(20, 8)} fill={c.hex} stroke={c.sombra} strokeWidth={0.9} />)}
      {anillo(14, 12, () => <path d={puntiaguda(15, 7)} fill={tono(c.hex, -0.08)} stroke={c.sombra} strokeWidth={0.9} />, 12)}
      {anillo(10, 6, () => <path d={puntiaguda(10, 5)} fill={tono(c.hex, -0.16)} stroke={c.sombra} strokeWidth={0.8} />, 6)}
      <circle r={3} fill={c.sombra} />
    </>
  ),
  nube: (c) => {
    const pts = Array.from({ length: 30 }, (_, i) => {
      const a = rnd(i) * 6.283;
      const r = 6 + rnd(i + 40) * 24;
      return [Math.cos(a) * r, Math.sin(a) * r * 0.85 - 4] as const;
    });
    return (
      <>
        {pts.map(([x, y], i) =>
          i % 3 === 0 ? (
            <path key={`t${i}`} d={`M0,26 Q${(x / 2).toFixed(1)},${(y / 2 + 12).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`} fill="none" stroke="#7d9a68" strokeWidth={0.8} />
          ) : null
        )}
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.2 + rnd(i + 9)} fill={c.hex} stroke={c.sombra} strokeWidth={0.6} />
        ))}
      </>
    );
  },
  eucalipto: (c) => (
    <>
      <path d="M0,30 Q-4,0 2,-34" fill="none" stroke="#6b7f5f" strokeWidth={2} />
      {Array.from({ length: 7 }, (_, i) => {
        const y = 22 - i * 9;
        const lado = i % 2 ? 1 : -1;
        const r = 9 - i * 0.7;
        return (
          <circle
            key={i}
            cx={lado * (r - 1) + (i > 3 ? 1 : -1)}
            cy={y}
            r={r}
            fill={i % 2 ? c.hex : tono(c.hex, -0.08)}
            stroke={c.sombra}
            strokeWidth={0.9}
            opacity={0.95}
          />
        );
      })}
    </>
  ),
};

/** Dibuja la cabeza de una flor centrada en (0,0), de unos 60×60 unidades. */
export function FlorSVG({ tipo, color }: { tipo: string; color: string }) {
  const dibujo = DIBUJOS[tipo];
  if (!dibujo) return <circle r={20} fill="#ccc" />;
  return <>{dibujo(colorDe(tipo, color))}</>;
}

/** Miniatura independiente (para la paleta). */
export function FlorIcono({ tipo, color, size = 56 }: { tipo: string; color: string; size?: number }) {
  return (
    <svg viewBox="-36 -36 72 72" width={size} height={size} aria-hidden>
      <FlorSVG tipo={tipo} color={color} />
    </svg>
  );
}
