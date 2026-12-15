// Short (formato 2): ¿Qué le pasa a tu músculo después de una posada?
// Fuentes: Parr 2014 (doi 10.1371/journal.pone.0088384): alcohol tras entrenar reduce la síntesis de proteína miofibrilar aun con proteína. Ebrahim 2013 (doi 10.1111/acer.12006): el alcohol altera la segunda mitad del sueño y reduce el REM. El alcohol inhibe la hormona antidiurética (vasopresina) y aumenta la orina.
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, entre, lineal, mix, mix3, PlanoDef, useBeat, V3, visible } from "../fisio/motor";
import { Polvo, Tubo } from "../fisio/modelos/comun";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaCompartir } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Piso, Rinones, VasoAgua } from "./modelos";
import {
  ADH_C,
  Amino,
  AtletaVaso,
  Cadena,
  Etanol,
  ETANOL_C,
  Fiesta,
  FibraDano,
  LineaSueno,
  MolADH,
  OrinaSale,
  RiboAlc,
  RIBO_C,
  Tarro,
} from "./modelos-alcohol";
import { Cerebro } from "./modelos-ayuno";
import { Reloj3D } from "./modelos-ayunas";
import { CABEZA5, Dormitorio5, EnCama, Zzz } from "./modelos-dormir5";
import { F2Flecha, F2Tacha } from "./modelos-fibras";
import { Hipofisis, Rotulos } from "./modelos-sueno";
import { FibraCorteAgua } from "./modelos-vacaciones";
import { Mancuerna, Shaker } from "./modelos-ventana";
import { camViaje, cortesViaje, Viaje } from "./viaje";

const cl = (v: number) => Math.min(1, Math.max(0, v));

/** Punto que recorre una polilinea (u 0..1). */
const enRuta = (ruta: V3[], u: number): V3 => {
  const n = ruta.length - 1;
  const w = Math.max(0, Math.min(1, u)) * n;
  const k = Math.min(n - 1, Math.floor(w));
  return mix3(ruta[k], ruta[k + 1], w - k);
};

/** Integral numerica de f entre 0 y b (para avances que cambian de velocidad). */
const integra = (f: (x: number) => number, b: number) => {
  const n = 80;
  let a = 0;
  for (let i = 0; i < n; i++) a += f(((i + 0.5) / n) * b);
  return (a * b) / n;
};

// ---- Fabrica de proteina (escenas 1 y 2) -------------------------------------------------

const RIBOS: V3[] = [
  [-0.62, 1.25, 0.25],
  [0, 1.25, 0.25],
  [0.62, 1.25, 0.25],
];
const RIBO_ESC = 0.45;
const DANO: V3 = [0, 0.35, 0.4];

