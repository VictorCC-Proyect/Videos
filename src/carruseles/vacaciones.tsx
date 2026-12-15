// Carrusel Vacaciones (1080x1350, 8 diapositivas). Textos tal cual los pidió el dueño del canal.
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Cam, V3 } from "../fisio/motor";
import { Polvo, rnd, Tubo } from "../fisio/modelos/comun";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { Chip, K } from "../shorts/marco";
import { Atleta, Piso } from "../shorts/modelos";
import { Corazon, Luna, Taza } from "../shorts/modelos-cafeina";
import { PulsoC } from "../shorts/modelos-calambres";
import { Arbol } from "../shorts/modelos-cenanavidad";
import { FibraMemoria, FibraReserva, NUC_BASE, NUC_C, posGranulo, posNucleo } from "../shorts/modelos-desentrenar1";
import { CalendarioVacaciones, GlobuloRojo, Medidor, SANGRE_C } from "../shorts/modelos-desentrenar2";
import { Zzz } from "../shorts/modelos-dormir5";
import { F2_COL, F2Barra, f2Polilinea } from "../shorts/modelos-fibras";
import { F3Nervio } from "../shorts/modelos-fibras3";
import { Huella, PersonaSentada } from "../shorts/modelos-neat";
import { MitoCrestas } from "../shorts/modelos-principiante";
import { Rotulos } from "../shorts/modelos-sueno";
import { Cerebro } from "../shorts/modelos-vacaciones";
import { Mancuerna, manoHumano } from "../shorts/modelos-ventana";
import { CarruselDef } from "./marco";
import { GorroNavidad, Pedestal, PlatoProteina, Sillon, Tenis } from "./modelos-vacaciones";

const FONDO_NAV = "#3a1a1c";
const FUERZA = K.naranja;
const CARDIO = K.cian;

// ---- Atleta relajado en su sillón, con gorro navideño y taza en la mano -------------------------
const COME = 0.32;
const BAJA_S = 0.87 - (0.44 * Math.cos(Math.PI / 2) + 0.43);
const PIE_S = 0.44;
const manoTaza = (): V3 => {
  const m = manoHumano([-0.35 - 0.75 * COME, 0, 0.14], -1.1 - 1.15 * COME, 1);
  return [m[0], m[1] - BAJA_S, m[2] - PIE_S];
};

const Relajado: React.FC<{ p: V3; giro?: number; taza?: boolean }> = ({ p, giro = 0, taza = true }) => {
  const m = manoTaza();
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <Sillon p={[0, 0, 0]} />
      <group position={[0, 0.08, 0.42]}>
        <PersonaSentada come={COME} musculo={0.85} brilla={0.12} colorBrillo={K.amarillo} />
        <GorroNavidad p={[0, 1.66 - BAJA_S + 0.1, -PIE_S - 0.01]} escala={1.05} />
        {taza ? <Taza p={[m[0], m[1] - 0.03, m[2] + 0.06]} escala={0.17} vapor={0.6} color={K.rojo} /> : null}
      </group>
    </group>
  );
};

// 1 · Portada: atleta en vacaciones junto al árbol, pesas abandonadas ------------------------------
const Portada: React.FC = () => {
  const cam: Cam = { p: [0.3, 2.0, 6.3], l: [0.1, 1.36, 0], fov: 38 };
  return (
    <Escena3D cam={cam} fondo={FONDO_NAV}>
      <Arbol p={[-1.15, 0, -1.3]} b={0.35} escala={1.05} />
      <Relajado p={[0.35, 0, -0.2]} giro={-0.3} />
      <Mancuerna p={[-0.55, 0.08, 0.75]} escala={0.4} giro={0} color="#2f5fb3" />
      <group position={[-0.15, 0.08, 1.0]} rotation={[0, 0.9, 0]}>
        <Mancuerna p={[0, 0, 0]} escala={0.4} color="#b3222f" />
      </group>
      <group position={[1.35, 0.2, -0.5]} rotation={[0, 1.1, 0]}>
        <F2Barra p={[0, 0, 0]} largo={1.4} />
      </group>
      <Piso color={K.amarillo} r={2.6} brillo={0.18} />
      <Polvo b={0.3} radio={4} color="#ffe9c2" />
    </Escena3D>
  );
};

// 2 · Semana 1: la fibra pierde glucógeno y agua, las miofibrillas siguen ahí ----------------------
const Semana1: React.FC = () => {
  const cam: Cam = { p: [0.6, 2.6, 6.1], l: [0, 0.3, 0], fov: 40 };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[7, 20]}>
        <FibraReserva b={0.3} vacia={0.55} desinfla={0.35} resalta={0.7} />
        <Polvo b={0.3} radio={5} />
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={1}
        items={[
          { p: posGranulo(3, 0.35), t: "Glucógeno", a: 0, z: 2, o: [-200, -90], color: "#b9a2ff" },
          { p: [2.0, 0.9, 1.2], t: "Agua", a: 0, z: 2, o: [-20, -130], color: K.cian },
          { p: [0.15, 1.3, 0.25], t: "Miofibrillas", a: 0, z: 2, o: [80, -120], color: K.lima },
        ]}
      />
      <Chip b={1} a={0} z={2} t="NO ES MÚSCULO" x={540} y={950} color={K.lima} />
    </AbsoluteFill>
  );
};

