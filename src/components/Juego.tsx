"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { FlorIcono } from "./FlorSVG";
import { RamoSVG } from "./RamoSVG";
import {
  FLORES, FLOR_POR_ID, LIENZO, LISTONES, MAX_FLORES, PAPELES,
} from "@/lib/flores";
import { ETIQUETAS_CALIFICACION, nombreRamo, type FlorColocada, type Ramo } from "@/lib/tipos";

let contador = 0;
const nuevoUid = () => `u${Date.now().toString(36)}${(contador++).toString(36)}`;
const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Reparte n flores en forma de domo (ángulo dorado). */
function posicionesDomo(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / n);
    const a = i * 2.39996 + 0.6;
    return {
      x: Math.round(limitar(200 + Math.cos(a) * r * 118, LIENZO.minX, LIENZO.maxX)),
      y: Math.round(limitar(185 + Math.sin(a) * r * 92, LIENZO.minY, LIENZO.maxY)),
    };
  });
}

/** Flor nueva en una posición al azar dentro del ramo. */
function crearFlor(tipo: string, color: string): FlorColocada {
  return {
    uid: nuevoUid(),
    tipo,
    color,
    x: Math.round(limitar(200 + (Math.random() - 0.5) * 200, LIENZO.minX, LIENZO.maxX)),
    y: Math.round(limitar(130 + Math.random() * 150, LIENZO.minY, LIENZO.maxY)),
    rot: Math.round((Math.random() - 0.5) * 30),
    escala: 1.15,
  };
}

