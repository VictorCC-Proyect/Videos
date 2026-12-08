// Short: ¿A qué intensidad quemas más grasa? FatMax y zonas de entrenamiento.
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 1.6.9 (FatMax, zonas, RQ), recuadro p. 42 (Swain: 70 % VO2máx ≈ 82 % FCmáx) y 1.6.13.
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
    pregunta={<>¿En qué <span style={{ color: K.lima }}>zona</span> entrenas?</>}
    escribe="Entreno en…"
    ideas={["ZONA 2", "ZONA 3", "A TOPE"]}
  />
);

const T = [
  "¿Quieres quemar más grasa? Entonces, ¿caminas suave o corres a tope? La respuesta te va a sorprender.",
  "Según Francis Holway, hay una intensidad en la que quemas más grasa por minuto. Se llama **FatMax**.",
  "En el laboratorio se mide con una mascarilla: comparan el **oxígeno** que consumes con el **dióxido de carbono** que sueltas, y así saben qué combustible usas.",
  "En las zonas uno y dos, muy suaves, casi toda tu energía sale de la **grasa**, pero gastas **poquito** en total.",
  "En la zona tres, entre el **sesenta y el setenta por ciento** de tu capacidad máxima, quemas la mayor cantidad de **gramos de grasa** por minuto.",
  "Sin laboratorio, guíate por tu pulso: a esa intensidad, el corazón va más o menos al **ochenta por ciento** de su máximo.",
  "Si subes más, a las zonas cuatro y cinco, el lactato se dispara y la quema de grasa cae casi a **cero**: ahí mandan los **carbohidratos**.",
  "Ojo: el FatMax cambia en cada persona, y depende de tus **mitocondrias** y tu entrenamiento, no de cuánta grasa tienes.",
  "Y recuerda: para bajar de peso, lo que más pesa es tu **déficit calórico** del día, no solo la zona en la que entrenas.",
  "¿En qué zona entrenas tú? **Escríbelo en los comentarios**.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const FATMAX: ShortDef = {
  id: "Short-Fatmax",
  titulo: "¿A qué intensidad quemas más grasa?",
  planos: ESCENAS.map((Escena, i) => ({ id: `fatmax-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