// 3 · Semanas 2-3: menos sangre y menos mitocondrias -----------------------------------------------
const HEART: V3 = [-1.0, 0.75, 0];
const VASO: V3[] = [
  [-1.05, 0.45, 0],
  [-0.75, 0.0, 0.1],
  [-0.95, -0.55, 0.12],
  [-1.25, -1.05, 0.05],
  [-1.1, -1.6, 0],
];
const N_GR = 14;
const FIB: V3 = [0.85, -0.4, 0];
const MITOS: { p: V3; r: number; op: number }[] = [
  { p: [-0.18, 0.55, 0.35], r: 0.4, op: 1 },
  { p: [0.2, -0.1, 0.4], r: -0.5, op: 1 },
  { p: [-0.15, -0.75, 0.35], r: 0.3, op: 1 },
  { p: [0.22, 0.85, 0.2], r: -0.3, op: 0.18 },
  { p: [0.15, -1.1, 0.25], r: 0.6, op: 0.18 },
  { p: [-0.2, 0.1, 0.3], r: -0.6, op: 0.18 },
];

const Semanas23: React.FC = () => {
  const cam: Cam = { p: [0, 0.1, 7.4], l: [0, 0.05, 0], fov: 40 };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#2a0d12" niebla={[7, 18]}>
        <Corazon p={HEART} escala={0.38} pulso={0.4} brillo={0.35} />
        <Tubo puntos={VASO} radio={0.3} color={SANGRE_C} opacidad={0.22} segmentos={60} />
        {Array.from({ length: N_GR }).map((_, i) => {
          const u = 0.04 + (i / N_GR) * 0.92;
          const q = f2Polilinea(VASO, u);
          const lleno = rnd(`vgr${i}`) > 0.45;
          const d: V3 = [(rnd(`vgx${i}`) - 0.5) * 0.3, (rnd(`vgy${i}`) - 0.5) * 0.1, (rnd(`vgz${i}`) - 0.5) * 0.3];
          return <GlobuloRojo key={i} p={[q[0] + d[0], q[1] + d[1], q[2] + d[2]]} r={0.1} giro={i * 1.3} op={lleno ? 1 : 0.15} />;
        })}
        {/* fibra muscular con mitocondrias: unas siguen, otras se apagan */}
        <group position={FIB}>
          <mesh>
            <cylinderGeometry args={[0.62, 0.62, 2.9, 48, 1, true]} />
            <meshPhysicalMaterial color="#d24a58" emissive="#d24a58" emissiveIntensity={0.12} transparent opacity={0.28} depthWrite={false} side={2} roughness={0.4} />
          </mesh>
          {[-0.3, 0, 0.3].map((x, i) => (
            <mesh key={i} position={[x, 0, -0.25]}>
              <cylinderGeometry args={[0.13, 0.13, 2.85, 14]} />
              <meshStandardMaterial color="#9a2632" transparent opacity={0.7} />
            </mesh>
          ))}
          {MITOS.map((m, i) => (
            <MitoCrestas key={i} p={m.p} escala={0.62} rot={m.r} brillo={m.op > 0.5 ? 0.3 : 0} op={m.op} />
          ))}
        </group>
        <Polvo b={0.3} radio={5} color="#ff9aa6" />
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={1}
        items={[
          { p: f2Polilinea(VASO, 0.4), t: "Sangre", a: 0, z: 2, o: [110, -30], color: "#ff8f9a" },
          { p: [FIB[0] - 0.18, FIB[1] + 0.55, 0.4], t: "Mitocondrias", a: 0, z: 2, o: [-60, -170], color: K.naranja },
        ]}
      />
      <Chip b={1} a={0} z={2} t="CARDIO ↓" x={540} y={950} color={CARDIO} />
    </AbsoluteFill>
  );
};

// 4 · La fuerza aguanta: el nervio sigue mandando la señal; FUERZA alto vs CARDIO más bajo -------
const RUTA: V3[] = [
  [0, 1.64, 0.02],
  [0, 1.5, -0.03],
  [0.12, 1.47, -0.01],
  [0.24, 1.44, 0.03],
  [0.27, 1.3, 0.06],
];
const K_CURL = 0.72;
const AX = -0.45;

