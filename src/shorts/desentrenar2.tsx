// Short (formato 2): ¿Qué se pierde primero: la fuerza o el cardio?
// Fuentes: Mujika y Padilla 2000, Parte I (doi 10.2165/00007256-200030020-00002) y Parte II (doi 10.2165/00007256-200030030-00001): baja rápido el VO2máx y el volumen de sangre, bajan enzimas oxidativas/mitocondrias; la fuerza baja lento; entrenamiento reducido con intensidad mantiene adaptaciones.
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
    pregunta={<>¿Tú cuántas semanas vas a descansar en <span style={{ color: K.lima }}>diciembre</span>? 👇</>}
    escribe="Yo descanso…"
    cta="Si te perdiste la Parte 1, está en mi perfil"
  />
);

const T = [
  "¿Qué se pierde primero si dejas de entrenar: la fuerza o el cardio?",
  "Lo primero que baja es tu **resistencia**: en pocas semanas ya te cansas antes.",
  "¿Por qué? Baja tu **volumen de sangre**, y el corazón manda menos oxígeno en cada latido.",
  "Y dentro de tus fibras disminuyen las **mitocondrias**, las fábricas que usan ese oxígeno para darte energía.",
  "La **fuerza**, en cambio, aguanta mucho más: tu sistema nervioso y tu músculo la conservan mejor.",
  "El consejo: en vacaciones, aunque sea **una o dos sesiones cortas**, pero intensas, por semana te ayudan a mantener lo ganado.",
  "¿Tú cuántas semanas vas a descansar en diciembre? **Escríbelo** abajo. Y si te perdiste la Parte uno, está en mi perfil.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const DESENTRENAR2: ShortDef = {
  id: "Short-Desentrenar2",
  titulo: "¿Qué se pierde primero: la fuerza o el cardio?",
  gancho: <>¿Qué se pierde primero: la <span style={{ color: K.naranja }}>fuerza</span> o el <span style={{ color: K.cian }}>cardio</span>?</>,
  planos: ESCENAS.map((Escena, i) => ({ id: `desentrenar2-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
