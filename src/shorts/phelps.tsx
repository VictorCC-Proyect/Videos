// Short: ¿Michael Phelps nació con el cuerpo perfecto para nadar?
// Fuentes: Medidas reportadas públicamente; Holway, Nutrición sin dogmas, Tomo 1, 1.4.1 y 2.11.9.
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
    pregunta={<>¿Para qué <span style={{ color: K.lima }}>deporte</span> está hecho tu cuerpo?</>}
    escribe="El mío es para…"
    ideas={["NATACIÓN", "FUERZA", "FONDO"]}
  />
);

const T = [
  "¿Michael Phelps nació con el cuerpo perfecto para nadar?",
  "Mide alrededor de un metro noventa y tres, pero con los brazos abiertos llega a unos **dos metros y un centímetro**. Es como tener remos más largos.",
  "Tiene un **torso largo** y piernas proporcionalmente **cortas**: más superficie para empujar el agua y menos resistencia.",
  "Y unos pies enormes que, al patear, funcionan casi como **aletas**.",
  "Esto conecta con los **somatotipos**: la forma de tu cuerpo influye en qué deporte se te da mejor.",
  "Pero el cuerpo no basta. Según Francis Holway, en sus semanas más duras nadaba hasta **veinte kilómetros** al día y gastaba unas **ocho mil calorías**.",
  "Un hombre promedio necesita unas dos mil quinientas. Para cubrirlo, en esas semanas tenía que comer alimentos muy densos en energía.",
  "Genética, años de entrenamiento y una nutrición ajustada a cada etapa: esa es la fórmula.",
  "¿Para qué deporte crees que está hecho tu cuerpo? **Escríbelo en los comentarios**.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const PHELPS: ShortDef = {
  id: "Short-Phelps",
  titulo: "¿Michael Phelps nació con el cuerpo perfecto para nadar?",
  planos: ESCENAS.map((Escena, i) => ({ id: `phelps-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
