export type FlorColocada = {
  uid: string; // id único dentro del ramo
  tipo: string; // id de la flor en el catálogo (rosa, jazmin, …)
  color: string; // id de la variante de color
  x: number; // posición de la cabeza de la flor dentro del lienzo (0-400)
  y: number; // (0-500)
  rot: number; // grados
  escala: number; // 0.6 – 1.6
};

export type RamoNuevo = {
  papel: string;
  liston: string;
  flores: FlorColocada[];
  calificacion: number; // 1 – 5 estrellas
};

export type Ramo = Omit<RamoNuevo, "calificacion"> & {
  calificacion: number | null; // ramos guardados antes de existir la calificación no la tienen
  id: number;
  nombre: string; // solo ramos viejos traen nombre; si no, se muestra "Ramo #id"
  total: number;
  creado_en: string;
};

export const ETIQUETAS_CALIFICACION = ["", "Meh", "Bonito", "Muy bonito", "Precioso", "¡Obra maestra!"];

export const nombreRamo = (r: Pick<Ramo, "id" | "nombre">) => r.nombre || `Ramo #${r.id}`;

export const estrellasTexto = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
