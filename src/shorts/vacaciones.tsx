// Short: ¿Pierdes el músculo en vacaciones?
// Fuentes: Ogasawara et al. 2013 (Eur J Appl Physiol); Seaborne et al. 2018 (Sci Rep); Psilander et al. 2019 (J Appl Physiol).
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
    pregunta={<>Guárdalo para <span style={{ color: K.lima }}>enero</span> 📌</>}
    escribe="Descanso…"
    ideas={["1 SEMANA", "2 SEMANAS", "TODO DICIEMBRE"]}
  />
);

const T = [
  "Te vas dos semanas de vacaciones… ¿pierdes todo tu músculo?",
  "Tranquilo: en pocas semanas sin entrenar puedes perder algo de **fuerza**, pero el músculo casi no se va.",
  "Si se ve más pequeño, es porque pierde **glucógeno** y **agua**, no fibras.",
  "Y tu músculo tiene **memoria**: el entrenamiento deja marcas en sus genes que duran meses, aunque el tamaño regrese.",
  "En un estudio, quienes descansaban **tres semanas** cada seis de entrenamiento terminaron con el mismo músculo que quienes nunca pararon.",
  "Al regresar, recuperaban muy rápido: mucho más rápido de lo que tardaron en ganarlo la primera vez.",
  "Tu sistema nervioso también recuerda: la técnica y la coordinación vuelven en pocas sesiones.",
  "Así que disfruta tus vacaciones: muévete, come suficiente proteína, y al volver sube la carga poco a poco.",
  "**Guárdalo** para cuando regreses en enero.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const VACACIONES: ShortDef = {
  id: "Short-Vacaciones",
  titulo: "¿Pierdes el músculo en vacaciones?",
  planos: ESCENAS.map((Escena, i) => ({ id: `vacaciones-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
