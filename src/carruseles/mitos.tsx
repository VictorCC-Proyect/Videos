// Carrusel Mitos (1080x1350, 8 diapositivas). Textos tal cual los pidió el dueño del canal.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, V3 } from "../fisio/motor";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { Polvo } from "../fisio/modelos/comun";
import { Cadena, Glucogeno, MitocondriaGrande } from "../fisio/modelos/energia";
import { Chip, K } from "../shorts/marco";
import { Atleta, Frijoles, Huevo, Pechuga, Piso, Plato, Proteina } from "../shorts/modelos";
import { BalanzaPlatos, Bloque, platilloBalanza, Reloj3D, Sol } from "../shorts/modelos-ayunas";
import { FrascoBCAA, Tache } from "../shorts/modelos-bcaa";
import { CAMINADORA_Y, Caminadora } from "../shorts/modelos-interferencia";
import { Check } from "../shorts/modelos-mtor";
import { CarruselDef } from "./marco";
import { ArcoVentana, AtletaPensando, BurbujaRota, FichaNumero, SenalProhibido } from "./modelos-mitos";

const GRASA = K.amarillo;
const GLUCOSA = K.morado;

/** Chip fijo en pantalla (foto). */
const Ch: React.FC<{ t: string; x?: number; y: number; color?: string }> = ({ t, x = 540, y, color = K.lima }) => (
  <Chip b={1} a={0} z={2} t={t} x={x} y={y} color={color} />
);

// 1 · Portada: atleta con una gran señal de prohibido y burbujas de "mito" rotas ------------------
const Portada: React.FC = () => {
  const cam: Cam = { p: [0, 1.0, 8.8], l: [0, 1.6, 0], fov: 36 };
  return (
    <Escena3D cam={cam} fondo="#2a1014">
      <SenalProhibido p={[0, 1.0, -1.1]} r={0.95} />
      <group rotation={[0, -0.25, 0]}>
        <Atleta ej="curl" k={0.78} brilla={0.45} colorBrillo={K.rojo} />
        <Piso color={K.rojo} r={0.7} brillo={0.6} />
      </group>
      <BurbujaRota p={[-1.5, 1.6, 0.3]} escala={0.62} rot={[0, 0.35, 0.12]} />
      <BurbujaRota p={[1.5, 0.75, 0.2]} escala={0.58} rot={[0, -0.35, -0.1]} />
      <Polvo b={0} radio={5} color="#ffb0b0" />
    </Escena3D>
  );
};

// 2 · Mito 1: la mitocondria quema grasa y glucosa a la vez ------------------------------------
const MITO: V3 = [0, -0.35, 0];
const Mito1: React.FC = () => {
  const cam: Cam = { p: [0, 0.4, 8.6], l: [0, 0.1, 0], fov: 36 };
  const grasas: V3[] = [
    [-1.75, 0.55, 0.3],
    [-1.55, 0.95, -0.2],
    [-1.25, 0.3, 0.6],
  ];
  const glucosas: V3[] = [
    [1.2, 0.75, 0.4],
    [1.5, 0.35, 0.1],
    [0.95, 0.45, -0.3],
  ];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#2a1a0c">
        <group position={MITO} scale={0.62}>
          <MitocondriaGrande brillo={0.45} />
        </group>
        {grasas.map((p, i) => (
          <group key={i} position={p} rotation={[0, 0, -0.5 + i * 0.15]}>
            <Cadena n={8} color={GRASA} sep={0.12} brillo={0.6} />
          </group>
        ))}
        {glucosas.map((p, i) => (
          <group key={i} position={p} rotation={[0.3 * i, 0.5, 0.2]}>
            <Cadena n={6} anillo color={GLUCOSA} sep={0.12} brillo={0.6} />
          </group>
        ))}
        <Glucogeno p={[1.65, 0.95, -0.2]} escala={1.3} />
        {/* reloj de "30 minutos" tachado */}
        <group position={[0, 1.05, 0.2]}>
          <Reloj3D p={[0, 0, 0]} r={0.36} hora={0.5} color={K.cian} />
          <Tache p={[0, 0, 0.15]} escala={2.4} />
        </group>
        <Polvo b={0} radio={5} />
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={1}
        items={[
          { p: [-1.3, 0.95, -0.2], t: "Grasa", a: 0, z: 2, o: [-40, -70], color: GRASA },
          { p: [1.5, 0.45, 0.1], t: "Glucosa", a: 0, z: 2, o: [-30, 120], color: GLUCOSA },
          { p: [0.6, -0.6, 0.45], t: "Mitocondria", a: 0, z: 2, o: [40, 110], color: K.naranja },
        ]}
      />
      <Ch t="SIEMPRE AMBOS" y={965} color={K.lima} />
    </AbsoluteFill>
  );
};