/** Ribosomas sobre el ARNm, cadenas que crecen y viajan a reparar la fibra. av = avance (ciclos), on 0..1. */
const Fabrica: React.FC<{ b: number; av: number; on: number; repara: number; fuente: V3; flujo?: number; acumula?: number }> = ({
  b,
  av,
  on,
  repara,
  fuente,
  flujo = 1,
  acumula = 0,
}) => (
  <group>
    <FibraDano b={b} repara={repara} R={0.6} />
    <Tubo puntos={[[-2.6, 1.21, 0.28], [-1.2, 1.23, 0.3], [0, 1.2, 0.28], [1.2, 1.23, 0.3], [2.6, 1.21, 0.28]]} radio={0.016} color="#ff9de2" emisivo={0.4} />
    {RIBOS.map((r, i) => {
      const c = (av + i / 3) % 1;
      const n = c < 0.7 ? (c / 0.7) * 10 : 0;
      const sale = c >= 0.7 ? (c - 0.7) / 0.3 : -1;
      const ini: V3 = [r[0], r[1] + 0.42 * RIBO_ESC + 0.3, r[2]];
      const fin: V3 = [DANO[0] + (i - 1) * 0.25, DANO[1], DANO[2]];
      const q = sale >= 0 ? mix3(ini, fin, sale) : ini;
      return (
        <React.Fragment key={i}>
          <RiboAlc p={r} on={on} n={n} escala={RIBO_ESC} />
          {sale >= 0 ? <Cadena p={[q[0] + Math.sin(sale * Math.PI) * 0.35 * (i - 1), q[1] + Math.sin(sale * Math.PI) * 0.3, q[2]]} n={10} escala={0.7} giro={sale * 4} op={1 - entre(sale, 0.8, 1)} /> : null}
        </React.Fragment>
      );
    })}
    {/* aminoacidos que llegan */}
    {Array.from({ length: 18 }).map((_, j) => {
      if (j / 18 > flujo) return null;
      const f = (b * 1.4 + j / 18) % 1;
      const r = RIBOS[j % 3];
      const dest: V3 = [r[0] + 0.04, r[1] + 0.18, r[2] + 0.18];
      const q = mix3(fuente, dest, f);
      return <Amino key={j} i={j} p={[q[0], q[1] + Math.sin(f * Math.PI) * 0.35, q[2]]} r={0.05} op={Math.min(1, (1 - f) * 6, f * 8)} />;
    })}
    {/* aminoacidos que se quedan sin usar */}
    {Array.from({ length: 24 }).map((_, j) => {
      if (j / 24 >= acumula) return null;
      const r = RIBOS[j % 3];
      const a = (j * 2.4) % (Math.PI * 2);
      const p: V3 = [r[0] + Math.cos(a + b * 0.8) * (0.24 + (j % 4) * 0.05), r[1] + 0.3 + ((j * 7) % 5) * 0.07 + Math.sin(b * 3 + j) * 0.03, r[2] + Math.sin(a + b * 0.8) * 0.3];
      return <Amino key={`q${j}`} i={j} p={p} r={0.05} />;
    })}
  </group>
);

// 0 · Gancho: atleta con un tarro en una posada -------------------------------------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const brilla = entre(b, 0.66, 0.85);
  const cam = camara(
    [
      { b: 0, p: [0.55, 1.25, 4.4], l: [0, 1.0, 0], fov: 38 },
      { b: 0.62, p: [0.2, 1.22, 4.0], l: [0.02, 1.0, 0], fov: 38 },
      { b: 1, p: [0.75, 1.3, 2.5], l: [0.15, 1.02, 0], fov: 38 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#3a1748" luz={0.9}>
        <Fiesta b={b} />
        <group rotation={[0, -0.15, 0]}>
          <AtletaVaso tipo="cerveza" b={b} sube={0.35} brilla={0.1 + 0.6 * brilla * (0.7 + 0.3 * Math.sin(b * 30))} colorBrillo={K.lima} />
          <Piso color={K.rosa} brillo={0.3} />
        </group>
      </Escena3D>
      <Titular b={b} a={0.66} z={1.2} y={300} tam={116} color={K.lima} t="¿Y tu músculo?" />
    </AbsoluteFill>
  );
};

// 1 · Después de entrenar: viaje a la fibra y síntesis de proteína ---------------------------
const CORTE1 = 0.38;
const Sintesis: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < CORTE1;
  const t = mix(0, 0.72, lineal(b, 0.03, CORTE1));
  const k = Math.sin((Math.max(0, b) * 5 % 1) * Math.PI) * (1 - entre(b, 0.08, 0.14));
  const av = integra((x) => (x > CORTE1 - 0.02 ? 6.5 : 0), b);
  const repara = cl((b - 0.5) / 0.45) * 0.9;
  const camF = camara(
    [
      { b: CORTE1, p: [0.6, 1.0, 6.4], l: [0, 0.85, 0], fov: 40 },
      { b: 0.66, p: [-0.4, 1.1, 5.8], l: [0, 0.85, 0], fov: 40 },
      { b: 1, p: [0.4, 1.15, 4.4], l: [0, 0.2, 0], fov: 40 },
    ],
    b,
  );
  const cam = fuera ? camViaje(t) : camF;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? undefined : [6, 18]}>
        {fuera ? (
          <Viaje t={t} b={b} ej="sentadilla" k={k} colorBrillo={K.lima} />
        ) : (
          <>
            <Fabrica b={b} av={av} on={1} repara={repara} fuente={[-1.0, 2.6, 0.5]} />
            <Polvo b={b} radio={4} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[...cortesViaje(0.03, CORTE1).slice(0, 2), CORTE1]} />
      <Chip b={b} a={0.03} z={0.2} t="DESPUÉS DE ENTRENAR" x={540} y={1100} color={K.lima} />
      <Chip b={b} a={0.18} z={0.36} t="MÚSCULO → FIBRA" x={540} y={1100} color={K.rosa} />
      {!fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [RIBOS[0][0] - 0.2, RIBOS[0][1] - 0.05, RIBOS[0][2]], t: "Ribosoma", a: 0.42, z: 0.72, o: [-20, 120], color: RIBO_C },
            { p: [-0.75, 2.1, 0.5], t: "Aminoácidos", a: 0.46, z: 0.72, o: [60, -80], color: K.cian },
            { p: [RIBOS[2][0], RIBOS[2][1] + 0.6, RIBOS[2][2]], t: "Proteína nueva", a: 0.52, z: 0.8, o: [-40, -110], color: K.lima },
            { p: [0, 0.25, 0.5], t: b < 0.74 ? "Fibra dañada" : "Reparación", a: 0.6, z: 1, o: [60, 110], color: b < 0.74 ? K.rojo : K.lima },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.66} z={1.2} t="SÍNTESIS DE PROTEÍNA" sub="muscular · repara la fibra" color={K.lima} y={250} tam={84} />
    </AbsoluteFill>
  );
};