const Fuerza: React.FC = () => {
  const cam: Cam = { p: [0.05, 1.15, 5.4], l: [0.05, 0.82, 0], fov: 38 };
  const c = -0.15 - 2.2 * K_CURL;
  const mD = manoHumano([0, 0, 0.1], c, 1);
  const mI = manoHumano([0, 0, -0.1], c, -1);
  const barra: V3 = [(mD[0] + mI[0]) / 2 + AX, (mD[1] + mI[1]) / 2, (mD[2] + mI[2]) / 2];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group position={[AX, 0, 0]}>
          <Atleta ej="curl" k={K_CURL} pesa={false} musculo={0.6} brilla={0.55} colorBrillo={FUERZA} />
          <Cerebro p={[0, 1.69, 0]} escala={0.27} brillo={1} />
          <F3Nervio pts={RUTA} r={0.014} act={1} />
          {[0.25, 0.7].map((u) => (
            <PulsoC key={u} p={f2Polilinea(RUTA, u)} r={0.022} />
          ))}
          <Piso color={FUERZA} />
        </group>
        <F2Barra p={barra} largo={1.3} />
        <group position={[0.7, 0.05, 0]}>
          <Medidor nivel={0.95} color={FUERZA} alto={1.3} ancho={0.36} />
        </group>
        <group position={[1.25, 0.05, 0]}>
          <Medidor nivel={0.55} color={CARDIO} alto={1.3} ancho={0.36} />
        </group>
      </Escena3D>
      <Etiquetas cam={cam} b={1} items={[{ p: [AX + 0.12, 1.47, 0.0], t: "Sistema nervioso", a: 0, z: 2, o: [-210, 60], color: F2_COL.nervio }]} />
      <Rotulos
        cam={cam}
        b={1}
        items={[
          { p: [0.7, 1.6, 0], t: "FUERZA", a: 0, z: 2, color: FUERZA, tam: 44, anton: true },
          { p: [1.25, 1.6, 0], t: "CARDIO", a: 0, z: 2, color: CARDIO, tam: 44, anton: true },
        ]}
      />
    </AbsoluteFill>
  );
};

const ROT_MEM = new THREE.Euler(0, -0.25, 0.12);
const NUC_ETQ = ((): V3 => {
  const v = new THREE.Vector3(...posNucleo(NUC_BASE[1], 0.72)).applyEuler(ROT_MEM);
  return [v.x, v.y, v.z];
})();

// 5 · Memoria muscular: la fibra adelgaza pero sus núcleos se quedan --------------------------------
const Memoria: React.FC = () => {
  const cam: Cam = { p: [0.4, 0.9, 6.6], l: [0, -0.1, 0], fov: 40 };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[6, 20]}>
        <group rotation={[ROT_MEM.x, ROT_MEM.y, ROT_MEM.z]}>
          <FibraMemoria R={0.72} largo={3.1} nuevos={[1, 1, 1]} brillo={0.8} />
        </group>
        <Polvo b={0.3} radio={5} color="#c9b8ff" />
      </Escena3D>
      <Etiquetas cam={cam} b={1} items={[{ p: NUC_ETQ, t: "Núcleos", a: 0, z: 2, o: [-60, -170], color: NUC_C }]} />
      <Chip b={1} a={0} z={2} t="LOS NÚCLEOS SE QUEDAN" x={540} y={950} color={K.morado} />
    </AbsoluteFill>
  );
};

// 6 · Cómo mantenerte: entrena, proteína, duerme, camina -------------------------------------------
const GX = 0.95;
const GY = [0.75, -0.32];
const Mantener: React.FC = () => {
  const cam: Cam = { p: [0, 1.6, 6.6], l: [0, 0.22, 0], fov: 40 };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {/* entrena */}
        <Pedestal p={[-GX, GY[0], 0]} color={FUERZA} />
        <group position={[-GX, GY[0] + 0.22, 0.05]} rotation={[0, 0.5, 0.25]}>
          <Mancuerna p={[0, 0, 0]} escala={0.85} color="#c0392b" />
        </group>
        {/* proteína */}
        <Pedestal p={[GX, GY[0], 0]} color={K.lima} />
        <PlatoProteina p={[GX, GY[0], 0.05]} escala={0.95} />
        {/* duerme */}
        <Pedestal p={[-GX, GY[1], 0]} color="#8fa8ff" />
        <Luna p={[-GX, GY[1] + 0.45, 0.05]} escala={0.62} brillo={0.8} />
        <Zzz b={0.35} p={[-GX + 0.25, GY[1] + 0.55, 0.1]} />
        {/* camina */}
        <Pedestal p={[GX, GY[1], 0]} color={CARDIO} />
        <Tenis p={[GX, GY[1] + 0.01, 0.05]} escala={1.45} giro={0.5} />
        <group position={[GX - 0.32, GY[1] + 0.015, 0.25]} rotation={[-Math.PI / 2, 0, 0.9]}>
          <Huella p={[0, 0, 0]} lado={1} escala={0.9} color={CARDIO} op={0.7} />
        </group>
        <Polvo b={0.3} radio={5} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={1}
        items={[
          { p: [-GX, GY[0] - 0.17, 0.6], t: "ENTRENA", a: 0, z: 2, color: FUERZA, tam: 46, anton: true },
          { p: [GX, GY[0] - 0.17, 0.6], t: "PROTEÍNA", a: 0, z: 2, color: K.lima, tam: 46, anton: true },
          { p: [-GX, GY[1] - 0.17, 0.6], t: "DUERME", a: 0, z: 2, color: "#8fa8ff", tam: 46, anton: true },
          { p: [GX, GY[1] - 0.17, 0.6], t: "CAMINA", a: 0, z: 2, color: CARDIO, tam: 46, anton: true },
        ]}
      />
    </AbsoluteFill>
  );
};

