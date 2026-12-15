// Marco de los carruseles de Instagram/Facebook (1080x1350, 4:5): mismo estilo que los shorts 3D.
// Cada diapositiva = un cuadro de la composicion. La ilustracion 3D ocupa todo el fondo y el
// texto va encima: titulo arriba, texto abajo, @ y numero de diapositiva al pie.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import canal from "../../shorts/canal.json";
import { ANTON, Fuentes, INTER, K } from "../shorts/marco";

export const CW = 1080;
export const CH = 1350;

export type DiapoDef = {
  tipo: "portada" | "normal" | "cta";
  /** Texto principal. **palabra** = resaltada en el color de la diapositiva. */
  titulo: string;
  /** Texto secundario (normal: el cuerpo; portada/cta: la linea de abajo). */
  texto?: string;
  /** Linea extra pequeña (ej. fuente). */
  nota?: string;
  /** Color de resaltado. */
  color?: string;
  /** Ilustracion 3D de fondo (debe dejar libre la zona del texto). */
  Ilus: React.FC;
};

export type CarruselDef = { id: string; nombre: string; diapos: DiapoDef[] };

/** Convierte "a **b** c" en spans con la parte resaltada. */
export const rico = (s: string, color: string) =>
  s.split("**").map((p, i) =>
    i % 2 ? (
      <span key={i} style={{ color }}>
        {p}
      </span>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    ),
  );

const borde = { WebkitTextStroke: "10px #04090b", paintOrder: "stroke fill" as const, textShadow: "0 10px 34px rgba(0,0,0,0.6)" };

const Pie: React.FC<{ n: number; total: number }> = ({ n, total }) => (
  <div style={{ position: "absolute", left: 56, right: 56, bottom: 38, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 28, color: "rgba(244,247,242,0.85)", background: "rgba(4,12,14,0.5)", padding: "8px 20px", borderRadius: 999 }}>
      {canal.handle}
    </span>
    <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 30, color: "#061317", background: K.lima, padding: "6px 20px", borderRadius: 999 }}>
      {n}/{total}
    </span>
  </div>
);

const Diapositiva: React.FC<{ d: DiapoDef; n: number; total: number }> = ({ d, n, total }) => {
  const c = d.color ?? K.lima;
  const I = d.Ilus;
  return (
    <AbsoluteFill style={{ background: K.fondo }}>
      <I />
      {/* sombras para que el texto se lea sobre el 3D */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,12,14,0.85) 0%, rgba(4,12,14,0) 30%, rgba(4,12,14,0) 62%, rgba(4,12,14,0.92) 86%)" }} />
      {d.tipo === "portada" ? (
        <>
          <div style={{ position: "absolute", top: 70, left: 50, right: 50, textAlign: "center", fontFamily: ANTON, fontSize: 132, lineHeight: 1.02, textTransform: "uppercase", color: K.tinta, ...borde }}>
            {rico(d.titulo, c)}
          </div>
          {d.texto ? (
            <div style={{ position: "absolute", bottom: 210, left: 60, right: 60, textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 58, color: K.tinta, ...borde, WebkitTextStroke: "8px #04090b" }}>
              {rico(d.texto, c)}
            </div>
          ) : null}
          <div style={{ position: "absolute", bottom: 110, right: 56, fontFamily: INTER, fontWeight: 900, fontSize: 44, color: "#061317", background: c, padding: "14px 34px", borderRadius: 999, boxShadow: `0 0 40px ${c}88` }}>
            👉 Desliza
          </div>
        </>
      ) : d.tipo === "cta" ? (
        <>
          <div style={{ position: "absolute", top: 90, left: 60, right: 60, textAlign: "center", fontFamily: ANTON, fontSize: 112, lineHeight: 1.05, textTransform: "uppercase", color: K.tinta, ...borde }}>
            {rico(d.titulo, c)}
          </div>
          {d.texto ? (
            <div style={{ position: "absolute", bottom: 150, left: 70, right: 70, textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 46, lineHeight: 1.2, color: K.tinta, ...borde, WebkitTextStroke: "7px #04090b" }}>
              {rico(d.texto, c)}
            </div>
          ) : null}
          {d.nota ? (
            <div style={{ position: "absolute", bottom: 108, left: 80, right: 80, textAlign: "center", fontFamily: INTER, fontWeight: 600, fontSize: 26, lineHeight: 1.3, color: K.suave }}>
              {d.nota}
            </div>
          ) : null}
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 70, left: 56, right: 56, textAlign: "center", fontFamily: ANTON, fontSize: 92, lineHeight: 1.05, textTransform: "uppercase", color: K.tinta, ...borde }}>
            {rico(d.titulo, c)}
          </div>
          {d.texto ? (
            <div style={{ position: "absolute", bottom: 120, left: 70, right: 70, textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 44, lineHeight: 1.25, color: K.tinta, textShadow: "0 3px 14px rgba(0,0,0,0.9)" }}>
              {rico(d.texto, c)}
            </div>
          ) : null}
        </>
      )}
      <Pie n={n} total={total} />
    </AbsoluteFill>
  );
};

export const CarruselVista: React.FC<{ c: CarruselDef }> = ({ c }) => {
  const f = Math.min(useCurrentFrame(), c.diapos.length - 1);
  return (
    <AbsoluteFill>
      <Fuentes />
      <Diapositiva d={c.diapos[f]} n={f + 1} total={c.diapos.length} />
    </AbsoluteFill>
  );
};
