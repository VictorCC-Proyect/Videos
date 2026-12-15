// Carrusel Fibras (1080x1350, 8 diapositivas). Textos tal cual los pidió el dueño del canal.
import React from "react";
import { AbsoluteFill } from "remotion";
import { K } from "../shorts/marco";
import { CarruselDef } from "./marco";

// BORRADOR: ilustraciones vacías, se reemplazan por escenas 3D.
const Vacia: React.FC = () => <AbsoluteFill />;

export const FIBRAS: CarruselDef = {
  id: "Carrusel-Fibras",
  nombre: "Fibras",
  diapos: [
  { tipo: "portada", titulo: "¿Qué fibras tiene **TU** músculo?", texto: "Y cuál eres tú 👉", color: K.rojo, Ilus: Vacia },
  { tipo: "normal", titulo: "Tu músculo está hecho de **fibras**", texto: "Son como **hilos** dentro del músculo, y no todas funcionan igual. Hay **3 tipos** principales.", color: K.lima, Ilus: Vacia },
  { tipo: "normal", titulo: "Tipo I: **lentas** 🔴", texto: "**Resisten mucho tiempo** sin cansarse, pero tienen poca fuerza. Las usas al caminar, trotar o correr un maratón.", color: K.rojo, Ilus: Vacia },
  { tipo: "normal", titulo: "Tipo IIa: **rápidas resistentes** 🟣", texto: "El **punto medio**: buena fuerza y aguantan un rato. Ideales para fútbol o una carrera de 400 m.", color: K.morado, Ilus: Vacia },
  { tipo: "normal", titulo: "Tipo IIx: **rápidas explosivas** ⚪", texto: "**Máxima fuerza y velocidad**, pero se cansan en segundos. Las usas en un sprint o al levantar muy pesado.", color: K.tinta, Ilus: Vacia },
  { tipo: "normal", titulo: "Todos tenemos **las 3**", texto: "Lo que cambia es la **proporción**. Depende de tu **genética** y de cómo **entrenas**.", color: K.lima, Ilus: Vacia },
  { tipo: "normal", titulo: "¿Cuál eres **tú**?", texto: "🏃 Resistente / ⚡ Explosivo / ⚽ Mixto. **Comenta tu respuesta 👇**", color: K.lima, Ilus: Vacia },
  { tipo: "cta", titulo: "**Guárdalo 📌** y mándaselo a tu compa de gym", texto: "La serie completa en video está en **mi perfil**", color: K.lima, Ilus: Vacia },
  ],
};
