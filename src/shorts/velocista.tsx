// Short: Velocista vs maratonista: ¿por qué sus cuerpos son tan diferentes?
// Fuentes: Serie de fibras del canal; Yang et al. 2003 (ACTN3).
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
    pregunta={<>¿Eres <span style={{ color: K.lima }}>velocista ⚡</span> o maratonista 🏃?</>}
    escribe="Soy…"
    ideas={["⚡ VELOCISTA", "🏃 MARATONISTA", "UN POCO DE AMBOS"]}
  />
);

const T = [
  "¿Por qué un velocista y un maratonista tienen cuerpos tan diferentes?",
  "La respuesta está dentro de sus músculos: en sus **fibras**.",
  "El velocista tiene más fibras **rápidas**, tipo dos: gruesas, explosivas y muy potentes, pero se cansan en segundos.",
  "El maratonista tiene más fibras **lentas**, tipo uno: llenas de mitocondrias y capilares, que aguantan **horas**.",
  "En un maratonista de élite pueden ser hasta el **ochenta por ciento** lentas. En un velocista, apenas una **cuarta parte**.",
  "Buena parte es **genética**. Por ejemplo, el gen ACTN3 ayuda a las fibras rápidas, y casi todos los velocistas de élite tienen al menos una copia que funciona.",
  "Pero el entrenamiento las **ajusta**: con pesas tus fibras rápidas crecen, y con cardio se vuelven más resistentes.",
  "¿Tú eres más velocista o maratonista? **Comenta cuál eres**.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const VELOCISTA: ShortDef = {
  id: "Short-Velocista",
  titulo: "Velocista vs maratonista: ¿por qué sus cuerpos son tan diferentes?",
  planos: ESCENAS.map((Escena, i) => ({ id: `velocista-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