// 3 · Mito 2: balanza casi equilibrada (en ayunas vs comido) ------------------------------------
const Mito2: React.FC = () => {
  const cam: Cam = { p: [0, 1.7, 8.6], l: [0, 1.1, 0], fov: 36 };
  const ang = 0.03;
  const esc = 0.9;
  const iz = platilloBalanza(-1, ang).map((v) => v * esc) as V3;
  const de = platilloBalanza(1, ang).map((v) => v * esc) as V3;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#2a1a0c">
        <group scale={esc}>
          <BalanzaPlatos
            ang={ang}
            izq={
              <group>
                <Bloque p={[0, 0, 0]} tam={[0.62, 0.36, 0.45]} color={GRASA} />
                <Sol p={[-0.05, 0.75, 0]} r={0.14} />
              </group>
            }
            der={
              <group>
                <Bloque p={[0, 0, 0]} tam={[0.62, 0.37, 0.45]} color={GRASA} />
                <group position={[0, 0.37, 0]}>
                  <Plato p={[0, 0.03, 0]} escala={0.45} />
                  <Huevo p={[0, 0.07, 0]} escala={0.6} />
                </group>
              </group>
            }
          />
        </group>
        <Polvo b={0} radio={5} />
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={1}
        items={[
          { p: [iz[0] - 0.2, iz[1] + 0.2, 0.2], t: "En ayunas", a: 0, z: 2, o: [50, 150], color: K.amarillo },
          { p: [de[0] + 0.2, de[1] + 0.2, 0.2], t: "Comido", a: 0, z: 2, o: [-50, 150], color: K.cian },
        ]}
      />
      <Ch t="EL TOTAL CUENTA" y={975} color={K.lima} />
    </AbsoluteFill>
  );
};

// 4 · Mito 3: ventana amplia y proteina repartida en el dia ------------------------------------
const Mito3: React.FC = () => {
  const cam: Cam = { p: [0, 2.0, 8.4], l: [0, 0.85, 0], fov: 36 };
  const platos: { x: number; z: number; c: React.ReactNode }[] = [
    { x: -1.5, z: 0.2, c: <Huevo p={[0, 0.06, 0]} escala={0.9} /> },
    { x: -0.5, z: 0.75, c: <Pechuga p={[0, 0.08, 0]} escala={0.85} /> },
    { x: 0.5, z: 0.75, c: <Frijoles p={[0, 0, 0]} escala={0.8} /> },
    { x: 1.5, z: 0.2, c: <Proteina p={[0, 0.55, 0]} escala={0.75} seed="m3" /> },
  ];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#10261c">
        <group position={[0, 1.35, -0.4]}>
          <Reloj3D p={[0, 0, 0]} r={0.62} hora={10.5} color={K.cian} />
          <ArcoVentana p={[0, 0, 0.12]} r={0.8} h0={0.3} h1={11.2} color={K.lima} />
        </group>
        {platos.map((q, i) => (
          <group key={i} position={[q.x, 0.05, q.z]} rotation={[0.25, 0, 0]}>
            <Plato p={[0, 0, 0]} escala={0.75} />
            <group position={[0, 0.03, 0]}>{q.c}</group>
          </group>
        ))}
        <Polvo b={0} radio={5} />
      </Escena3D>
      <Ch t="VENTANA AMPLIA" y={575} color={K.lima} />
      <Ch t="TOTAL DEL DÍA" y={975} color={K.cian} />
    </AbsoluteFill>
  );
};

