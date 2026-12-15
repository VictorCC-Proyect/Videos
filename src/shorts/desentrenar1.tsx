// Short (formato 2): ¿Cuánto músculo pierdes si dejas el gym 2 semanas?
// Fuentes: Hwang 2017 (doi 10.1519/JSC.0000000000001807): 2 semanas sin entrenar conservan fuerza y masa magra. Holway, Tomo 1, 1.5.3 (1 g glucógeno ≈ 3 g agua). Bruusgaard 2010 (doi 10.1073/pnas.0913935107) y Cumming 2024 (doi 10.1113/JP285675): los mionúcleos se conservan al desentrenar. Taaffe 1997 (doi 10.1111/j.1365-2281.1997.tb00010.x): se recupera rápido al reentrenar.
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
    pregunta={<>¿Qué se pierde primero: la <span style={{ color: K.naranja }}>fuerza</span> o el <span style={{ color: K.cian }}>cardio</span>? 👉 Parte 2 mañana</>}
    escribe="Yo digo que…"
    cta="Sígueme para la Parte 2 y mándaselo a quien deja el gym en vacaciones"
  />
);

const T = [
  "¿Cuánto músculo pierdes si dejas el gym dos semanas? Mucho menos de lo que crees.",
  "En un estudio, hombres entrenados dejaron las pesas **dos semanas** y conservaron su **fuerza** y su masa magra.",
  "Entonces, ¿por qué te ves **desinflado**? Porque tu músculo guarda menos **glucógeno**, el azúcar de reserva, y con él se va **agua**.",
  "Cada gramo de glucógeno se guarda con unos **tres gramos de agua**: la fibra se ve más delgada, pero el músculo sigue ahí.",
  "Y lo mejor: la **memoria muscular**. Al entrenar, tus fibras ganan **núcleos** nuevos, los que mandan a construir proteína.",
  "Al dejar de entrenar, esos núcleos **se quedan**. Por eso volver a ganar lo perdido suele costarte **menos** que la primera vez.",
  "¿Qué se pierde primero: la fuerza o el cardio? Parte dos, mañana. **Sígueme** y mándaselo a quien deja el gym en vacaciones.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const DESENTRENAR1: ShortDef = {
  id: "Short-Desentrenar1",
  titulo: "¿Cuánto músculo pierdes si dejas el gym 2 semanas?",
  gancho: <>¿Cuánto <span style={{ color: K.lima }}>músculo</span> pierdes si dejas el gym 2 semanas?</>,
  planos: ESCENAS.map((Escena, i) => ({ id: `desentrenar1-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
