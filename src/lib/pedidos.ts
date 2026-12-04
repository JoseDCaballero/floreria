import { FLORES, FLOR_POR_ID, PAPELES } from "./flores";
import type { FlorColocada, Pedido } from "./tipos";

const CLIENTES = [
  "Doña Lupita", "Don Ernesto", "Valeria", "Mateo", "La abuela Chayo", "Sofía y Diego",
  "El profe Ramírez", "Ximena", "Toño", "Camila", "Doña Rosario", "Santiago",
];
const OCASIONES = [
  "un aniversario", "un cumpleaños", "pedir perdón", "una graduación", "el Día de las Madres",
  "una primera cita", "una boda", "decir gracias", "alegrar a alguien enfermo", "un 14 de febrero",
];

const azar = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

export function generarPedido(): Pedido {
  const disponibles = FLORES.filter((f) => !f.relleno);
  const n = 2 + Math.floor(Math.random() * 2); // 2 o 3 tipos de flor
  const elegidas = [...disponibles].sort(() => Math.random() - 0.5).slice(0, n);
  return {
    cliente: azar(CLIENTES),
    ocasion: azar(OCASIONES),
    papel: azar(PAPELES).id,
    requisitos: elegidas.map((f) => ({
      tipo: f.id,
      color: f.colores.length > 1 ? azar(f.colores).id : null,
      cantidad: 1 + Math.floor(Math.random() * 5),
    })),
  };
}

export type Revision = {
  lineas: { tiene: number; quiere: number; ok: boolean }[];
  papelOk: boolean;
  sobrantes: number; // flores que nadie pidió (sin contar relleno)
  puntaje: number; // 0 – 1
  estrellas: number; // 0 – 3
};

export function revisarPedido(pedido: Pedido, flores: FlorColocada[], papel: string): Revision {
  const usadas = new Set<string>();
  const lineas = pedido.requisitos.map((r) => {
    const coinciden = flores.filter((f) => f.tipo === r.tipo && (!r.color || f.color === r.color));
    coinciden.forEach((f) => usadas.add(f.uid));
    return { tiene: coinciden.length, quiere: r.cantidad, ok: coinciden.length === r.cantidad };
  });
  const sobrantes = flores.filter((f) => !usadas.has(f.uid) && !FLOR_POR_ID[f.tipo]?.relleno).length;
  const papelOk = papel === pedido.papel;

  const partes = lineas.map((l) => Math.max(0, 1 - Math.abs(l.tiene - l.quiere) / l.quiere));
  partes.push(papelOk ? 1 : 0);
  const base = partes.reduce((a, b) => a + b, 0) / partes.length;
  const puntaje = Math.max(0, base - sobrantes * 0.06);
  const estrellas = puntaje >= 0.97 ? 3 : puntaje >= 0.75 ? 2 : puntaje >= 0.45 ? 1 : 0;
  return { lineas, papelOk, sobrantes, puntaje, estrellas };
}