// 5 · Mito 4: frasco pequeño de BCAA vs plato grande de proteina completa --------------------------
const Mito4: React.FC = () => {
  const cam: Cam = { p: [0, 2.3, 7.4], l: [0, 0.6, 0], fov: 36 };
  const plato: V3 = [0.55, 0, 0];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#10261c">
        <FrascoBCAA p={[-1.4, 0, 0.4]} escala={0.5} giro={0.3} />
        <group position={plato}>
          <Plato p={[0, 0.03, 0]} escala={2.0} />
          <Huevo p={[-0.45, 0.09, 0.3]} escala={1.1} />
          <Pechuga p={[0.35, 0.12, -0.3]} escala={1.1} />
          <Frijoles p={[0.45, 0.06, 0.45]} escala={0.65} />
          <Proteina p={[-0.2, 0.95, -0.3]} n={10} escala={0.95} giro={0.4} seed="m4" />
        </group>
        <Polvo b={0} radio={5} />
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={1}
        items={[
          { p: [-1.4, 0.55, 0.4], t: "BCAA", a: 0, z: 2, o: [-30, -150], color: "#ff7a1a" },
          { p: [0.2, 1.3, -0.3], t: "Proteína", a: 0, z: 2, o: [60, -60], color: K.lima },
        ]}
      />
      <Ch t="PROTEÍNA COMPLETA" y={975} color={K.lima} />
    </AbsoluteFill>
  );
};

// 6 · Mito 5: cardio y fuerza conviven -----------------------------------------------------------
const Mito5: React.FC = () => {
  const cam: Cam = { p: [0, 1.6, 8.6], l: [0, 1.0, 0], fov: 36 };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#10261c">
        <group position={[-1.15, 0, 0]} rotation={[0, 1.15, 0]}>
          <Caminadora avance={0.3} color={K.cian} pantalla={0.6} />
          <group position={[0, CAMINADORA_Y, 0]}>
            <Atleta ej="sprint" fase={0.9} musculo={0.85} brilla={0.35} colorBrillo={K.cian} />
          </group>
        </group>
        <group position={[1.2, 0, 0]} rotation={[0, -0.45, 0]}>
          <Atleta ej="curl" k={0.78} musculo={0.9} brilla={0.45} colorBrillo={K.lima} />
          <Piso r={0.6} />
        </group>
        <Check p={[0.05, 1.95, 0.4]} escala={1.5} />
        <Polvo b={0} radio={5} />
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={1}
        items={[
          { p: [-1.2, 0.9, 0.3], t: "Cardio moderado", a: 0, z: 2, o: [-30, -190], color: K.cian },
          { p: [1.2, 1.2, 0.2], t: "Fuerza", a: 0, z: 2, o: [-30, -190], color: K.lima },
        ]}
      />
      <Ch t="BIEN ORGANIZADO" y={975} color={K.lima} />
    </AbsoluteFill>
  );
};

