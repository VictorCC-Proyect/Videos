// Short: ¿Qué pasa si duermes 5 horas y entrenas?
// Fuentes: Lamon et al. 2021 (Physiol Rep); Craven et al. 2022 (Sports Med).
import React from "react";
import { AbsoluteFill } from "remotion";
import { PlanoDef } from "../fisio/motor";
import { EscenaComentarios } from "./cierre";
import { K, ShortDef } from "./marco";

// BORRADOR: escenas vacías, se reemplazan por escenas 3D.
const Vacia: React.FC<{ textos: string[] }> = () => <AbsoluteFill />;

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿Cuántas <span style={{ color: K.lima }}>horas</span> duermes?</>}
    escribe="Duermo…"
    ideas={["MENOS DE 6", "6 A 7", "8 O MÁS"]}
  />
);

const T = [
  "Entrenas duro, pero duermes cinco horas… y tu músculo lo nota.",
  "Mientras duermes es cuando tu músculo se **repara** y **crece**: ahí continúa la síntesis de proteína que activaste al entrenar.",
  "En el sueño profundo sale el pulso más grande del día de **hormona del crecimiento**.",
  "Con una sola noche sin dormir, la síntesis de proteína bajó un **dieciocho por ciento**.",
  "Además subió el **cortisol** y bajó la **testosterona**: un ambiente que rompe músculo en vez de construirlo.",
  "Y en el gym rindes menos: dormir poco bajó el rendimiento en promedio un **siete por ciento**, en fuerza, potencia y resistencia.",
  "Lo ideal es dormir de **siete a nueve horas**. Y si un día no puedes, entrena por la **mañana**: ahí el efecto es menor.",
  "¿Cuántas horas duermes tú? **Escríbelo en los comentarios**.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const DORMIR5: ShortDef = {
  id: "Short-Dormir5",
  titulo: "¿Qué pasa si duermes 5 horas y entrenas?",
  planos: ESCENAS.map((Escena, i) => ({ id: `dormir5-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
