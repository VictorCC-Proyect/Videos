// Short: ¿Enjuagarte la boca con carbohidratos sirve para rendir?
// Fuentes: Chambers et al. 2009 (J Physiol); Hartley et al. 2022 (Sports Med).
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
    pregunta={<>¿Lo <span style={{ color: K.lima }}>probarías</span>?</>}
    escribe="Yo…"
    ideas={["LO PROBARÍA", "PURO CUENTO", "QUIERO MÁS EVIDENCIA"]}
  />
);

const T = [
  "¿Un enjuague de boca puede mejorar tu entrenamiento? Suena raro, pero se ha estudiado.",
  "La idea: te enjuagas la boca unos segundos con una bebida con **carbohidratos**, y la **escupes**. No te la tomas.",
  "En un estudio, ciclistas que se enjuagaron con glucosa terminaron una prueba de una hora más **rápido** que con un placebo dulce sin calorías.",
  "¿Cómo, si no la tragaron? Con resonancia vieron que el carbohidrato en la boca **activa zonas del cerebro** ligadas a la recompensa y al control del movimiento.",
  "Sería como si tu boca le avisara al cerebro: **llega energía**, puedes apretar un poco más.",
  "Pero ojo: en un metaanálisis de treinta y cuatro estudios, el efecto fue **pequeño**, y con el análisis más estricto quedó justo en el límite.",
  "Además, parece servir más en esfuerzos de **media hora a una hora**, y sobre todo si entrenas **en ayunas**.",
  "Si ya comiste bien antes, o tu entrenamiento es corto, probablemente no notes la diferencia.",
  "¿Tú lo probarías, o te parece puro cuento? **Escríbelo en los comentarios**.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const ENJUAGUE: ShortDef = {
  id: "Short-Enjuague",
  titulo: "¿Enjuagarte la boca con carbohidratos sirve para rendir?",
  planos: ESCENAS.map((Escena, i) => ({ id: `enjuague-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
