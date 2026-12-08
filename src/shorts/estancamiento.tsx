// Short: ¿Por qué te estancas? Chocar contra el muro
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 2.8 (supercompensación, Milón de Crotona), 2.10 (umbrales) y 2.11.5 (descarga).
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
    pregunta={<>¿Cuánto llevas <span style={{ color: K.lima }}>estancado</span>?</>}
    escribe="Llevo…"
    ideas={["UNAS SEMANAS", "MESES", "NO ME ESTANCO"]}
  />
);

const T = [
  "¿Llevas semanas sin progresar? Como si chocaras contra un **muro**. Vamos a ver qué pasa en tu cuerpo.",
  "Tu cuerpo funciona con un ciclo que Francis Holway explica muy bien: la **supercompensación**.",
  "Primero viene la **carga**: entrenas, se rompen fibras, se gasta el glucógeno, y quedas por debajo de tu nivel.",
  "Luego, la **recuperación**: con descanso y comida, reparas las fibras y recargas el glucógeno.",
  "Y si le das el tiempo justo, viene la **supercompensación**: tu cuerpo no solo se recupera, sube por encima de donde estaba.",
  "El problema: si tu entrenamiento siempre es igual, deja de ser un reto. Ya no rompe el equilibrio, y tu cuerpo **no tiene por qué cambiar**.",
  "Es la historia de **Milón de Crotona**: cargaba un ternero cada día, y como el animal crecía, la carga también. Así se hizo cada vez más fuerte.",
  "Pero cuidado con el otro extremo: si entrenas siempre al máximo sin recuperarte, también te estancas, y llegan la fatiga y las lesiones.",
  "Qué cambiar: sube la carga **poco a poco**, duerme y come suficiente, y cada tres o cuatro semanas programa una semana de **descarga**, con menos peso.",
  "Y recuerda: ningún suplemento compensa un entrenamiento que no te reta. ¿Cuánto llevas estancado? **Escríbelo en los comentarios**.",
];

const ESCENAS = [...T.slice(0, -1).map(() => Vacia), Final];

export const ESTANCAMIENTO: ShortDef = {
  id: "Short-Estancamiento",
  titulo: "¿Por qué te estancas? Chocar contra el muro",
  planos: ESCENAS.map((Escena, i) => ({ id: `estancamiento-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
