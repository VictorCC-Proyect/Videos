// Short (formato 2): ¿Qué fibras usa cada deporte?
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, tipos de fibra (Tipo I lentas/oxidativas en maratonistas; predominio rápido en velocistas), 1.2.5 (fútbol: perfil mixto).
import React from "react";
import { AbsoluteFill } from "remotion";
import { PlanoDef } from "../fisio/motor";
import { EscenaCompartir } from "./cierre";
import { K, ShortDef } from "./marco";

// BORRADOR: escenas vacías, se reemplazan por escenas 3D.
const Vacia: React.FC<{ textos: string[] }> = () => <AbsoluteFill />;

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaCompartir
    textos={textos}
    pregunta={<>¿Cuál eres tú: <span style={{ color: K.rojo }}>maratonista</span>, velocista o <span style={{ color: K.lima }}>futbolista</span>? 👇</>}
    escribe="Yo soy…"
    cta="Las Partes 1, 2 y 3 de fibras están en mi perfil"
  />
);

const T = [
  "¿Qué fibras usa cada deporte? Mira estos tres atletas.",
  "Tus músculos tienen dos tipos principales de fibras. Las **rojas** son las **lentas**, tipo uno. Las **blancas** son las **rápidas**, tipo dos.",
  "El **maratonista** tiene más fibras lentas: llenas de mitocondrias, resisten horas sin cansarse.",
  "El **velocista** y el **pesista** tienen más fibras rápidas: mucha fuerza y explosión, pero se cansan rápido.",
  "¿Y el **futbolista**? Tiene una **mezcla**: corre todo el partido, pero las jugadas se ganan en los sprints.",
  "Cuántas tienes de cada una depende mucho de tu genética, pero el entrenamiento también las adapta.",
  "¿Cuál eres tú: maratonista, velocista o futbolista? **Escríbelo** abajo. Las partes uno, dos y tres de fibras están en mi perfil.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const FIBRASDEPORTES: ShortDef = {
  id: "Short-FibrasDeportes",
  titulo: "¿Qué fibras usa cada deporte?",
  gancho: <>¿Qué <span style={{ color: K.rojo }}>fibras</span> usa cada deporte? ⚽🏃🏋️</>,
  planos: ESCENAS.map((Escena, i) => ({ id: `fibrasdeportes-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