// 7 · ¿Cual te creias?: cinco burbujas numeradas y atleta pensando ------------------------------
const NUMS: { p: V3; c: string; r: number }[] = [
  { p: [-1.6, 1.6, 0], c: K.rojo, r: 0.25 },
  { p: [-0.95, 2.3, -0.2], c: K.naranja, r: 0.12 },
  { p: [0.0, 2.65, -0.3], c: K.amarillo, r: 0 },
  { p: [0.95, 2.3, -0.2], c: K.cian, r: -0.12 },
  { p: [1.6, 1.6, 0], c: K.morado, r: -0.25 },
];
const Pregunta: React.FC = () => {
  const cam: Cam = { p: [0, 1.5, 8.6], l: [0, 1.5, 0], fov: 36 };
  return (
    <Escena3D cam={cam} fondo="#1c2a0c">
      {NUMS.map((q, i) => (
        <FichaNumero key={i} p={q.p} n={i + 1} color={q.c} escala={0.9} rot={[0, q.r * 1.4, q.r * 0.4]} />
      ))}
      <group rotation={[0, -0.25, 0]}>
        <AtletaPensando brilla={0.4} colorBrillo={K.lima} />
        <Piso r={0.7} />
      </group>
      {Array.from({ length: 3 }).map((_, i) => (
        <mesh key={i} position={[0.35 + i * 0.12, 1.95 + i * 0.13, 0.1]}>
          <sphereGeometry args={[0.035 + i * 0.012, 16, 12]} />
          <meshStandardMaterial color="#f4f7f2" emissive="#ffffff" emissiveIntensity={0.3} />
        </mesh>
      ))}
      <Polvo b={0} radio={5} />
    </Escena3D>
  );
};

// 8 · CTA: atleta en pose de fuerza con brillo lima -----------------------------------------------
const Cta: React.FC = () => {
  const cam: Cam = { p: [0, 1.1, 5.9], l: [0, 1.3, 0], fov: 36 };
  return (
    <Escena3D cam={cam} fondo="#1c2a0c">
      <mesh position={[0, 1.0, -0.8]}>
        <circleGeometry args={[1.05, 64]} />
        <meshBasicMaterial color={K.lima} transparent opacity={0.1} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.0, -0.78]}>
        <ringGeometry args={[1.0, 1.07, 96]} />
        <meshBasicMaterial color={K.lima} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <group rotation={[0, -0.35, 0]}>
        <Atleta ej="flex" k={0.8} brilla={0.6} colorBrillo={K.lima} musculo={0.9} />
        <Piso r={0.8} brillo={0.7} />
      </group>
      <Polvo b={0} radio={5} color="#d8ff9a" />
    </Escena3D>
  );
};

export const MITOS: CarruselDef = {
  id: "Carrusel-Mitos",
  nombre: "Mitos",
  diapos: [
  { tipo: "portada", titulo: "**5 mitos** del gym que sigues creyendo 🚫", color: K.rojo, Ilus: Portada },
  { tipo: "normal", titulo: "Mito 1: La grasa se quema después de **30 minutos**", texto: "**FALSO.** Tu cuerpo usa grasa y carbohidratos **todo el tiempo**; solo cambia la proporción según la intensidad.", color: K.rojo, Ilus: Mito1 },
  { tipo: "normal", titulo: "Mito 2: El cardio **en ayunas** quema más grasa", texto: "Durante el ejercicio puedes usar algo más de grasa, pero al final del día la diferencia es **mínima**. Lo que cuenta es **el total**.", color: K.rojo, Ilus: Mito2 },
  { tipo: "normal", titulo: "Mito 3: Tienes **30 minutos** para tomar tu proteína", texto: "La \"ventana\" es **mucho más amplia**. Importa más la **proteína total del día** y repartirla en tus comidas.", color: K.rojo, Ilus: Mito3 },
  { tipo: "normal", titulo: "Mito 4: Los **BCAA** hacen crecer tu músculo", texto: "Si ya comes suficiente **proteína completa**, los BCAA aportan **muy poco extra**.", color: K.rojo, Ilus: Mito4 },
  { tipo: "normal", titulo: "Mito 5: El cardio te **quita músculo**", texto: "En cantidades **moderadas** y bien organizado, el cardio **no te impide** ganar músculo.", color: K.rojo, Ilus: Mito5 },
  { tipo: "normal", titulo: "¿Cuál te **creías**? 🤔", texto: "**Comenta el número** del mito 👇", color: K.lima, Ilus: Pregunta },
  { tipo: "cta", titulo: "**Guárdalo 📌** y mándaselo a quien todavía cree en ellos", nota: "Fuente: Francis Holway, Nutrición sin dogmas. Antes de tomar suplementos, consulta a un profesional.", color: K.lima, Ilus: Cta },
  ],
};
