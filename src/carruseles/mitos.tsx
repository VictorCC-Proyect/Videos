// Carrusel Mitos (1080x1350, 8 diapositivas). Textos tal cual los pidió el dueño del canal.
import React from "react";
import { AbsoluteFill } from "remotion";
import { K } from "../shorts/marco";
import { CarruselDef } from "./marco";

// BORRADOR: ilustraciones vacías, se reemplazan por escenas 3D.
const Vacia: React.FC = () => <AbsoluteFill />;

export const MITOS: CarruselDef = {
  id: "Carrusel-Mitos",
  nombre: "Mitos",
  diapos: [
  { tipo: "portada", titulo: "**5 mitos** del gym que sigues creyendo 🚫", color: K.rojo, Ilus: Vacia },
  { tipo: "normal", titulo: "Mito 1: La grasa se quema después de **30 minutos**", texto: "**FALSO.** Tu cuerpo usa grasa y carbohidratos **todo el tiempo**; solo cambia la proporción según la intensidad.", color: K.rojo, Ilus: Vacia },
  { tipo: "normal", titulo: "Mito 2: El cardio **en ayunas** quema más grasa", texto: "Durante el ejercicio puedes usar algo más de grasa, pero al final del día la diferencia es **mínima**. Lo que cuenta es **el total**.", color: K.rojo, Ilus: Vacia },
  { tipo: "normal", titulo: "Mito 3: Tienes **30 minutos** para tomar tu proteína", texto: "La \"ventana\" es **mucho más amplia**. Importa más la **proteína total del día** y repartirla en tus comidas.", color: K.rojo, Ilus: Vacia },
  { tipo: "normal", titulo: "Mito 4: Los **BCAA** hacen crecer tu músculo", texto: "Si ya comes suficiente **proteína completa**, los BCAA aportan **muy poco extra**.", color: K.rojo, Ilus: Vacia },
  { tipo: "normal", titulo: "Mito 5: El cardio te **quita músculo**", texto: "En cantidades **moderadas** y bien organizado, el cardio **no te impide** ganar músculo.", color: K.rojo, Ilus: Vacia },
  { tipo: "normal", titulo: "¿Cuál te **creías**? 🤔", texto: "**Comenta el número** del mito 👇", color: K.lima, Ilus: Vacia },
  { tipo: "cta", titulo: "**Guárdalo 📌** y mándaselo a quien todavía cree en ellos", nota: "Fuente: Francis Holway, Nutrición sin dogmas. Antes de tomar suplementos, consulta a un profesional.", color: K.lima, Ilus: Vacia },
  ],
};
