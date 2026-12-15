// Short (formato 2): ¿Qué le pasa a tu músculo después de una posada?
// Fuentes: Parr 2014 (doi 10.1371/journal.pone.0088384): alcohol tras entrenar reduce la síntesis de proteína miofibrilar aun con proteína. Ebrahim 2013 (doi 10.1111/acer.12006): el alcohol altera la segunda mitad del sueño y reduce el REM. El alcohol inhibe la hormona antidiurética (vasopresina) y aumenta la orina.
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
    pregunta={<>¿Entrenas al día siguiente de una <span style={{ color: K.amarillo }}>fiesta</span>? 👇</>}
    escribe="Yo sí entreno…"
    cta="Mándaselo a tu compa de gym que no se pierde una posada"
  />
);

const T = [
  "¿Qué le pasa a tu músculo después de una posada?",
  "Después de entrenar, tu músculo se repara fabricando proteína nueva. Eso se llama **síntesis de proteína muscular**.",
  "En un estudio, tomar mucho alcohol después de entrenar la **redujo**, aunque los participantes también tomaron proteína.",
  "Además, el alcohol **empeora tu sueño**, sobre todo en la segunda mitad de la noche, y dormir es cuando más te recuperas.",
  "Y te **deshidrata**: frena la hormona que le dice a tus riñones que guarden agua, y terminas orinando más.",
  "Sin regaños: si vas a tomar, que no sea **justo después de entrenar**, y acompáñalo con **agua**.",
  "¿Entrenas al día siguiente de una fiesta? Cuéntame abajo, y mándaselo a tu compa de gym que no se pierde una posada.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const ALCOHOL: ShortDef = {
  id: "Short-Alcohol",
  titulo: "¿Qué le pasa a tu músculo después de una posada?",
  gancho: <>¿Qué le pasa a tu <span style={{ color: K.lima }}>músculo</span> después de una posada? 🍺</>,
  aviso: "Contenido para mayores de edad. Si tomas, hazlo con moderación.",
  planos: ESCENAS.map((Escena, i) => ({ id: `alcohol-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
