// Short: ¿Bajaste 2 kg en 3 días? No era grasa
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 1.5.3 (p. 30).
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
    pregunta={<>Mándaselo a quien está en <span style={{ color: K.lima }}>keto</span></>}
    escribe="@"
    ideas={["@ MI AMIGO KETO", "YO LO VIVÍ", "NO SABÍA"]}
  />
);

const T = [
  "¿Bajaste dos kilos en tres días? Te tengo una mala noticia…",
  "Tu músculo guarda **glucógeno**: la reserva de carbohidratos que usas para entrenar.",
  "Pero el glucógeno no se guarda solo: cada gramo arrastra unos **tres gramos de agua**. Lo explica Francis Holway en su libro.",
  "Si dejas los carbohidratos, como en la dieta keto, tu cuerpo gasta ese glucógeno, y con él se va el **agua**.",
  "Por eso, en pocos días, la báscula puede bajar de **uno a dos kilos**. No era grasa: era **agua**.",
  "Y al revés: un atleta que carga cuatrocientos gramos de glucógeno guarda además **un kilo y doscientos gramos** de agua.",
  "Por eso, cuando vuelves a comer carbohidratos, ese peso regresa igual de rápido. No es que hayas engordado.",
  "Perder grasa de verdad es más lento: depende de un **déficit calórico** sostenido durante semanas.",
  "**Mándaselo** a quien está en dieta keto y cree que ya bajó dos kilos de grasa.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const AGUA: ShortDef = {
  id: "Short-Agua",
  titulo: "¿Bajaste 2 kg en 3 días? No era grasa",
  planos: ESCENAS.map((Escena, i) => ({ id: `agua-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
