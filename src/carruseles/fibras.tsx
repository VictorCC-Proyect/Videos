// Carrusel Fibras (1080x1350, 8 diapositivas). Textos tal cual los pidió el dueño del canal.
// Colores fijos de las fibras: Tipo I = ROJO, Tipo IIa = MORADO, Tipo IIx = BLANCO.
import React from "react";
import { Cam, V3 } from "../fisio/motor";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { Humano } from "../fisio/modelos/cuerpo";
import { Chip, K } from "../shorts/marco";
import { Piso } from "../shorts/modelos";
import { F2ADN, F2Pesa } from "../shorts/modelos-fibras";
import { Balon } from "../shorts/modelos-futbol";
import { CarruselDef } from "./marco";
import { CorteTri, FC, FC_TXT, FibraTipo, Halo, MusculoHilos, Rayo } from "./modelos-fibras";

const ROT_PERFIL = Math.PI / 2; // Humano mira a +Z; así mira a la derecha (+X)

/** Pose de patada (pierna derecha adelante, brazos abiertos). */
const POSE_PATADA = {
  caderaD: [-1.0, 0, 0.06] as V3,
  rodillaD: 0.35,
  caderaI: [0.25, 0, -0.05] as V3,
  rodillaI: 0.25,
  hombroD: [0.45, 0, 0.75] as V3,
  hombroI: [-0.55, 0, -0.75] as V3,
  codoD: -0.5,
  codoI: -0.5,
};

/** Doble bíceps (brazos arriba, codos a la altura de los hombros). */
const Flex: React.FC<{ rx: number; brilla?: number; colorBrillo?: string }> = ({ rx, brilla = 0.4, colorBrillo }) => (
  <Humano
    musculo={0.85}
    brilla={brilla}
    colorBrillo={colorBrillo}
    pose={{ hombroD: [rx, 0, 1.45], hombroI: [rx, 0, -1.45], codoD: -1.8, codoI: -1.8, caderaD: [0, 0, 0.12], caderaI: [0, 0, -0.12], rodillaD: 0, rodillaI: 0 }}
  />
);

/** Rótulos fijos (Chip con b=1 dentro de a=0..z=2). */
const Rotulo: React.FC<{ t: string; x: number; y: number; color: string }> = ({ t, x, y, color }) => <Chip b={1} a={0} z={2} t={t} x={x} y={y} color={color} />;

// ---- 1. Portada --------------------------------------------------------------------------

const camPortada: Cam = { p: [0.1, 1.45, 5.8], l: [0.1, 1.43, 0], fov: 40 };
const IlusPortada: React.FC = () => (
  <Escena3D cam={camPortada} fondo="#2a0d16">
    <Halo p={[-0.55, 1.15, -0.6]} r={1.35} color={K.lima} op={0.12} />
    <group position={[-0.6, 0, 0]} rotation={[0, 0.25, 0]}>
      <Flex rx={-1.57} brilla={0.2} colorBrillo={FC_TXT.I} />
      <Piso r={0.7} color={K.lima} brillo={0.6} />
    </group>
    <group position={[0.78, 1.0, 0.5]} rotation={[0.12, -0.4, 0.1]}>
      <Halo p={[0, 0, -0.75]} r={1.0} color={FC.IIa} op={0.2} />
      <CorteTri R={0.58} largo={0.9} fr={[0.36, 0.33]} seed="por" />
    </group>
  </Escena3D>
);

// ---- 2. Músculo → haz → fibras ------------------------------------------------------------

const camHilos: Cam = { p: [0.5, 0.9, 8.6], l: [0.2, 0.0, 0], fov: 40 };
const IlusHilos: React.FC = () => (
  <>
    <Escena3D cam={camHilos} fondo="#22101a">
      <group position={[0.55, 0, 0]} rotation={[0.15, -0.55, 0.05]}>
        <MusculoHilos />
      </group>
    </Escena3D>
    <Etiquetas
      cam={camHilos}
      b={1}
      items={[
        { p: [-1.0, 0.75, 0.9], t: "Músculo", a: 0, z: 2, o: [-30, -110], color: K.lima },
        { p: [0.95, 0.25, -0.25], t: "Haz", a: 0, z: 2, o: [-70, 120], color: K.lima },
      ]}
    />
    <Rotulo t="FIBRAS = HILOS" x={800} y={430} color={K.lima} />
    <Rotulo t="TIPO I" x={250} y={900} color={FC_TXT.I} />
    <Rotulo t="TIPO IIa" x={540} y={900} color={FC_TXT.IIa} />
    <Rotulo t="TIPO IIx" x={830} y={900} color={FC_TXT.IIx} />
  </>
);

// ---- 3. Tipo I --------------------------------------------------------------------------

