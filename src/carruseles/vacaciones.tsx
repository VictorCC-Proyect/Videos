// Carrusel Vacaciones (1080x1350, 8 diapositivas). Textos tal cual los pidió el dueño del canal.
import React from "react";
import { AbsoluteFill } from "remotion";
import { K } from "../shorts/marco";
import { CarruselDef } from "./marco";

// BORRADOR: ilustraciones vacías, se reemplazan por escenas 3D.
const Vacia: React.FC = () => <AbsoluteFill />;

export const VACACIONES: CarruselDef = {
  id: "Carrusel-Vacaciones",
  nombre: "Vacaciones",
  diapos: [
  { tipo: "portada", titulo: "¿Qué le pasa a tu cuerpo si dejas el gym en **vacaciones**? 🎄", color: K.lima, Ilus: Vacia },
  { tipo: "normal", titulo: "Semana 1: **casi nada** 😌", texto: "Si te ves \"desinflado\", es porque tu músculo perdió **glucógeno y agua**, no músculo.", color: K.lima, Ilus: Vacia },
  { tipo: "normal", titulo: "Semanas 2 a 3: **baja tu cardio** 🫁", texto: "La resistencia es **lo primero que se pierde**: bajan tu **volumen de sangre** y tus **mitocondrias**.", color: K.cian, Ilus: Vacia },
  { tipo: "normal", titulo: "La fuerza **aguanta más** 💪", texto: "Tu **sistema nervioso** y tu músculo la conservan **por más tiempo** que el cardio.", color: K.naranja, Ilus: Vacia },
  { tipo: "normal", titulo: "Tienes **memoria muscular** 🧠", texto: "Los **núcleos** que ganaron tus fibras **se quedan**. Por eso recuperas lo perdido más rápido de lo que te costó ganarlo.", color: K.morado, Ilus: Vacia },
  { tipo: "normal", titulo: "Cómo mantenerte en **vacaciones** ✅", texto: "**1 o 2 entrenamientos** cortos por semana · come suficiente **proteína** · **duerme** bien · **camina** y muévete.", color: K.lima, Ilus: Vacia },
  { tipo: "normal", titulo: "¿Cuántas semanas vas a **descansar**? 👇", texto: "**Cuéntame** en comentarios.", color: K.lima, Ilus: Vacia },
  { tipo: "cta", titulo: "**Guárdalo 📌** y mándaselo a quien se va de vacaciones", texto: "Mira la serie completa en video en **mi perfil**", color: K.lima, Ilus: Vacia },
  ],
};
