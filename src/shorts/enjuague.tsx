// Short: ¿Enjuagarte la boca con carbohidratos sirve para rendir?
// Fuentes: Chambers et al. 2009 (J Physiol); Hartley et al. 2022 (Sports Med).
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, entre, lineal, mix, mix3, PlanoDef, useBeat, V3, visible } from "../fisio/motor";
import { Polvo, Tubo } from "../fisio/modelos/comun";
import { Enlace, Mol } from "../fisio/modelos/energia";
import { Cerebro as CerebroMRI } from "../fisio/capitulos/cap6";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, INTER, K, Sello, ShortDef, Titular } from "./marco";
import { Pechuga, Piso, Plato } from "./modelos";
import { Sol } from "./modelos-ayunas";
import {
  BEBIDA_C,
  Boca,
  Cabeza,
  Cronometro,
  enRuta,
  GLU_C,
  Glucosa,
  Hoja,
  Interrogacion,
  Meta,
  PAPILAS,
  PLACEBO_C,
  PulsosRuta,
  RECEPTOR_C,
  Rombo,
  VasoBebida,
} from "./modelos-enjuague";
import { Aprox, Ciclista } from "./modelos-mtor";
import { Camino } from "./modelos-fatiga";
import { Barra3D, Rotulos } from "./modelos-sueno";
import { Cerebro } from "./modelos-vacaciones";
import { Arroz, Platano, Tarjeta3D } from "./modelos-ventana";

/** Nota de fuente pequena, fija en pantalla. */
const Fuente: React.FC<{ b: number; a: number; t: string; y?: number }> = ({ b, a, t, y = 1150 }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: 0,
      right: 0,
      textAlign: "center",
      fontFamily: INTER,
      fontWeight: 700,
      fontSize: 28,
      color: K.suave,
      opacity: visible(b, a, 1.1, 0.06),
    }}
  >
    {t}
  </div>
);

// 0 · Gancho: ciclista entrenando, vaso con bebida y un gran "?"; la camara se acerca a la boca ----
const CABEZA0: V3 = [0, 1.7, -0.2];
const VASO0: V3 = [0.55, 0.78, -0.35];

const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [5.6, 1.9, 4.6], l: [0.2, 0.75, 0.2], fov: 38 },
      { b: 0.55, p: [5.0, 1.8, 3.6], l: [0.2, 0.8, 0.2], fov: 38 },
      { b: 1, p: [1.7, 1.85, 0.9], l: [CABEZA0[0], CABEZA0[1] - 0.15, CABEZA0[2]], fov: 36 },
    ],
    b,
  );
  const preg = entre(b, 0.06, 0.16) * (1 - entre(b, 0.7, 0.8));
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <Ciclista giro={b * 30} brilla={0.2} colorBrillo={K.cian} color={K.cian} />
        <Piso r={1.0} color={K.cian} />
        <mesh position={[VASO0[0], VASO0[1] / 2, VASO0[2]]}>
          <cylinderGeometry args={[0.12, 0.18, VASO0[1], 24]} />
          <meshStandardMaterial color="#2b3f45" />
        </mesh>
        <VasoBebida p={VASO0} escala={0.55} nivel={0.75} glu={1} />
        {preg > 0.01 ? <Interrogacion p={[VASO0[0], 1.55, VASO0[2]]} escala={0.9 * preg} giro={Math.sin(b * 6) * 0.5} /> : null}
        <Mol p={[0.08, CABEZA0[1] - 0.08, CABEZA0[2] + 0.1]} color={RECEPTOR_C} r={0.03} brillo={1.5} op={entre(b, 0.75, 0.9)} />
      </Escena3D>
      <Titular b={b} a={0.02} z={0.56} y={250} tam={96} color={K.tinta} t={<>¿Un enjuague que mejora tu <span style={{ color: K.lima }}>rendimiento</span>?</>} />
      <Chip b={b} a={0.58} z={1.1} t="SE HA ESTUDIADO" x={540} y={330} color={K.amarillo} />
      <Rotulos cam={cam} b={b} items={[{ p: [VASO0[0] - 0.1, VASO0[1] - 0.15, VASO0[2] + 0.3], t: "BEBIDA CON CARBOHIDRATOS", a: 0.2, z: 0.6, color: BEBIDA_C, tam: 30, ancla: "der" }]} />
    </AbsoluteFill>
  );
};