// 2 · El alcohol frena la fábrica aunque llegue proteína -------------------------------------
const ETANOLES: { de: V3; a: V3 }[] = Array.from({ length: 8 }).map((_, i) => ({
  de: [2.4 + (i % 3) * 0.4, 0.4 + (i % 4) * 0.6, 0.4 + (i % 2) * 0.3],
  a: [-0.95 + (i % 4) * 0.62, 0.95 + (i % 2) * 0.8 + (i % 3) * 0.1, 0.5 + ((i * 3) % 4) * 0.1],
}));

const Freno: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const act = (x: number) => 1 - 0.9 * entre(x, 0.26, 0.42);
  const av = 0.15 + integra((x) => 6.5 * act(x), b);
  const on = act(b);
  const repara = cl(0.25 * av) * 0.55;
  const batido = entre(b, 0.58, 0.7);
  const SH: V3 = [-0.85, 2.05, 0.4];
  const cam = camara(
    [
      { b: 0, p: [0.6, 1.0, 6.4], l: [0, 0.85, 0], fov: 40 },
      { b: 0.3, p: [0.8, 1.35, 4.2], l: [0.1, 1.15, 0], fov: 40 },
      { b: 0.55, p: [0.4, 1.35, 4.4], l: [0, 1.1, 0], fov: 40 },
      { b: 0.72, p: [-0.5, 1.3, 7.2], l: [-0.3, 1.0, 0], fov: 40 },
      { b: 1, p: [-0.8, 1.25, 6.8], l: [-0.3, 1.0, 0], fov: 40 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={[6, 18]}>
        <Fabrica b={b} av={av} on={on} repara={repara} fuente={batido > 0.05 ? [SH[0] + 0.15, SH[1] - 0.2, SH[2]] : [-1.0, 2.6, 0.5]} acumula={entre(b, 0.45, 0.95)} />
        {ETANOLES.map((e, i) => {
          const f = entre(b, 0.06 + i * 0.025, 0.3 + i * 0.025);
          const q = mix3(e.de, e.a, f);
          return <Etanol key={i} p={[q[0], q[1] + Math.sin(b * 6 + i) * 0.04, q[2]]} escala={0.8} giro={b * 2 + i} op={Math.min(1, f * 5)} />;
        })}
        {batido > 0.01 ? (
          <group position={SH} rotation={[0, 0, -0.55]} scale={batido}>
            <Shaker escala={5} nivel={0.7} />
          </group>
        ) : null}
        <Polvo b={b} radio={4} />
      </Escena3D>
      <Destello b={b} en={[0.42]} color={ETANOL_C} />
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: ETANOLES[3].a, t: "Alcohol (etanol)", a: 0.24, z: 0.56, o: [-40, -120], color: ETANOL_C },
          { p: [RIBOS[1][0], RIBOS[1][1] - 0.1, RIBOS[1][2]], t: "Ribosomas: se frenan", a: 0.42, z: 0.62, o: [-30, 150], color: "#b0bcbb" },
          { p: [SH[0] + 0.25, SH[1] + 0.1, SH[2]], t: "Batido de proteína", a: 0.66, z: 1, o: [80, 40], color: K.lima },
          { p: [RIBOS[2][0], RIBOS[2][1] + 0.5, RIBOS[2][2]], t: "Aminoácidos sin usar", a: 0.76, z: 1, o: [-20, 140], color: K.cian },
        ]}
      />
      <Chip b={b} a={0.03} z={0.3} t="EN UN ESTUDIO" x={540} y={330} color={K.suave} />
      <Dato b={b} a={0.4} z={1.2} t="SÍNTESIS ↓" sub="la fábrica de proteína se frena" color={ETANOL_C} y={250} tam={104} />
      <Chip b={b} a={0.66} z={1.2} t="AUNQUE HUBO PROTEÍNA" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 3 · Sueño: la segunda mitad de la noche se interrumpe -----------------------------------
