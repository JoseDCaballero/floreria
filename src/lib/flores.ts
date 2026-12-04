// Catálogo de flores, colores de papel y listones. Se usa tanto en el cliente como en el servidor.

export type ColorFlor = {
  id: string;
  hex: string; // color principal
  sombra: string; // tono más oscuro para detalles
  // nombre del color según género y número de la flor
  m: string;
  f: string;
  mp: string;
  fp: string;
};

export type Flor = {
  id: string;
  nombre: string;
  plural: string;
  genero: "m" | "f";
  dato: string; // dato curioso que se muestra en el juego
  colores: ColorFlor[];
  relleno?: boolean; // follaje/relleno: no penaliza en los pedidos
};

const C = {
  rojo: { id: "rojo", hex: "#d62839", sombra: "#8f1726", m: "rojo", f: "roja", mp: "rojos", fp: "rojas" },
  rosa: { id: "rosa", hex: "#f39ab9", sombra: "#d0587f", m: "rosa", f: "rosa", mp: "rosas", fp: "rosas" },
  blanco: { id: "blanco", hex: "#fdfaf3", sombra: "#d9cfbd", m: "blanco", f: "blanca", mp: "blancos", fp: "blancas" },
  amarillo: { id: "amarillo", hex: "#f9d342", sombra: "#d39a12", m: "amarillo", f: "amarilla", mp: "amarillos", fp: "amarillas" },
  naranja: { id: "naranja", hex: "#f5872a", sombra: "#bf5410", m: "naranja", f: "naranja", mp: "naranjas", fp: "naranjas" },
  morado: { id: "morado", hex: "#8e5bc2", sombra: "#563084", m: "morado", f: "morada", mp: "morados", fp: "moradas" },
  azul: { id: "azul", hex: "#7ea6e6", sombra: "#3f69b0", m: "azul", f: "azul", mp: "azules", fp: "azules" },
  coral: { id: "coral", hex: "#ff8f7a", sombra: "#d9583f", m: "coral", f: "coral", mp: "corales", fp: "corales" },
  lila: { id: "lila", hex: "#b78fe0", sombra: "#7c55aa", m: "lila", f: "lila", mp: "lilas", fp: "lilas" },
  verde: { id: "verde", hex: "#8fb39a", sombra: "#4f7a5d", m: "verde", f: "verde", mp: "verdes", fp: "verdes" },
} satisfies Record<string, ColorFlor>;

export const FLORES: Flor[] = [
  { id: "rosa", nombre: "Rosa", plural: "Rosas", genero: "f", dato: "La flor clásica del amor; cada color tiene su propio significado.", colores: [C.rojo, C.rosa, C.blanco, C.amarillo] },
  { id: "jazmin", nombre: "Jazmín", plural: "Jazmines", genero: "m", dato: "Sus florecitas blancas perfuman sobre todo al anochecer.", colores: [C.blanco] },
  { id: "clavel", nombre: "Clavel", plural: "Claveles", genero: "m", dato: "Sus pétalos rizados duran hasta tres semanas en agua.", colores: [C.rojo, C.rosa, C.blanco] },
  { id: "margarita", nombre: "Margarita", plural: "Margaritas", genero: "f", dato: "En realidad es un racimo de cientos de flores diminutas.", colores: [C.blanco] },
  { id: "girasol", nombre: "Girasol", plural: "Girasoles", genero: "m", dato: "De joven sigue al sol de este a oeste durante el día.", colores: [C.amarillo] },
  { id: "tulipan", nombre: "Tulipán", plural: "Tulipanes", genero: "m", dato: "Sigue creciendo dentro del florero aun después de cortado.", colores: [C.rojo, C.amarillo, C.morado, C.rosa] },
  { id: "lirio", nombre: "Lirio", plural: "Lirios", genero: "m", dato: "Sus seis pétalos en estrella llenan un cuarto de aroma.", colores: [C.blanco, C.naranja, C.rosa] },
  { id: "gerbera", nombre: "Gerbera", plural: "Gerberas", genero: "f", dato: "Prima de la margarita, famosa por sus colores intensos.", colores: [C.naranja, C.rosa, C.amarillo, C.rojo] },
  { id: "peonia", nombre: "Peonía", plural: "Peonías", genero: "f", dato: "Puede vivir más de cien años en el mismo jardín.", colores: [C.rosa, C.coral, C.blanco] },
  { id: "cempasuchil", nombre: "Cempasúchil", plural: "Cempasúchiles", genero: "m", dato: "Flor mexicana que guía a las almas en el Día de Muertos.", colores: [C.naranja, C.amarillo] },
  { id: "orquidea", nombre: "Orquídea", plural: "Orquídeas", genero: "f", dato: "México tiene más de 1,200 especies de orquídeas.", colores: [C.morado, C.blanco, C.rosa] },
  { id: "hortensia", nombre: "Hortensia", plural: "Hortensias", genero: "f", dato: "El color depende de la acidez de la tierra donde crece.", colores: [C.azul, C.lila, C.rosa] },
  { id: "lavanda", nombre: "Lavanda", plural: "Lavandas", genero: "f", dato: "Su aroma se usa desde la antigüedad para relajar.", colores: [C.lila] },
  { id: "dalia", nombre: "Dalia", plural: "Dalias", genero: "f", dato: "Es la flor nacional de México.", colores: [C.rojo, C.morado, C.rosa, C.amarillo] },
  { id: "nube", nombre: "Nube", plural: "Nubes", genero: "f", dato: "También llamada paniculata: el relleno favorito de los floristas.", colores: [C.blanco], relleno: true },
  { id: "eucalipto", nombre: "Eucalipto", plural: "Eucaliptos", genero: "m", dato: "Follaje aromático que le da frescura a cualquier ramo.", colores: [C.verde], relleno: true },
];