// 1 · Dentro de la boca: el liquido con glucosa entra, se mueve ~10 s y se escupe ---------------------
const VASO1: V3 = [0.8, -0.5, 1.0];
const ESCUPE: V3 = [0, -1.5, 1.05];
const DENTRO: V3 = [0, 0.27, 0.02];
const GLU_OFS: V3[] = [
  [-0.2, 0.02, 0.1],
  [0.18, 0.03, -0.12],
  [0.05, 0.05, 0.2],
  [-0.1, 0.04, -0.2],
  [0.24, 0.0, 0.12],
];

const Enjuague: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.45, 2.4, 5.9], l: [0.1, 0.05, 0.2], fov: 40 },
      { b: 0.5, p: [-0.4, 2.3, 5.7], l: [0.1, 0.05, 0.2], fov: 40 },
      { b: 0.64, p: [0.5, 1.2, 6.0], l: [0, -0.55, 0.5], fov: 40 },
      { b: 1, p: [0.7, 1.3, 6.2], l: [0, -0.55, 0.5], fov: 40 },
    ],
    b,
  );
  const vierte = visible(b, 0.02, 0.2, 0.05);
  const entra = entre(b, 0.07, 0.17);
  const sale = lineal(b, 0.55, 0.66);
  const enBoca = b >= 0.17 && b < 0.55;
  const slosh = enBoca ? Math.sin((b - 0.17) * 42) : 0;
  const borde: V3 = [VASO1[0] - 0.25, VASO1[1] + 0.55, VASO1[2] - 0.1];
  let centro: V3;
  if (b < 0.17) centro = mix3(borde, DENTRO, entra);
  else if (b < 0.55) centro = [DENTRO[0] + slosh * 0.16, DENTRO[1] + Math.abs(slosh) * 0.03, DENTRO[2] + Math.cos((b - 0.17) * 30) * 0.06];
  else centro = enRuta([DENTRO, [0, 0.32, 0.75], [0, -0.3, 1.05], [ESCUPE[0], ESCUPE[1] + 0.35, ESCUPE[2]]], sale);
  const tam = b < 0.17 ? mix(0.35, 1, entra) : b < 0.55 ? 1 : mix(1, 0.45, sale);
  const hayLiq = b > 0.07 && b < 0.66;
  const act = entre(b, 0.22, 0.32) * (1 - 0.6 * entre(b, 0.6, 0.75));
  const crono = lineal(b, 0.17, 0.55);
  const papila = PAPILAS[Math.floor(PAPILAS.length * 0.62)];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#2a0f17" niebla={[6, 16]}>
        <Boca act={act} pulso={b * 3} traga={entre(b, 0.66, 0.72)} />
        <VasoBebida p={VASO1} escala={0.65} nivel={0.8 - 0.25 * entra} inclina={0.95 * vierte} glu={1} />
        {hayLiq ? (
          <group position={centro}>
            <mesh scale={[0.4 * tam, 0.12 * tam + (b < 0.17 || b > 0.55 ? 0.08 : 0), 0.4 * tam]}>
              <sphereGeometry args={[1, 32, 20]} />
              <meshPhysicalMaterial color={BEBIDA_C} emissive={BEBIDA_C} emissiveIntensity={0.3} transparent opacity={0.55} roughness={0.1} clearcoat={1} depthWrite={false} />
            </mesh>
            {GLU_OFS.map((q, i) => (
              <Glucosa key={i} p={[q[0] * tam, q[1] + Math.sin(b * 20 + i) * 0.03, q[2] * tam]} escala={0.55 * tam} giro={b * 6 + i} />
            ))}
          </group>
        ) : null}
        {b > 0.45 ? <VasoBebida p={ESCUPE} escala={0.7 * entre(b, 0.45, 0.52)} nivel={0.3 * entre(b, 0.62, 0.7)} /> : null}
        <Cronometro p={[0.82, 1.2, 0.2]} r={0.2 * entre(b, 0.14, 0.2) * (1 - entre(b, 0.55, 0.6))} f={crono / 6} desde={0} hasta={crono / 6} color={K.lima} />
        <Polvo b={b} radio={3} color="#ffd9e0" />
      </Escena3D>
      <Destello b={b} en={[0.68]} color={K.rojo} />
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: papila, t: "Receptores de la lengua", a: 0.24, z: 0.56, o: [-110, 250], color: RECEPTOR_C },
          { p: [centro[0], centro[1] + 0.1, centro[2]], t: "Carbohidrato (glucosa)", a: 0.3, z: 0.56, o: [60, -150], color: GLU_C },
        ]}
      />
      <Rotulos cam={cam} b={b} items={[{ p: [0.82, 0.86, 0.2], t: "~10 s", a: 0.18, z: 0.58, color: K.lima, tam: 48, anton: true }]} />
      <Dato b={b} a={0.03} z={0.56} t="ENJUAGAR" sub="unos segundos" color={BEBIDA_C} y={250} tam={100} />
      <Chip b={b} a={0.56} z={0.68} t="Y SE ESCUPE" x={540} y={330} color={BEBIDA_C} />
      <Sello b={b} a={0.68} z={1.1} t="NO SE TRAGA" y={270} />
    </AbsoluteFill>
  );
};