// 7 · ¿Cuántas semanas vas a descansar? Calendario de vacaciones y atleta descansando -------------
const Calendario: React.FC = () => {
  const cam: Cam = { p: [0.2, 1.35, 5.6], l: [0.1, 0.95, 0], fov: 40 };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#12424a">
        <group position={[0.55, 1.45, -0.9]} scale={0.95}>
          <CalendarioVacaciones semanas={3} sesiones={[]} marca={0} color={K.lima} cab={K.rojo} />
        </group>
        <Relajado p={[-0.65, 0, 0.35]} giro={0.35} />
        <Zzz b={0.4} p={[-0.45, 1.25, 0.6]} />
        <Arbol p={[1.45, 0, -1.3]} b={0.35} escala={0.8} />
        <Piso color={K.lima} r={2.4} brillo={0.15} />
      </Escena3D>
      <Rotulos cam={cam} b={1} items={[{ p: [0.55, 1.45, -0.8], t: "?", a: 0, z: 2, color: K.lima, tam: 170, anton: true }]} />
    </AbsoluteFill>
  );
};

// 8 · CTA: atleta en flex con brillo lima ---------------------------------------------------------
const Cierre: React.FC = () => {
  const cam: Cam = { p: [0, 1.1, 6.6], l: [0, 1.02, 0], fov: 38 };
  return (
    <Escena3D cam={cam}>
      <mesh position={[0, 1.0, -0.6]}>
        <sphereGeometry args={[1.15, 32, 24]} />
        <meshBasicMaterial color={K.lima} transparent opacity={0.1} depthWrite={false} />
      </mesh>
      <Atleta ej="flex" k={1} musculo={0.85} brilla={0.6} colorBrillo={K.lima} />
      <Piso color={K.lima} r={0.9} brillo={0.8} />
      <Polvo b={0.3} radio={3.5} color={K.lima} />
    </Escena3D>
  );
};

export const VACACIONES: CarruselDef = {
  id: "Carrusel-Vacaciones",
  nombre: "Vacaciones",
  diapos: [
  { tipo: "portada", titulo: "¿Qué le pasa a tu cuerpo si dejas el gym en **vacaciones**? 🎄", color: K.lima, Ilus: Portada },
  { tipo: "normal", titulo: "Semana 1: **casi nada** 😌", texto: "Si te ves \"desinflado\", es porque tu músculo perdió **glucógeno y agua**, no músculo.", color: K.lima, Ilus: Semana1 },
  { tipo: "normal", titulo: "Semanas 2 a 3: **baja tu cardio** 🫁", texto: "La resistencia es **lo primero que se pierde**: bajan tu **volumen de sangre** y tus **mitocondrias**.", color: K.cian, Ilus: Semanas23 },
  { tipo: "normal", titulo: "La fuerza **aguanta más** 💪", texto: "Tu **sistema nervioso** y tu músculo la conservan **por más tiempo** que el cardio.", color: K.naranja, Ilus: Fuerza },
  { tipo: "normal", titulo: "Tienes **memoria muscular** 🧠", texto: "Los **núcleos** que ganaron tus fibras **se quedan**. Por eso recuperas lo perdido más rápido de lo que te costó ganarlo.", color: K.morado, Ilus: Memoria },
  { tipo: "normal", titulo: "Cómo mantenerte en **vacaciones** ✅", texto: "**1 o 2 entrenamientos** cortos por semana · come suficiente **proteína** · **duerme** bien · **camina** y muévete.", color: K.lima, Ilus: Mantener },
  { tipo: "normal", titulo: "¿Cuántas semanas vas a **descansar**? 👇", texto: "**Cuéntame** en comentarios.", color: K.lima, Ilus: Calendario },
  { tipo: "cta", titulo: "**Guárdalo 📌** y mándaselo a quien se va de vacaciones", texto: "Mira la serie completa en video en **mi perfil**", color: K.lima, Ilus: Cierre },
  ],
};
