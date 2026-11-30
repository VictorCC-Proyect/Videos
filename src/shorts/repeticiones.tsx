// Short: ¿Cuántas repeticiones son mejores para crecer?
// Fuentes: Schoenfeld et al. 2017 (J Strength Cond Res).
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
    pregunta={<>¿Cuántas <span style={{ color: K.lima }}>repeticiones</span> haces?</>}
    escribe="Hago…"
    ideas={["3 A 6", "8 A 12", "15 O MÁS"]}
  />
);

const T = [
  "¿Tres, diez o treinta repeticiones? ¿Cuál te hace crecer más?",
  "Un metaanálisis de Brad Schoenfeld comparó cargas **pesadas**, con pocas repeticiones, contra cargas **ligeras**, con muchas.",
  "La condición: todas las series se hacían hasta el **fallo**, o hasta quedar muy cerca de él.",
  "¿El resultado? El músculo creció **igual** con pocas o con muchas repeticiones.",
  "La clave es el **esfuerzo**: en las últimas repeticiones se reclutan todas tus fibras, también las rápidas.",
  "Pero si buscas **fuerza máxima**, sí conviene entrenar pesado, con pocas repeticiones: ahí ganas más.",
  "Lo práctico: usa varios rangos, de seis a treinta repeticiones, y termina cada serie a una o dos del fallo.",
  "¿Cuántas repeticiones haces normalmente? **Escríbelo en los comentarios**.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const REPETICIONES: ShortDef = {
  id: "Short-Repeticiones",
  titulo: "¿Cuántas repeticiones son mejores para crecer?",
  planos: ESCENAS.map((Escena, i) => ({ id: `repeticiones-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