// 2 · Contrarreloj de ~1 h: glucosa vs placebo dulce (Chambers 2009) ---------------------------------
const Z0 = -3.2;
const ZM = 2.6;
const XC = -0.5;
const XP = 0.5;

const Carrera: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const uC = lineal(b, 0.04, 0.62);
  const uP = lineal(b, 0.04, 0.72);
  const zC = mix(Z0, ZM, uC) + 0.5 * entre(b, 0.62, 0.8);
  const zP = mix(Z0, ZM, uP) + 0.5 * entre(b, 0.72, 0.9);
  const m = (zC + zP) / 2;
  const sig = { p: [2.6, 3.0, m + 6.6] as V3, l: [0, 0.75, m - 0.2] as V3, fov: 40 };
  const llegaC = entre(b, 0.61, 0.66);
  const llegaP = entre(b, 0.71, 0.76);
  return (
    <AbsoluteFill>
      <Escena3D cam={sig} fondo={K.fondo2} niebla={[7, 18]}>
        <Camino avance={0} largo={16} ancho={2.2} />
        <Meta p={[0, 0, ZM]} ancho={2.3} alto={2.6} />
        {[
          { x: XC, z: zC, u: uC, color: K.lima, llega: llegaC },
          { x: XP, z: zP, u: uP, color: PLACEBO_C, llega: llegaP },
        ].map((r, i) => (
          <group key={i}>
            <group position={[r.x, 0, r.z]} scale={0.9}>
              <Ciclista giro={b * 34 + i} brilla={0.15 + 0.5 * r.llega} colorBrillo={r.color} color={r.color} />
            </group>
            <Cronometro p={[r.x, 2.1, r.z]} r={0.22} f={r.u * 3} color={r.color} />
            {r.llega > 0 ? <Mol p={[r.x, 2.1, r.z + 0.05]} color={r.color} r={0.3 * r.llega} brillo={0.4} op={0.25} /> : null}
          </group>
        ))}
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Destello b={b} en={[0.63]} color={K.lima} />
      <Rotulos
        cam={sig}
        b={b}
        items={[
          { p: [XC, 2.55, zC], t: "GLUCOSA", a: 0.05, z: 1.1, color: K.lima, tam: 34 },
          { p: [XP, 2.55, zP], t: "PLACEBO DULCE", a: 0.07, z: 1.1, color: PLACEBO_C, tam: 34 },
          { p: [0, 2.35, ZM], t: "META", a: 0.3, z: 0.75, color: K.tinta, tam: 40, anton: true },
        ]}
      />
      <Dato b={b} a={0.04} z={0.6} t="PRUEBA DE ~1 HORA" sub="contrarreloj en bici" color={K.cian} y={250} tam={90} />
      <Dato b={b} a={0.63} z={1.1} t="MÁS RÁPIDO" sub="con glucosa que con placebo" color={K.lima} y={250} tam={100} />
      <Fuente b={b} a={0.1} t="Chambers et al. 2009" />
    </AbsoluteFill>
  );
};

