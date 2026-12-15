// Short (formato 2): ¿Cuánta grasa ganas en una cena de Navidad?
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 1.5.3 (glucógeno-agua: ~3 g de agua por g; 1-2 kg que suben y bajan en pocos días) y balance energético sostenido para cambiar el tejido adiposo.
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
    pregunta={<>¿Tú te pesas después de <span style={{ color: K.rojo }}>Navidad</span>? 👇</>}
    escribe="Yo me peso…"
    cta="Mándaselo a quien ya tiene miedo de la cena del 24"
    fuente="Fuente: Francis Holway, Nutrición sin dogmas"
  />
);

const T = [
  "¿Cuánta grasa ganas de verdad en una cena de Navidad?",
  "Al día siguiente la báscula puede subir **uno o dos kilos**, y te asustas. Pero casi todo eso no es grasa.",
  "Es la comida que todavía estás digiriendo, la **sal**, que retiene agua, y sobre todo el **glucógeno**.",
  "Según Francis Holway, cada gramo de glucógeno se guarda con unos **tres gramos de agua**. Por eso el músculo se llena y pesas más.",
  "Para ganar grasa de verdad necesitas comer de más **muchos días seguidos**, no en una sola cena.",
  "Al volver a tu rutina normal, en unos días ese peso extra **se va solito**. Disfruta la cena sin culpa.",
  "¿Tú te pesas después de Navidad? Cuéntame abajo, y mándaselo a quien ya tiene miedo de la cena del veinticuatro.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const CENANAVIDAD: ShortDef = {
  id: "Short-CenaNavidad",
  titulo: "¿Cuánta grasa ganas en una cena de Navidad?",
  gancho: <>¿Cuánta <span style={{ color: K.amarillo }}>grasa</span> ganas de verdad en una cena de Navidad?</>,
  planos: ESCENAS.map((Escena, i) => ({ id: `cenanavidad-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
