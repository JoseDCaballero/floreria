export type FlorColocada = {
  uid: string; // id único dentro del ramo
  tipo: string; // id de la flor en el catálogo (rosa, jazmin, …)
  color: string; // id de la variante de color
  x: number; // posición de la cabeza de la flor dentro del lienzo (0-400)
  y: number; // (0-500)
  rot: number; // grados
  escala: number; // 0.6 – 1.6
};

export type RequisitoPedido = { tipo: string; color: string | null; cantidad: number };

export type Pedido = {
  cliente: string;
  ocasion: string;
  requisitos: RequisitoPedido[];
  papel: string;
};

export type RamoNuevo = {
  nombre: string;
  autor: string;
  para: string;
  mensaje: string;
  papel: string;
  liston: string;
  flores: FlorColocada[];
  pedido: Pedido | null;
  estrellas: number | null;
};

export type Ramo = RamoNuevo & { id: number; total: number; creado_en: string };