// 3 · De la boca al cerebro: resonancia; se activan zonas de recompensa y control motor -------------
const CER: V3 = [0, 0.15, 0];
const BOCA3: V3 = [0, -1.5, 0.95];
const NERVIO: V3[] = [
  [0.05, -1.45, 0.88],
  [0.12, -1.62, 0.3],
  [0.1, -1.3, -0.28],
  [0.05, -0.75, -0.3],
  [0.05, -0.05, -0.05],
  [0.6, 0.05, 0.32],
];
const ZONAS: { p: V3; s: V3; t: string; a: number; o: [number, number]; color: string }[] = [
  { p: [0.72, 0.05, 0.38], s: [0.08, 0.16, 0.24], t: "Ínsula / opérculo frontal", a: 0.55, o: [-40, -170], color: K.amarillo },
  { p: [0.3, -0.33, 0.85], s: [0.16, 0.07, 0.18], t: "Corteza orbitofrontal", a: 0.6, o: [60, 110], color: K.naranja },
  { p: [0.05, 0.5, 0.5], s: [0.06, 0.16, 0.34], t: "Cíngulo anterior", a: 0.65, o: [-60, -120], color: K.rosa },
  { p: [0.27, 0.1, 0.05], s: [0, 0, 0], t: "Estriado", a: 0.7, o: [90, 40], color: "#5ec8ff" },
];

const AlCerebro: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [7.0, 0.4, 6.2], l: [0, -0.75, 0.1], fov: 40 },
      { b: 0.3, p: [6.0, -0.4, 5.6], l: [0, -0.85, 0.2], fov: 40 },
      { b: 0.52, p: [5.0, 1.4, 4.4], l: [0, -0.15, 0.2], fov: 40 },
      { b: 1, p: [5.4, 1.2, 3.6], l: [0, -0.15, 0.2], fov: 40 },
    ],
    b,
  );
  const scanY = mix(1.6, -2.4, lineal(b, 0.1, 0.3));
  const scanOp = visible(b, 0.08, 0.32, 0.04);
  const boca = entre(b, 0.3, 0.38);
  const zonas = ZONAS.map((z) => entre(b, z.a - 0.03, z.a + 0.03));
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={[6, 16]}>
        <Cabeza op={0.13 * (1 - 0.5 * entre(b, 0.5, 0.6))} />
        <group position={CER}>
          <CerebroMRI ganglios={zonas[3]} op={0.42} />
          {ZONAS.slice(0, 3).map((z, i) =>
            zonas[i] > 0
              ? [1, -1].map((s) => (
                  <mesh key={`${i}${s}`} position={[z.p[0] * s, z.p[1], z.p[2]]} scale={z.s}>
                    <sphereGeometry args={[1, 24, 16]} />
                    <meshStandardMaterial color={z.color} emissive={z.color} emissiveIntensity={1.2 * zonas[i] * (0.8 + 0.2 * Math.sin(b * 30))} transparent opacity={0.85 * zonas[i]} />
                  </mesh>
                ))
              : null,
          )}
        </group>
        <Boca p={BOCA3} escala={0.3} act={boca} pulso={b * 3} />
        {boca > 0 ? <Tubo puntos={NERVIO} radio={0.025} color={K.amarillo} emisivo={0.6 * boca} opacidad={0.75 * boca} /> : null}
        <PulsosRuta ruta={NERVIO} t={b * 3} op={visible(b, 0.34, 1.1, 0.04)} color={RECEPTOR_C} n={4} r={0.05} />
        {scanOp > 0 ? (
          <mesh position={[0, scanY, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.9, 0.035, 10, 80]} />
            <meshBasicMaterial color={K.cian} transparent opacity={0.8 * scanOp} />
          </mesh>
        ) : null}
        {scanOp > 0 ? (
          <mesh position={[0, scanY, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.9, 64]} />
            <meshBasicMaterial color={K.cian} transparent opacity={0.12 * scanOp} depthWrite={false} side={2} />
          </mesh>
        ) : null}
        <Polvo b={b} radio={4} />
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: BOCA3, t: "Boca", a: 0.31, z: 0.52, o: [-60, 100], color: RECEPTOR_C },
          { p: NERVIO[2], t: "Señal nerviosa", a: 0.38, z: 0.52, o: [-70, -90], color: K.amarillo },
          ...ZONAS.map((z) => ({ p: [z.p[0] + CER[0], z.p[1] + CER[1], z.p[2] + CER[2]] as V3, t: z.t, a: z.a, z: 1.1, o: z.o, color: z.color })),
        ]}
      />
      <Dato b={b} a={0.03} z={0.3} t="¿SI NO SE TRAGA?" color={K.amarillo} y={250} tam={100} />
      <Chip b={b} a={0.12} z={0.32} t="RESONANCIA MAGNÉTICA" x={540} y={1100} color={K.cian} />
      <Dato b={b} a={0.5} z={1.1} t="ACTIVA EL CEREBRO" color={RECEPTOR_C} y={250} tam={100} />
      <Chip b={b} a={0.72} z={1.1} t="RECOMPENSA" x={540} y={1035} color={K.amarillo} />
      <Chip b={b} a={0.8} z={1.1} t="CONTROL DEL MOVIMIENTO" x={540} y={1110} color={K.cian} />
    </AbsoluteFill>
  );
};