const camTipo: Cam = { p: [0, 0.95, 6.2], l: [0, 0.85, 0], fov: 40 };
const IlusTipoI: React.FC = () => (
  <>
    <Escena3D cam={camTipo} fondo="#2c0c12">
      <group position={[-0.95, 0, 0]} rotation={[0, ROT_PERFIL - 0.35, 0]}>
        <Humano fase={2.2} marcha={0.95} musculo={0.85} brilla={0.45} colorBrillo={FC.I} />
        <Piso r={0.6} color={FC_TXT.I} brillo={0.7} />
      </group>
      <group position={[0.85, 0.9, 0]} rotation={[0.2, -0.4, Math.PI / 2 - 0.1]}>
        <Halo p={[0, 0, -0.7]} r={1.1} color={FC.I} op={0.12} />
        <FibraTipo tipo="I" L={1.9} R={0.4} mito={16} brillo={0.25} seed="t1" />
      </group>
    </Escena3D>
    <Etiquetas cam={camTipo} b={1} items={[{ p: [0.85, 1.25, 0.4], t: "Mitocondrias", a: 0, z: 2, o: [-60, -70], color: "#ff9a3d" }]} />
    <Rotulo t="RESISTENCIA" x={540} y={950} color={FC_TXT.I} />
  </>
);

// ---- 4. Tipo IIa ------------------------------------------------------------------------

const IlusTipoIIa: React.FC = () => (
  <>
    <Escena3D cam={camTipo} fondo="#1c0f34">
      <group position={[-1.0, 0, 0]} rotation={[0, ROT_PERFIL - 0.4, 0]}>
        <Humano musculo={0.85} brilla={0.45} colorBrillo={FC.IIa} pose={POSE_PATADA} />
        <Balon p={[-0.09, 0.32, 0.72]} r={0.13} giro={[0.4, 0.6, 0]} brillo={0.4} />
        <Piso r={0.65} color={FC_TXT.IIa} brillo={0.7} />
      </group>
      <group position={[0.85, 0.9, 0]} rotation={[0.2, -0.4, Math.PI / 2 - 0.1]}>
        <Halo p={[0, 0, -0.7]} r={1.1} color={FC.IIa} op={0.16} />
        <FibraTipo tipo="IIa" L={1.9} R={0.42} mito={8} brillo={0.3} seed="t2" />
      </group>
    </Escena3D>
    <Rotulo t="PUNTO MEDIO" x={540} y={950} color={FC_TXT.IIa} />
  </>
);

// ---- 5. Tipo IIx ------------------------------------------------------------------------

const IlusTipoIIx: React.FC = () => (
  <>
    <Escena3D cam={camTipo} fondo="#1f2a30">
      <group position={[-0.95, 0, 0]} rotation={[0, ROT_PERFIL - 0.4, 0]}>
        <group rotation={[0.28, 0, 0]} position={[0, 0, -0.15]}>
          <Humano fase={2.0} marcha={1.7} musculo={0.85} brilla={0.55} colorBrillo="#ffffff" />
        </group>
        <Piso r={0.65} color={FC_TXT.IIx} brillo={0.7} />
      </group>
      <group position={[0.85, 0.9, 0]} rotation={[0.2, -0.4, Math.PI / 2 - 0.1]}>
        <Halo p={[0, 0, -0.7]} r={1.1} color="#ffffff" op={0.12} />
        <FibraTipo tipo="IIx" L={1.9} R={0.46} mito={2} brillo={0.4} seed="t3" />
      </group>
      <Rayo p={[1.3, 1.65, 0.6]} escala={0.6} giro={-0.2} />
      <Rayo p={[0.35, 0.35, 0.6]} escala={0.5} giro={0.3} />
    </Escena3D>
    <Rotulo t="EXPLOSIÓN" x={540} y={950} color={FC_TXT.IIx} />
  </>
);

// ---- 6. Todos tenemos las 3 ---------------------------------------------------------------

const camMezcla: Cam = { p: [0, 0.5, 7], l: [0, 0.15, 0], fov: 40 };
const IlusMezcla: React.FC = () => (
  <>
    <Escena3D cam={camMezcla} fondo="#1a1f2e">
      <group position={[0, 0.05, 0]} rotation={[0.18, 0, 0]}>
        <Halo p={[0, 0, -1.0]} r={1.45} color={K.lima} op={0.1} />
        <CorteTri R={1.05} largo={1.2} fr={[0.38, 0.33]} mito={0.9} seed="mz" />
      </group>
      <F2ADN p={[-1.55, 0.05, 0.3]} alto={2.1} r={0.3} giro={0.6} brillo={0.45} />
      <group position={[1.55, 0.05, 0.3]} rotation={[0, 0, Math.PI / 2 - 0.25]}>
        <F2Pesa p={[0, 0, 0]} escala={0.95} giro={0.5} />
      </group>
    </Escena3D>
    <Rotulo t="GENÉTICA" x={210} y={940} color={K.lima} />
    <Rotulo t="ENTRENAMIENTO" x={835} y={940} color={K.lima} />
    <Rotulo t="I" x={440} y={385} color={FC_TXT.I} />
    <Rotulo t="IIa" x={540} y={385} color={FC_TXT.IIa} />
    <Rotulo t="IIx" x={650} y={385} color={FC_TXT.IIx} />
  </>
);

