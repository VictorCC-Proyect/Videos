// Short: ¿Qué fibras tienes tú? Test rápido
// Fuentes: Serie de fibras del canal.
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
    pregunta={<>¿Cuál fue tu <span style={{ color: K.lima }}>resultado</span>?</>}
    escribe="Me salió…"
    ideas={["MÁS A ⚡", "MÁS B 🏃", "MIXTO"]}
  />
);

const T = [
  "Adivina qué fibras tienes con solo **tres preguntas**. Ve contando tus respuestas.",
  "Pregunta uno: en una carrera, ¿qué se te da mejor? Opción A: un **sprint** corto. Opción B: correr **largo** sin parar.",
  "Pregunta dos: en el gym, ¿qué prefieres? Opción A: pocas repeticiones con **mucho peso**. Opción B: **muchas** repeticiones sin cansarte.",
  "Pregunta tres: en un esfuerzo intenso, ¿cómo eres? Opción A: **explosivo**, pero te cansas rápido. Opción B: no tan explosivo, pero **casi no te cansas**.",
  "Si tienes más respuestas A, tiendes a fibras **rápidas**, como un velocista.",
  "Si tienes más B, tus fibras tienden a ser **lentas**, como un maratonista. Y si quedaste en medio, eres **mixto**, como la mayoría.",
  "Ojo: esto es solo un juego. Saberlo con precisión requiere una **biopsia** de músculo, y el entrenamiento también cambia tus fibras.",
  "¿Cuál fue tu resultado? **Comenta**: A, B, o mixto.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const TESTFIBRAS: ShortDef = {
  id: "Short-Testfibras",
  titulo: "¿Qué fibras tienes tú? Test rápido",
  planos: ESCENAS.map((Escena, i) => ({ id: `testfibras-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