const Sueno: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const panel = visible(b, 0.24, 0.72, 0.06);
  const hasta = lineal(b, 0.27, 0.52);
  const fant = entre(b, 0.5, 0.58);
  const rec = entre(b, 0.74, 0.9);
  const brilla = 0.55 * (1 - rec) + 0.08;
  const H: V3 = [0.1, 1.95, 0.7];
  const cam = camara(
    [
      { b: 0, p: [1.0, 1.5, 6.0], l: [0.1, 0.45, 0], fov: 38 },
      { b: 0.22, p: [0.6, 1.4, 5.2], l: [0.1, 0.5, 0], fov: 38 },
      { b: 0.32, p: [0.3, 1.7, 5.9], l: [0.1, 1.35, 0.4], fov: 38 },
      { b: 0.66, p: [-0.2, 1.75, 5.6], l: [0.1, 1.35, 0.4], fov: 38 },
      { b: 0.8, p: [0.9, 1.6, 3.4], l: [0.1, 0.45, 0], fov: 38 },
      { b: 1, p: [1.2, 1.5, 3.0], l: [0.1, 0.45, 0], fov: 38 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#0b1a33" luz={0.75}>
        <Dormitorio5 />
        <EnCama b={b} brilla={brilla * (0.75 + 0.25 * Math.sin(b * 18))} colorBrillo={rec > 0.3 ? K.rojo : K.lima} />
        <Zzz b={b} p={CABEZA5} />
        {panel > 0.01 ? (
          <group position={H} scale={[1, panel, 1]}>
            <mesh position={[0, -0.45, -0.06]}>
              <boxGeometry args={[1.95, 1.35, 0.04]} />
              <meshPhysicalMaterial color="#0c2328" transparent opacity={0.9} roughness={0.6} />
            </mesh>
            <LineaSueno hasta={hasta} alterada={1} fantasma={fant} ancho={1.7} />
          </group>
        ) : null}
      </Escena3D>
      {panel > 0.01 ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [H[0] - 0.9, H[1] + 0.06, H[2]], t: "Despierto", a: 0.27, z: 0.72, color: K.amarillo, tam: 24, ancla: "izq" },
            { p: [H[0] - 0.9, H[1] - 0.98, H[2]], t: "Profundo", a: 0.27, z: 0.72, color: "#7f9fff", tam: 24, ancla: "izq" },
            { p: [H[0] - 0.42, H[1] + 0.2, H[2]], t: "1.ª mitad", a: 0.3, z: 0.72, color: K.cian, tam: 32 },
            { p: [H[0] + 0.42, H[1] + 0.2, H[2]], t: "2.ª mitad", a: 0.4, z: 0.72, color: K.rojo, tam: 32 },
            { p: [H[0] + 0.42, H[1] - 0.83, H[2]], t: "línea tenue: sin alcohol", a: 0.56, z: 0.72, color: "#c9d6ff", tam: 22 },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.06} z={1.2} t="SUEÑO ↓" sub="el alcohol lo empeora" color={K.morado} y={250} tam={104} />
      <Chip b={b} a={0.44} z={0.72} t="SUEÑO INTERRUMPIDO" x={540} y={1100} color={K.rojo} />
      <Chip b={b} a={0.76} z={1.2} t="RECUPERACIÓN ↓" x={540} y={1100} color={K.rojo} />
    </AbsoluteFill>
  );
};