// ---- 7. ¿Cuál eres tú? -------------------------------------------------------------------

const camTres: Cam = { p: [0, 1.05, 7.4], l: [0, 0.8, 0], fov: 40 };
const IlusTres: React.FC = () => (
  <>
    <Escena3D cam={camTres} fondo="#14232a">
      <group position={[-1.4, 0, 0]} rotation={[0, 0.75, 0]}>
        <Humano fase={2.2} marcha={0.95} musculo={0.85} brilla={0.5} colorBrillo={FC.I} />
        <Piso r={0.55} color={FC_TXT.I} brillo={0.8} />
      </group>
      <group position={[-0.05, 0, 0]} rotation={[0, 0.75, 0]}>
        <group rotation={[0.28, 0, 0]} position={[0, 0, -0.15]}>
          <Humano fase={2.0} marcha={1.7} musculo={0.85} brilla={0.55} colorBrillo="#ffffff" />
        </group>
        <Piso r={0.55} color={FC_TXT.IIx} brillo={0.8} />
      </group>
      <group position={[1.25, 0, 0]} rotation={[0, 0.75, 0]}>
        <Humano musculo={0.85} brilla={0.5} colorBrillo={FC.IIa} pose={POSE_PATADA} />
        <Balon p={[-0.09, 0.32, 0.72]} r={0.13} giro={[0.4, 0.6, 0]} brillo={0.4} />
        <Piso r={0.55} color={FC_TXT.IIa} brillo={0.8} />
      </group>
    </Escena3D>
    <Rotulo t="RESISTENTE" x={200} y={960} color={FC_TXT.I} />
    <Rotulo t="EXPLOSIVO" x={540} y={960} color={FC_TXT.IIx} />
    <Rotulo t="MIXTO" x={880} y={960} color={FC_TXT.IIa} />
  </>
);

// ---- 8. CTA -----------------------------------------------------------------------------

const camCta: Cam = { p: [0, 1.2, 6], l: [0, 1.15, 0], fov: 40 };
const IlusCta: React.FC = () => (
  <Escena3D cam={camCta} fondo="#1d2a10">
    <Halo p={[0, 1.15, -0.8]} r={1.5} color={K.lima} op={0.16} />
    <Flex rx={-1.57} brilla={0.35} colorBrillo={K.lima} />
    <Piso r={0.75} color={K.lima} brillo={0.9} />
  </Escena3D>
);

export const FIBRAS: CarruselDef = {
  id: "Carrusel-Fibras",
  nombre: "Fibras",
  diapos: [
  { tipo: "portada", titulo: "¿Qué fibras tiene **TU** músculo?", texto: "Y cuál eres tú 👉", color: K.rojo, Ilus: IlusPortada },
  { tipo: "normal", titulo: "Tu músculo está hecho de **fibras**", texto: "Son como **hilos** dentro del músculo, y no todas funcionan igual. Hay **3 tipos** principales.", color: K.lima, Ilus: IlusHilos },
  { tipo: "normal", titulo: "Tipo I: **lentas** 🔴", texto: "**Resisten mucho tiempo** sin cansarse, pero tienen poca fuerza. Las usas al caminar, trotar o correr un maratón.", color: K.rojo, Ilus: IlusTipoI },
  { tipo: "normal", titulo: "Tipo IIa: **rápidas resistentes** 🟣", texto: "El **punto medio**: buena fuerza y aguantan un rato. Ideales para fútbol o una carrera de 400 m.", color: K.morado, Ilus: IlusTipoIIa },
  { tipo: "normal", titulo: "Tipo IIx: **rápidas explosivas** ⚪", texto: "**Máxima fuerza y velocidad**, pero se cansan en segundos. Las usas en un sprint o al levantar muy pesado.", color: K.tinta, Ilus: IlusTipoIIx },
  { tipo: "normal", titulo: "Todos tenemos **las 3**", texto: "Lo que cambia es la **proporción**. Depende de tu **genética** y de cómo **entrenas**.", color: K.lima, Ilus: IlusMezcla },
  { tipo: "normal", titulo: "¿Cuál eres **tú**?", texto: "🏃 Resistente / ⚡ Explosivo / ⚽ Mixto. **Comenta tu respuesta 👇**", color: K.lima, Ilus: IlusTres },
  { tipo: "cta", titulo: "**Guárdalo 📌** y mándaselo a tu compa de gym", texto: "La serie completa en video está en **mi perfil**", color: K.lima, Ilus: IlusCta },
  ],
};