function Estrellas({ n }: { n: number }) {
  return (
    <span className="estrellas" aria-label={`${n} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= n ? "llena" : ""}>★</span>
      ))}
    </span>
  );
}

/** Selector de 1 a 5 estrellas. */
function Calificar({ valor, onChange }: { valor: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const mostrado = hover || valor;
  return (
    <div className="calificar">
      <div className="calificar-estrellas" role="radiogroup" aria-label="Calificación del ramo" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={valor === i}
            aria-label={`${i} estrella${i > 1 ? "s" : ""}: ${ETIQUETAS_CALIFICACION[i]}`}
            className={i <= mostrado ? "llena" : ""}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(0)}
            onClick={() => onChange(i)}
          >
            ★
          </button>
        ))}
      </div>
      <p className="calificar-etiqueta">{mostrado ? ETIQUETAS_CALIFICACION[mostrado] : "Toca las estrellas"}</p>
    </div>
  );
}

export default function Juego() {
  const [flores, setFlores] = useState<FlorColocada[]>([]);
  const [papel, setPapel] = useState("kraft");
  const [liston, setListon] = useState("rojo");
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [colorElegido, setColorElegido] = useState<Record<string, string>>({});
  const [dato, setDato] = useState<string | null>(null);

  const [calificacion, setCalificacion] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardado, setGuardado] = useState<Ramo | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const arrastre = useRef<{ uid: string; dx: number; dy: number } | null>(null);

  const flor = flores.find((f) => f.uid === seleccion) ?? null;
  const actualizar = useCallback((uid: string, cambios: Partial<FlorColocada>) => {
    setFlores((fs) => fs.map((f) => (f.uid === uid ? { ...f, ...cambios } : f)));
  }, []);

  function agregar(tipo: string, color?: string) {
    if (flores.length >= MAX_FLORES) {
      setError(`¡Ya no caben más! El máximo es ${MAX_FLORES} flores.`);
      return;
    }
    const f = crearFlor(tipo, color ?? colorElegido[tipo] ?? FLOR_POR_ID[tipo].colores[0].id);
    setFlores((fs) => [...fs, f]);
    setSeleccion(f.uid);
    setDato(`${FLOR_POR_ID[tipo].nombre}: ${FLOR_POR_ID[tipo].dato}`);
    setError(null);
  }

  function elegirColor(tipo: string, color: string) {
    setColorElegido((m) => ({ ...m, [tipo]: color }));
    if (flor && flor.tipo === tipo) actualizar(flor.uid, { color });
  }

  // --- arrastrar flores ---
  const aSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return { x: 0, y: 0 };
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  function alTomarFlor(e: RPointerEvent<SVGGElement>, uid: string) {
    e.preventDefault();
    const f = flores.find((x) => x.uid === uid);
    if (!f) return;
    const p = aSvg(e.clientX, e.clientY);
    arrastre.current = { uid, dx: f.x - p.x, dy: f.y - p.y };
    setSeleccion(uid);
    // traer al frente
    setFlores((fs) => [...fs.filter((x) => x.uid !== uid), f]);
  }

  useEffect(() => {
    function mover(e: PointerEvent) {
      const a = arrastre.current;
      if (!a) return;
      const p = aSvg(e.clientX, e.clientY);
      actualizar(a.uid, {
        x: Math.round(limitar(p.x + a.dx, LIENZO.minX, LIENZO.maxX)),
        y: Math.round(limitar(p.y + a.dy, LIENZO.minY, LIENZO.maxY)),
      });
    }
    function soltar() {
      arrastre.current = null;
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, [actualizar]);

  // Suprimir/Backspace borra la flor seleccionada
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if ((e.key === "Delete" || e.key === "Backspace") && seleccion) {
        setFlores((fs) => fs.filter((f) => f.uid !== seleccion));
        setSeleccion(null);
      }
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [seleccion]);

  function quitar() {
    if (!seleccion) return;
    setFlores((fs) => fs.filter((f) => f.uid !== seleccion));
    setSeleccion(null);
  }
  function duplicar() {
    if (!flor || flores.length >= MAX_FLORES) return;
    const copia = { ...flor, uid: nuevoUid(), x: limitar(flor.x + 22, LIENZO.minX, LIENZO.maxX), y: limitar(flor.y + 14, LIENZO.minY, LIENZO.maxY) };
    setFlores((fs) => [...fs, copia]);
    setSeleccion(copia.uid);
  }
  function alFondo() {
    if (!flor) return;
    setFlores((fs) => [flor, ...fs.filter((f) => f.uid !== flor.uid)]);
  }
  function acomodar() {
    const pos = posicionesDomo(flores.length);
    // las flores más grandes/altas al centro
    setFlores((fs) => fs.map((f, i) => ({ ...f, ...pos[i] })));
  }
  function sorprendeme() {
    const n = 8 + Math.floor(Math.random() * 7);
    const principales = FLORES.filter((f) => !f.relleno).sort(() => Math.random() - 0.5).slice(0, 3);
    const tipos = Array.from({ length: n }, (_, i) => {
      if (i % 5 === 4) return FLOR_POR_ID[Math.random() < 0.5 ? "nube" : "eucalipto"];
      return principales[i % principales.length];
    });
    const colores = Object.fromEntries(principales.map((f) => [f.id, f.colores[Math.floor(Math.random() * f.colores.length)].id]));
    const pos = posicionesDomo(n);
    setFlores(
      tipos.map((f, i) => ({
        uid: nuevoUid(),
        tipo: f.id,
        color: colores[f.id] ?? f.colores[0].id,
        ...pos[i],
        rot: Math.round((Math.random() - 0.5) * 30),
        escala: Math.round((1.0 + Math.random() * 0.35) * 100) / 100,
      }))
    );
    setPapel(PAPELES[Math.floor(Math.random() * PAPELES.length)].id);
    setListon(LISTONES[Math.floor(Math.random() * LISTONES.length)].id);
    setSeleccion(null);
  }
  function vaciar() {
    setFlores([]);
    setSeleccion(null);
  }

  async function guardar() {
    if (flores.length === 0) {
      setError("Agrega al menos una flor a tu ramo.");
      return;
    }
    if (!calificacion) {
      setError("Califica tu ramo antes de guardarlo ⭐");
      return;
    }
    setGuardando(true);
    setError(null);
    try {
      const res = await fetch("/api/ramos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ papel, liston, flores, calificacion }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo guardar");
      setGuardado(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar");
    } finally {
      setGuardando(false);
    }
  }

  function otroRamo() {
    setGuardado(null);
    setFlores([]);
    setSeleccion(null);
    setCalificacion(0);
  }

  return (
    <div className="juego">
      {/* ---------- paleta ---------- */}
      <section className="paleta" aria-label="Flores disponibles">
        <h2>Flores</h2>
        <p className="ayuda">Toca una flor para agregarla. Elige el color con los circulitos.</p>
        <div className="paleta-grid">
          {FLORES.map((f) => {
            const c = colorElegido[f.id] ?? f.colores[0].id;
            return (
              <div key={f.id} className="carta-flor">
                <button className="carta-boton" onClick={() => agregar(f.id)} title={`Agregar ${f.nombre.toLowerCase()}`}>
                  <FlorIcono tipo={f.id} color={c} size={54} />
                  <span>{f.nombre}</span>
                </button>
                {f.colores.length > 1 && (
                  <div className="muestras">
                    {f.colores.map((col) => (
                      <button
                        key={col.id}
                        className={`muestra ${col.id === c ? "activa" : ""}`}
                        style={{ background: col.hex }}
                        onClick={() => elegirColor(f.id, col.id)}
                        aria-label={`${f.nombre} ${f.genero === "f" ? col.f : col.m}`}
                        title={f.genero === "f" ? col.f : col.m}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- lienzo ---------- */}
      <section className="lienzo" aria-label="Tu ramo">
        <div className="lienzo-barra">
          <span className="contador">
            {flores.length} / {MAX_FLORES} flores
          </span>
          <div className="acciones">
            <button onClick={sorprendeme}>🎲 Sorpréndeme</button>
            <button onClick={acomodar} disabled={flores.length < 2}>✨ Acomodar</button>
            <button onClick={vaciar} disabled={!flores.length}>🗑️ Vaciar</button>
          </div>
        </div>
        <div className="lienzo-marco">
          <RamoSVG
            ref={svgRef}
            flores={flores}
            papel={papel}
            liston={liston}
            seleccion={seleccion}
            onFlorPointerDown={alTomarFlor}
            onFondoPointerDown={() => setSeleccion(null)}
            className="ramo-svg"
          />
          {flores.length === 0 && <p className="vacio">Tu ramo está vacío.<br />Elige flores de la paleta 🌷</p>}
        </div>
        {dato && <p className="dato">💡 {dato}</p>}

        {flor && (
          <div className="seleccion">
            <strong>{FLOR_POR_ID[flor.tipo].nombre}</strong>
            <label>
              Girar
              <input type="range" min={-180} max={180} value={flor.rot} onChange={(e) => actualizar(flor.uid, { rot: Number(e.target.value) })} />
            </label>
            <label>
              Tamaño
              <input type="range" min={60} max={160} value={Math.round(flor.escala * 100)} onChange={(e) => actualizar(flor.uid, { escala: Number(e.target.value) / 100 })} />
            </label>
            <div className="acciones">
              <button onClick={duplicar}>Duplicar</button>
              <button onClick={alFondo}>Mandar atrás</button>
              <button onClick={quitar} className="peligro">Quitar</button>
            </div>
          </div>
        )}
      </section>

      {/* ---------- panel ---------- */}
      <aside className="panel">
        <h3 className="primero">Papel</h3>
        <div className="colores">
          {PAPELES.map((p) => (
            <button key={p.id} className={`chip ${papel === p.id ? "activa" : ""}`} onClick={() => setPapel(p.id)} title={p.nombre}>
              <span style={{ background: p.hex }} />
              {p.nombre}
            </button>
          ))}
        </div>

        <h3>Listón</h3>
        <div className="colores">
          {LISTONES.map((p) => (
            <button key={p.id} className={`chip ${liston === p.id ? "activa" : ""}`} onClick={() => setListon(p.id)} title={p.nombre}>
              <span style={{ background: p.hex }} />
              {p.nombre}
            </button>
          ))}
        </div>

        <h3>Califica tu ramo</h3>
        <Calificar valor={calificacion} onChange={(n) => { setCalificacion(n); setError(null); }} />
        {error && <p className="error">{error}</p>}
        <button className="guardar" onClick={guardar} disabled={guardando || flores.length === 0}>
          {guardando ? "Guardando…" : "Guardar ramo 💐"}
        </button>
      </aside>

      {guardado && (
        <div className="modal-fondo" role="dialog" aria-modal="true" aria-labelledby="titulo-guardado">
          <div className="modal">
            <h2 id="titulo-guardado">¡Ramo guardado!</h2>
            <RamoSVG flores={guardado.flores} papel={guardado.papel} liston={guardado.liston} className="ramo-mini" />
            <p>
              <strong>{nombreRamo(guardado)}</strong> quedó guardado con:
            </p>
            {guardado.calificacion !== null && (
              <p className="calificacion">
                <Estrellas n={guardado.calificacion} /> <span>{ETIQUETAS_CALIFICACION[guardado.calificacion]}</span>
              </p>
            )}
            <div className="acciones">
              <Link href={`/ramo/${guardado.id}`} className="boton">Ver y compartir</Link>
              <Link href="/galeria" className="boton secundario">Galería</Link>
              <button onClick={otroRamo} className="boton secundario">Armar otro</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