// 4 · Metafora: la boca avisa "llega energia" y el cerebro suelta un poco el freno ------------------
const BOCA4: V3 = [-0.85, -1.35, 0];
const CER4: V3 = [-0.15, 0.75, 0];
const BARRA4: V3 = [1.05, -1.85, 0];
const ALTO4 = 1.6;
const RUTA4: V3[] = [
  [-0.85, -0.95, 0.4],
  [-1.15, -0.2, 0.5],
  [-0.75, 0.35, 0.5],
  [-0.2, 0.45, 0.5],
];

const Mensaje: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.4, 0.2, 8.8], l: [0.05, -0.3, 0], fov: 40 },
      { b: 1, p: [-0.3, 0.4, 8.6], l: [0.05, -0.3, 0], fov: 40 },
    ],
    b,
  );
  const viaje = entre(b, 0.1, 0.42);
  const carta = enRuta(RUTA4, viaje);
  const cartaOp = visible(b, 0.08, 0.5, 0.04);
  const cer = entre(b, 0.42, 0.5);
  const sube = entre(b, 0.56, 0.8);
  const valor = 0.6 + 0.14 * sube;
  const topeY = BARRA4[1] + 0.08 + ALTO4 * valor + 0.05;
  const ordenRuta: V3[] = [
    [CER4[0] + 0.5, CER4[1] - 0.1, 0.2],
    [0.9, 0.2, 0.2],
    [BARRA4[0], topeY + 0.35, 0.2],
  ];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <Boca p={BOCA4} escala={0.55} act={entre(b, 0.04, 0.12)} pulso={b * 3} />
        <group rotation={[0, 0.5, 0]} position={CER4}>
          <Cerebro p={[0, 0, 0]} escala={1.35} brillo={cer * (0.7 + 0.3 * Math.sin(b * 25))} />
        </group>
        <Tubo puntos={RUTA4} radio={0.02} color={K.amarillo} emisivo={0.5} opacidad={0.5 * visible(b, 0.06, 1.1, 0.05)} />
        {cartaOp > 0 ? (
          <group position={carta} scale={0.9 + 0.1 * Math.sin(b * 30)}>
            <Tarjeta3D ancho={1.55} alto={0.36} color={K.amarillo} brillo={0.9} />
          </group>
        ) : null}
        <PulsosRuta ruta={ordenRuta} t={b * 4} op={visible(b, 0.48, 0.82, 0.04)} color={K.lima} n={3} r={0.05} />
        <group position={BARRA4}>
          <Barra3D valor={valor} color={K.lima} alto={ALTO4} r={0.24} />
        </group>
        <mesh position={[BARRA4[0], topeY, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.1, 32]} />
          <meshStandardMaterial color={K.rojo} emissive={K.rojo} emissiveIntensity={0.5} />
        </mesh>
        <Polvo b={b} radio={4} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [carta[0], carta[1], carta[2] + 0.05], t: "LLEGA ENERGÍA ⚡", a: 0.1, z: 0.5, color: K.amarillo, tam: 40 },
          { p: [BARRA4[0], topeY + 0.2, 0], t: "FRENO", a: 0.2, z: 1.1, color: K.rojo, tam: 34 },
          { p: [BARRA4[0], BARRA4[1] - 0.3, 0], t: "ESFUERZO", a: 0.2, z: 1.1, color: K.lima, tam: 34 },
          { p: [BOCA4[0], BOCA4[1] - 0.45, 0], t: "BOCA", a: 0.04, z: 1.1, color: RECEPTOR_C, tam: 34 },
          { p: [BARRA4[0] - 0.45, topeY - 0.3, 0], t: "+ un poco", a: 0.7, z: 1.1, color: K.tinta, tam: 34, ancla: "der" },
        ]}
      />
      <Dato b={b} a={0.03} z={0.5} t="UNA METÁFORA" sub="la boca avisa al cerebro" color={K.amarillo} y={250} tam={90} />
      <Dato b={b} a={0.55} z={1.1} t="APRIETAS UN POCO MÁS" sub="el cerebro suelta el freno" color={K.lima} y={250} tam={80} />
    </AbsoluteFill>
  );
};