export const FLOR_POR_ID: Record<string, Flor> = Object.fromEntries(FLORES.map((f) => [f.id, f]));

export function colorDe(tipo: string, color: string): ColorFlor {
  const flor = FLOR_POR_ID[tipo];
  return flor?.colores.find((c) => c.id === color) ?? flor?.colores[0] ?? C.rojo;
}

/** "3 rosas rojas", "1 clavel blanco", "2 margaritas" */
export function describirFlores(tipo: string, color: string | null, cantidad: number) {
  const flor = FLOR_POR_ID[tipo];
  if (!flor) return `${cantidad} flores`;
  const plural = cantidad !== 1;
  const nombre = (plural ? flor.plural : flor.nombre).toLowerCase();
  if (!color || flor.colores.length === 1) return `${cantidad} ${nombre}`;
  const c = colorDe(tipo, color);
  const adj = flor.genero === "f" ? (plural ? c.fp : c.f) : plural ? c.mp : c.m;
  return `${cantidad} ${nombre} ${adj}`;
}

export type Papel = { id: string; nombre: string; hex: string };
export const PAPELES: Papel[] = [
  { id: "kraft", nombre: "Kraft", hex: "#c9a27a" },
  { id: "rosa", nombre: "Rosa", hex: "#f6c1d0" },
  { id: "crema", nombre: "Crema", hex: "#f3ecdd" },
  { id: "lila", nombre: "Lila", hex: "#cdb8e8" },
  { id: "cielo", nombre: "Azul cielo", hex: "#a9c8ea" },
  { id: "salvia", nombre: "Verde salvia", hex: "#b4cdaa" },
  { id: "amarillo", nombre: "Amarillo", hex: "#f5dc86" },
  { id: "negro", nombre: "Negro", hex: "#34303a" },
];

export const LISTONES: Papel[] = [
  { id: "rojo", nombre: "Rojo", hex: "#c81d3a" },
  { id: "rosa", nombre: "Rosa", hex: "#ee7aa3" },
  { id: "dorado", nombre: "Dorado", hex: "#d9a930" },
  { id: "blanco", nombre: "Blanco", hex: "#faf8f2" },
  { id: "verde", nombre: "Verde", hex: "#3d7a4e" },
  { id: "morado", nombre: "Morado", hex: "#6b3fa0" },
  { id: "negro", nombre: "Negro", hex: "#222026" },
];

export const PAPEL_POR_ID = Object.fromEntries(PAPELES.map((p) => [p.id, p]));
export const LISTON_POR_ID = Object.fromEntries(LISTONES.map((p) => [p.id, p]));

// Límites del lienzo (coordenadas del SVG)
export const LIENZO = { ancho: 400, alto: 520, minX: 60, maxX: 340, minY: 70, maxY: 300 };
export const MAX_FLORES = 40;

/** Mezcla un color hex hacia negro (t<0) o blanco (t>0). */
export function tono(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  const objetivo = t < 0 ? 0 : 255;
  const k = Math.abs(t);
  const mix = (v: number) => Math.round(v + (objetivo - v) * k);
  return `#${((1 << 24) | (mix(r) << 16) | (mix(g) << 8) | mix(b)).toString(16).slice(1)}`;
}