// 4 · Deshidratación: el alcohol frena la ADH y los riñones sueltan agua --------------------
const HIP: V3 = [0, 2.12, 0.25];
const RIN_Y = -0.6;
const RUTA_ADH = (l: number): V3[] => [
  [HIP[0] + 0.05, HIP[1] - 0.1, HIP[2]],
  [0.45, 1.45, 0.1],
  [0.25, 0.75, -0.2],
  [0, RIN_Y + 0.6, -0.3],
  [0, RIN_Y + 0.1, -0.3],
  [l * 0.75, RIN_Y + 0.05, 0.1],
];
const ETA_HIP: V3[] = Array.from({ length: 6 }).map((_, i) => [
  HIP[0] + Math.cos((i / 6) * Math.PI * 2) * 0.42,
  HIP[1] + Math.sin((i / 6) * Math.PI * 2) * 0.3,
  HIP[2] + 0.15,
]);

const Deshidrata: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const CORTE = 0.72;
  const fibra = b >= CORTE;
  const corta = 0.32;
  const tache = entre(b, 0.34, 0.4);
  const orina = entre(b, 0.46, 0.64);
  const agua = 1 - entre(b, 0.76, 0.96);
  const cam = fibra
    ? camara(
        [
          { b: CORTE, p: [0, 2.4, 5.0], l: [0, -0.1, 0], fov: 40 },
          { b: 1, p: [0.7, 2.2, 4.5], l: [0, -0.15, 0], fov: 40 },
        ],
        b,
      )
    : camara(
        [
          { b: 0, p: [0.7, 1.5, 8.6], l: [0, 1.4, 0], fov: 42 },
          { b: 0.12, p: [0.6, 1.5, 8.2], l: [0, 1.4, 0], fov: 42 },
          { b: 0.24, p: [0.6, 2.25, 3.3], l: [0, 2.05, 0], fov: 40 },
          { b: 0.4, p: [0.3, 2.2, 3.2], l: [0, 2.0, 0], fov: 40 },
          { b: 0.52, p: [0.6, -0.9, 5.2], l: [0, -1.0, 0], fov: 40 },
          { b: CORTE, p: [0.2, -0.9, 4.8], l: [0, -1.05, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fibra ? [6, 18] : undefined}>
        {fibra ? (
          <>
            <FibraCorteAgua b={b} glu={0} agua={agua} desinfla={1 - agua} />
            <Polvo b={b} radio={4} />
          </>
        ) : (
          <>
            <Cerebro p={[0, 2.75, -0.1]} escala={1} brillo={0.05} />
            <group position={HIP}>
              <Hipofisis escala={1.8} brillo={0.6 * (1 - tache)} />
            </group>
            {tache > 0.01 ? <F2Tacha p={[HIP[0], HIP[1], HIP[2] + 0.35]} tam={0.25 * tache} op={tache} /> : null}
            <Tubo puntos={RUTA_ADH(1).slice(0, 4)} radio={0.05} color="#c4162c" opacidad={0.45} />
            <group position={[0, RIN_Y, 0]}>
              <Rinones brillo={0.15 * (1 - tache)} />
              <OrinaSale b={b} k={orina} />
            </group>
            {Array.from({ length: 20 }).map((_, j) => {
              const nace = (j - 8) * 0.035;
              if (nace > corta) return null;
              const f = (b - nace) / 0.3;
              if (f <= 0 || f >= 1) return null;
              const q = enRuta(RUTA_ADH(j % 2 ? 1 : -1), f);
              return <MolADH key={j} p={q} escala={0.9} giro={b * 3 + j} op={Math.min(1, (1 - f) * 8)} />;
            })}
            {ETA_HIP.map((e, i) => {
              const f = entre(b, 0.15 + i * 0.02, 0.3 + i * 0.02);
              const q = mix3([e[0] + 1.6, e[1] - 0.4 + i * 0.1, e[2] + 0.3], e, f);
              return <Etanol key={i} p={[q[0], q[1] + Math.sin(b * 7 + i) * 0.03, q[2]]} escala={0.5} giro={b * 2 + i} op={Math.min(1, f * 5)} />;
            })}
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[CORTE]} color={K.cian} />
      {!fibra ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [HIP[0] - 0.12, HIP[1] - 0.1, HIP[2]], t: "Hipófisis", a: 0.03, z: 0.42, o: [-80, -70], color: "#ffb3c1" },
            { p: [0.45, 1.45, 0.1], t: "Hormona antidiurética (ADH)", a: 0.06, z: 0.3, o: [-60, 90], color: ADH_C },
            { p: [-0.85, RIN_Y + 0.2, 0.3], t: "Riñones", a: 0.04, z: 0.2, o: [-30, -80], color: "#ff9aa5" },
            { p: ETA_HIP[1], t: "Alcohol", a: 0.26, z: 0.44, o: [70, -60], color: ETANOL_C },
            { p: [-0.85, RIN_Y + 0.2, 0.3], t: "Riñones", a: 0.46, z: CORTE, o: [-30, -90], color: "#ff9aa5" },
            { p: [0.2, RIN_Y - 1.0, 0.25], t: "Más orina", a: 0.54, z: CORTE, o: [80, -20], color: K.cian },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.02} z={0.24} t="TE DESHIDRATA" color={K.cian} y={250} tam={104} />
      <Chip b={b} a={0.36} z={0.5} t="ADH FRENADA" x={540} y={1100} color={ETANOL_C} />
      <Chip b={b} a={0.52} z={CORTE} t="SALE MÁS AGUA" x={540} y={1100} color={K.cian} />
      <Dato b={b} a={CORTE + 0.03} z={1.2} t="FIBRA CON MENOS AGUA" color={K.cian} y={250} tam={80} />
    </AbsoluteFill>
  );
};

// 5 · Mensaje: no justo después de entrenar, y con agua ------------------------------------
const Mensaje: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const CORTE = 0.58;
  const fin = b >= CORTE;
  const flecha = entre(b, 0.2, 0.3);
  const tarro = entre(b, 0.28, 0.36);
  const tache = entre(b, 0.38, 0.44);
  const cam = fin
    ? camara(
        [
          { b: CORTE, p: [0.7, 1.2, 5.6], l: [0.15, 1.0, 0], fov: 38 },
          { b: 1, p: [0.35, 1.15, 5.0], l: [0.15, 1.0, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: 0, p: [0.5, 2.4, 4.0], l: [0, 2.2, 0], fov: 40 },
          { b: 0.26, p: [0.3, 1.85, 5.6], l: [0, 1.6, 0], fov: 40 },
          { b: CORTE, p: [-0.3, 1.75, 5.2], l: [0, 1.6, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {fin ? (
          <>
            <group position={[-0.25, 0, 0]} rotation={[0, 0.15, 0]}>
              <AtletaVaso tipo="agua" b={b} sube={entre(b, 0.6, 0.75) * 0.5} brilla={0.25} colorBrillo={K.cian} />
              <Piso color={K.cian} />
            </group>
            <mesh position={[0.6, 0.36, 0.15]}>
              <cylinderGeometry args={[0.19, 0.16, 0.72, 32]} />
              <meshStandardMaterial color="#20343a" roughness={0.6} />
            </mesh>
            <group position={[0.6, 0.73, 0.15]} scale={0.22}>
              <VasoAgua b={b} polvo={0} />
            </group>
          </>
        ) : (
          <>
            <Mancuerna p={[0, 2.3, 0]} escala={1.0} giro={0.15 + Math.sin(b * 6) * 0.08} />
            <Reloj3D p={[0.72, 1.72, 0]} r={0.26} hora={2 + b * 3} color={K.lima} />
            {flecha > 0.01 ? <F2Flecha a={[0, 2.05, 0]} b={[0, mix(2.0, 1.7, flecha), 0]} color={K.lima} r={0.05} op={flecha} /> : null}
            <group position={[0, 1.32, 0]} scale={tarro * 3.4}>
              <Tarro b={b} />
            </group>
            {tache > 0.01 ? <F2Tacha p={[0, 1.34, 0.3]} tam={0.45 * tache} op={tache} /> : null}
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[CORTE]} color={K.cian} />
      {!fin ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [0, 2.62, 0], t: "ENTRENAR", a: 0.04, z: 0.42, color: K.lima, tam: 64, anton: true },
          ]}
        />
      ) : null}
      <Chip b={b} a={0.02} z={0.34} t="SIN REGAÑOS" x={540} y={1100} color={K.suave} />
      <Dato b={b} a={0.42} z={CORTE} t="NO JUSTO DESPUÉS" sub="de entrenar" color={K.rojo} y={250} tam={96} />
      <Dato b={b} a={0.66} z={1.2} t="+ AGUA" sub="acompáñalo con agua" color={K.cian} y={250} tam={110} />
      <Chip b={b} a={0.74} z={1.2} t="TOMA AGUA" x={540} y={1100} color={K.cian} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaCompartir
    textos={textos}
    pregunta={<>¿Entrenas al día siguiente de una <span style={{ color: K.amarillo }}>fiesta</span>? 👇</>}
    escribe="Yo sí entreno…"
    cta="Mándaselo a tu compa de gym que no se pierde una posada"
  />
);

const T = [
  "¿Qué le pasa a tu músculo después de una posada?",
  "Después de entrenar, tu músculo se repara fabricando proteína nueva. Eso se llama **síntesis de proteína muscular**.",
  "En un estudio, tomar mucho alcohol después de entrenar la **redujo**, aunque los participantes también tomaron proteína.",
  "Además, el alcohol **empeora tu sueño**, sobre todo en la segunda mitad de la noche, y dormir es cuando más te recuperas.",
  "Y te **deshidrata**: frena la hormona que le dice a tus riñones que guarden agua, y terminas orinando más.",
  "Sin regaños: si vas a tomar, que no sea **justo después de entrenar**, y acompáñalo con **agua**.",
  "¿Entrenas al día siguiente de una fiesta? Cuéntame abajo, y mándaselo a tu compa de gym que no se pierde una posada.",
];

const ESCENAS = [Gancho, Sintesis, Freno, Sueno, Deshidrata, Mensaje, Final];

export const ALCOHOL: ShortDef = {
  id: "Short-Alcohol",
  titulo: "¿Qué le pasa a tu músculo después de una posada?",
  gancho: <>¿Qué le pasa a tu <span style={{ color: K.lima }}>músculo</span> después de una posada? 🍺</>,
  aviso: "Contenido para mayores de edad. Si tomas, hazlo con moderación.",
  planos: ESCENAS.map((Escena, i) => ({ id: `alcohol-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