// 5 · Metaanalisis: 34 estudios se combinan; efecto pequeno, en el limite (Hartley 2022) -------------
const X0 = -0.85;
const EST: V3 = [-0.2, -0.15, 0];
const HOJAS: V3[] = Array.from({ length: 34 }).map((_, i) => [-1.25 + (i % 6) * 0.5, 1.3 - Math.floor(i / 6) * 0.46, -0.1]);

const Metaanalisis: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.3, 0.2, 7.6], l: [0, -0.1, 0], fov: 40 },
      { b: 0.45, p: [-0.2, 0.3, 7.4], l: [0, -0.1, 0], fov: 40 },
      { b: 0.62, p: [-0.4, 0.3, 6.4], l: [-0.4, -0.3, 0], fov: 40 },
      { b: 1, p: [-0.6, 0.4, 6.2], l: [-0.4, -0.3, 0], fov: 40 },
    ],
    b,
  );
  const junta = entre(b, 0.31, 0.39);
  const plot = entre(b, 0.37, 0.43);
  const estricto = entre(b, 0.6, 0.75);
  const w = mix(0.38, EST[0] - X0, estricto) * plot;
  const toca = entre(b, 0.73, 0.77);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {junta < 1
          ? HOJAS.map((p, i) => {
              const ap = entre(b, 0.05 + i * 0.0065, 0.09 + i * 0.0065);
              if (ap <= 0) return null;
              const q = mix3(p, EST, junta);
              return <Hoja key={i} p={q} escala={ap * (1 - junta)} giro={(i % 5) * 0.05 - 0.1 + junta * 2} color={i % 3 ? K.cian : K.lima} />;
            })
          : null}
        {plot > 0 ? (
          <>
            {/* eje y linea de "sin efecto" */}
            <Enlace a={[X0 - 0.4, EST[1] - 0.55, 0]} b={[1.45, EST[1] - 0.55, 0]} r={0.015} color="#9fb8b4" op={plot} />
            <mesh position={[1.5, EST[1] - 0.55, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.06, 0.14, 16]} />
              <meshBasicMaterial color="#9fb8b4" transparent opacity={plot} />
            </mesh>
            <Enlace a={[X0, EST[1] - 0.7, 0]} b={[X0, EST[1] + 0.75, 0]} r={0.022} color="#ffffff" brillo={0.5} op={plot} />
            {/* intervalo */}
            <Enlace a={[EST[0] - w, EST[1], 0]} b={[EST[0] + w, EST[1], 0]} r={0.025} color={K.naranja} brillo={0.6} op={plot} />
            {[-1, 1].map((s) => (
              <Enlace key={s} a={[EST[0] + s * w, EST[1] - 0.1, 0]} b={[EST[0] + s * w, EST[1] + 0.1, 0]} r={0.025} color={K.naranja} brillo={0.6} op={plot} />
            ))}
            <Rombo p={EST} escala={plot} />
            {toca > 0 ? <Mol p={[X0, EST[1], 0]} color={K.rojo} r={0.09 * toca} brillo={1.5} /> : null}
          </>
        ) : null}
        <Polvo b={b} radio={4} />
      </Escena3D>
      <Destello b={b} en={[0.39, 0.75]} color={K.naranja} />
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [X0, EST[1] + 0.95, 0], t: "SIN EFECTO", a: 0.42, z: 1.1, color: K.tinta, tam: 32 },
          { p: [1.35, EST[1] - 0.8, 0], t: "MÁS EFECTO", a: 0.44, z: 1.1, color: K.suave, tam: 28, ancla: "der" },
          { p: [EST[0], EST[1] + 0.42, 0], t: "efecto promedio", a: 0.42, z: 0.6, color: K.naranja, tam: 30 },
          { p: [EST[0], EST[1] + 0.42, 0], t: "margen de error", a: 0.62, z: 1.1, color: K.naranja, tam: 30 },
        ]}
      />
      <Dato b={b} a={0.06} z={0.37} t="34 ESTUDIOS" sub="un metaanálisis" color={K.cian} y={250} tam={100} />
      <Dato b={b} a={0.38} z={0.58} t="EFECTO PEQUEÑO" color={K.naranja} y={250} tam={100} />
      <Dato b={b} a={0.6} z={1.1} t="¿SIGNIFICATIVO?" sub="justo en el límite" color={K.naranja} y={250} tam={100} />
      <Chip b={b} a={0.57} z={1.1} t="ANÁLISIS MÁS ESTRICTO" x={540} y={1090} color={K.naranja} />
      <Fuente b={b} a={0.1} t="Hartley et al. 2022" />
    </AbsoluteFill>
  );
};

