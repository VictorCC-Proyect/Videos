// Short: ¿Qué fibras necesita un futbolista?
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 1.2.5 y caso fútbol (Rivas 2015).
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
    pregunta={<>¿En qué <span style={{ color: K.lima }}>posición</span> juegas?</>}
    escribe="Juego de…"
    ideas={["DEFENSA", "MEDIO", "DELANTERO"]}
  />
);

const T = [
  "¿Qué fibras necesita un futbolista? ¿Las rápidas del velocista, o las lentas del maratonista?",
  "La respuesta: las **dos**. Como explica Francis Holway, el fútbol es un deporte **mixto**.",
  "Un salto para cabecear usa los **fosfágenos**; un sprint de veinte segundos, la **glucólisis**; y caminar para reubicarte, el sistema **aeróbico**.",
  "En los sprints y los saltos trabajan las fibras **rápidas**: son pocas jugadas, pero deciden los partidos.",
  "Pero durante noventa minutos, el corazón va al **ochenta a noventa por ciento** de su máximo: ahí mandan las fibras **lentas** y sus mitocondrias.",
  "Además, el sistema aeróbico te ayuda a **recuperarte** entre un sprint y otro. Por eso un mejor consumo de oxígeno se relaciona con correr más en el partido.",
  "¿Cómo entrenarlas? Para las rápidas: **sprints cortos**, saltos y fuerza con cargas pesadas.",
  "Para las lentas y la recuperación: **intervalos**, fartlek y **juegos en espacio reducido**, que mezclan resistencia, técnica y decisiones.",
  "¿En qué posición juegas tú? **Escríbelo en los comentarios**.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const FUTBOL: ShortDef = {
  id: "Short-Futbol",
  titulo: "¿Qué fibras necesita un futbolista?",
  planos: ESCENAS.map((Escena, i) => ({ id: `futbol-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