// 6 · Cuándo sirve más: esfuerzos de 30–60 min y en ayunas ------------------------------------------
const RELOJ6: V3 = [-0.75, 0.35, 0];
const R6 = 0.62;

const Cuando: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.3, 0.6, 9.4], l: [0, -0.2, 0], fov: 40 },
      { b: 1, p: [-0.3, 0.7, 9.2], l: [0, -0.2, 0], fov: 40 },
    ],
    b,
  );
  const ap = entre(b, 0.02, 0.1);
  const f = lineal(b, 0.08, 0.55);
  const res = entre(b, 0.36, 0.46);
  const ayuno = entre(b, 0.56, 0.66);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group scale={ap}>
          <Cronometro p={RELOJ6} r={R6} f={f} desde={0.5} hasta={1} resalta={res} color={K.lima} />
        </group>
        {ayuno > 0 ? (
          <>
            <Sol p={[1.0, mix(-0.4, 0.6, ayuno), -1.4]} r={0.32} brillo={ayuno} />
            <group position={[0.95, -0.55, 0.4]} rotation={[0.6, 0, 0]} scale={ayuno}>
              <Plato p={[0, 0, 0]} escala={0.8} />
            </group>
          </>
        ) : null}
        <Polvo b={b} radio={4} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [RELOJ6[0], RELOJ6[1] + R6 * 0.55, 0.2], t: "60 min", a: 0.38, z: 1.1, color: K.tinta, tam: 30 },
          { p: [RELOJ6[0], RELOJ6[1] - R6 * 0.55, 0.2], t: "30 min", a: 0.38, z: 1.1, color: K.tinta, tam: 30 },
          { p: [0.95, -0.95, 0.4], t: "PLATO VACÍO", a: 0.62, z: 1.1, color: K.suave, tam: 28 },
        ]}
      />
      <Dato b={b} a={0.03} z={1.1} t="¿CUÁNDO SIRVE MÁS?" color={K.lima} y={250} tam={92} />
      <Chip b={b} a={0.4} z={1.1} t="30–60 MIN" x={300} y={1090} color={K.lima} />
      <Chip b={b} a={0.62} z={1.1} t="EN AYUNAS" x={790} y={1090} color={K.amarillo} />
    </AbsoluteFill>
  );
};

// 7 · Si ya comiste o el entreno es corto: casi sin diferencia --------------------------------------
const PLATO7: V3 = [-0.8, 1.0, 0];
const RELOJ7: V3 = [0.85, 1.05, 0];

const SinDiferencia: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.3, 0.6, 8.2], l: [0, -0.2, 0], fov: 40 },
      { b: 1, p: [-0.3, 0.7, 8.0], l: [0, -0.2, 0], fov: 40 },
    ],
    b,
  );
  const plato = entre(b, 0.03, 0.1);
  const reloj = entre(b, 0.26, 0.33);
  const barras = entre(b, 0.5, 0.6);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group position={PLATO7} rotation={[0.7, 0, 0]} scale={plato}>
          <Plato p={[0, 0, 0]} escala={1.25} />
          <Arroz p={[-0.2, 0.04, 0.05]} escala={0.9} />
          <Pechuga p={[0.22, 0.07, -0.08]} escala={0.65} />
          <Platano p={[0.05, 0.06, 0.32]} escala={0.8} />
        </group>
        {reloj > 0 ? <Cronometro p={RELOJ7} r={0.45 * reloj} f={0.2 * lineal(b, 0.3, 0.46)} desde={0} hasta={0.2} color={K.cian} /> : null}
        {barras > 0 ? (
          <>
            <group position={[-0.55, -1.0, 0]}>
              <Barra3D valor={0.55 * barras} color={K.lima} alto={1.0} r={0.2} />
            </group>
            <group position={[0.55, -1.0, 0]}>
              <Barra3D valor={0.55 * barras} color={K.suave} alto={1.0} r={0.2} />
            </group>
            <Aprox p={[0, -0.6, 0.3]} escala={1.1 * entre(b, 0.58, 0.64)} color="#ffffff" />
          </>
        ) : null}
        <Polvo b={b} radio={4} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [PLATO7[0], PLATO7[1] - 0.6, 0], t: "YA COMISTE", a: 0.05, z: 1.1, color: K.amarillo, tam: 32 },
          { p: [RELOJ7[0], RELOJ7[1] - 0.65, 0], t: "ENTRENO CORTO", a: 0.28, z: 1.1, color: K.cian, tam: 32 },
          { p: [-0.55, -0.12, 0], t: "CON ENJUAGUE", a: 0.52, z: 1.1, color: K.lima, tam: 28 },
          { p: [0.55, -0.12, 0], t: "SIN ENJUAGUE", a: 0.54, z: 1.1, color: K.suave, tam: 28 },
        ]}
      />
      <Dato b={b} a={0.03} z={0.5} t="¿Y SI…?" color={K.amarillo} y={250} tam={100} />
      <Dato b={b} a={0.5} z={1.1} t="QUIZÁ NO LO NOTES" sub="diferencia ≈ 0" color={K.lima} y={250} tam={92} />
    </AbsoluteFill>
  );
};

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

const ESCENAS = [Gancho, Enjuague, Carrera, AlCerebro, Mensaje, Metaanalisis, Cuando, SinDiferencia, Final];

export const ENJUAGUE: ShortDef = {
  id: "Short-Enjuague",
  titulo: "¿Enjuagarte la boca con carbohidratos sirve para rendir?",
  planos: ESCENAS.map((Escena, i) => ({ id: `enjuague-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
