// Short: ¿Pierdes el músculo en vacaciones?
// Fuentes: Ogasawara et al. 2013 (Eur J Appl Physiol); Seaborne et al. 2018 (Sci Rep); Psilander et al. 2019 (J Appl Physiol).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, camara, entre, lineal, mix, PlanoDef, useBeat, V3 } from "../fisio/motor";
import { Polvo, Tubo } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Atleta, Huevo, Pechuga, Piso, Plato } from "./modelos";
import { Sol } from "./modelos-ayunas";
import { Escalera, PulsoC } from "./modelos-calambres";
import { F2_COL, F2Fibra, f2Polilinea } from "./modelos-fibras";
import { F3Nervio, F3Placa, F3Soma } from "./modelos-fibras3";
import { CalendarioSemanas } from "./modelos-principiante";
import { Barra3D, Rotulos } from "./modelos-sueno";
import {
  Agua,
  Cerebro,
  CurvaRecupera,
  FibraCorteAgua,
  FibraNucleos,
  GotasFuera,
  LineaSemanas,
  Maleta,
  Nadador,
  NUC_FIB,
  NucleoMemoria,
  Playa,
  puntoSube,
  Sombrilla,
  xGen,
  xSemana,
} from "./modelos-vacaciones";
import { Igual, Mancuerna, manoHumano } from "./modelos-ventana";
import { camViaje, cortesViaje, Viaje } from "./viaje";

const POSE_MALETA = { hombro: [0, 0, 0.2] as [number, number, number], codo: -0.12 };

// 0 · Gancho: atleta con maleta en la playa; la mancuerna se queda atras; 2 semanas ------------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const anda = entre(b, 0.0, 0.7);
  const fase = b * 26;
  const pos: V3 = [mix(0.3, 0.1, anda), 0, mix(-1.5, -0.5, anda)];
  const mano = manoHumano(POSE_MALETA.hombro, POSE_MALETA.codo, 1);
  const cal = entre(b, 0.12, 0.22) * (1 - entre(b, 0.5, 0.58));
  const dias = lineal(b, 0.2, 0.5);
  const cam = camara(
    [
      { b: 0, p: [0.9, 1.5, 7.2], l: [0, 0.68, -0.8], fov: 36 },
      { b: 1, p: [-0.5, 1.35, 6.6], l: [0, 0.68, -0.5], fov: 36 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#12424a">
        <Sol p={[1.6, 3.6, -9]} r={0.6} />
        <Playa b={b} />
        <Sombrilla p={[-0.95, 0, -1.3]} />
        <Mancuerna p={[0.55, 0.2, -2.3]} escala={0.8} giro={0.0} color="#3a4048" />
        <group position={pos} rotation={[0, -0.25, 0]}>
          <Humano
            fase={fase}
            marcha={0.55 * (1 - entre(b, 0.66, 0.74))}
            musculo={0.8}
            brilla={0.12}
            pose={{ hombroD: POSE_MALETA.hombro, codoD: POSE_MALETA.codo }}
          />
          <group position={[mano[0], mano[1] + 0.02, mano[2]]}>
            <Maleta escala={1} />
          </group>
        </group>
        {cal > 0.01 ? (
          <group position={[-0.5, 1.5, 0.4]} scale={0.72 * cal}>
            <CalendarioSemanas semanas={2} marca={dias} color={K.cian} cab={K.naranja} />
          </group>
        ) : null}
      </Escena3D>
      <Chip b={b} a={0.14} z={0.56} t={dias >= 0.99 ? "2 SEMANAS SIN GYM" : "VACACIONES"} x={540} y={1100} color={K.cian} />
      <Titular b={b} a={0.56} z={1.1} y={250} tam={112} t={<>¿Pierdes <span style={{ color: K.rojo }}>todo</span> tu músculo?</>} />
    </AbsoluteFill>
  );
};

// 1 · Fuerza baja un poco, el musculo casi no cambia ------------------------------------------------
const FyM: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuerza = 1 - 0.13 * entre(b, 0.34, 0.52);
  const musc = 1 - 0.025 * entre(b, 0.56, 0.74);
  const barras = entre(b, 0.18, 0.3);
  const cam = camara(
    [
      { b: 0, p: [0.5, 1.4, 7.0], l: [0, 0.6, -0.6], fov: 36 },
      { b: 0.25, p: [0.2, 1.3, 6.8], l: [0, 0.5, -0.4], fov: 36 },
      { b: 1, p: [-0.4, 1.25, 6.6], l: [0, 0.5, -0.4], fov: 36 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <group position={[0, 0, -1.6]}>
          <Atleta ej="flex" k={0.5 + 0.5 * Math.sin(b * 12)} brilla={0.25} colorBrillo={K.lima} />
          <Piso color={K.lima} brillo={0.3} />
        </group>
        <group position={[-0.62, 0, 0.6]} scale={[1, barras, 1]}>
          <Barra3D valor={fuerza} color={K.naranja} alto={0.75} r={0.13} />
        </group>
        <group position={[0.62, 0, 0.6]} scale={[1, barras, 1]}>
          <Barra3D valor={musc} color={K.lima} alto={0.75} r={0.13} />
        </group>
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [-0.62, 1.32, 0.6], t: "FUERZA", a: 0.22, z: 1.1, color: K.naranja, tam: 44, anton: true },
          { p: [0.62, 1.32, 0.6], t: "MÚSCULO", a: 0.26, z: 1.1, color: K.lima, tam: 44, anton: true },
          { p: [-0.62, 0.4, 0.75], t: "− un poco", a: 0.42, z: 1.1, color: K.tinta, tam: 40, anton: true },
          { p: [0.62, 0.4, 0.75], t: "≈ igual", a: 0.64, z: 1.1, color: K.tinta, tam: 44, anton: true },
        ]}
      />
      <Dato b={b} a={0.03} z={1.1} t="Pocas semanas sin entrenar" color={K.cian} y={250} tam={78} />
      <Chip b={b} a={0.7} z={1.1} t="CASI NO SE VA" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 2 · Viaje a la fibra: sale glucogeno y agua, se "desinfla" un poco; las miofibrillas siguen igual -------
const VI2 = 0.3;

const Desinfla: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < VI2;
  const t = lineal(b, 0, VI2) * 0.72;
  const glu = 1 - 0.75 * entre(b, 0.38, 0.7);
  const agua = 1 - 0.85 * entre(b, 0.42, 0.8);
  const des = entre(b, 0.45, 0.85);
  const resalta = entre(b, 0.7, 0.8);
  const cam = fuera
    ? camViaje(t)
    : camara(
        [
          { b: VI2, p: [0, 2.6, 4.9], l: [0, -0.15, 0], fov: 40 },
          { b: 1, p: [0.6, 2.3, 4.4], l: [0, -0.2, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={fuera ? undefined : [7, 20]}>
        {fuera ? (
          <Viaje t={t} b={b} ej="parado" colorBrillo={K.cian} />
        ) : (
          <>
            <FibraCorteAgua b={b} glu={glu} agua={agua} desinfla={des} resalta={resalta} />
            <GotasFuera k={entre(b, 0.45, 0.95)} />
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[...cortesViaje(0, VI2 / 0.72).slice(0, 2), VI2]} color={K.cian} />
      {!fuera ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [0.25, 0.55, 1.3], t: "glucógeno y agua", a: 0.42, z: 1.1, color: K.cian, tam: 44, anton: true, ancla: "centro" },
            { p: [0, -0.75, 1.1], t: "fibras: igual", a: 0.72, z: 1.1, color: K.lima, tam: 54, anton: true },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.36} z={1.1} t="No pierdes fibras" sub="se va glucógeno y agua" color={K.cian} y={250} tam={88} />
    </AbsoluteFill>
  );
};

// 3 · Memoria: marcas en los genes que se quedan aunque el tamano regrese ------------------------------
const M1 = 0.26;
const M2 = 0.7;
const N_GEN = 4;

const Memoria: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fase = b < M1 ? 0 : b < M2 ? 1 : 2;
  const pulso = 0.5 + 0.5 * Math.sin(b * 28);
  const genes = Array.from({ length: N_GEN }).map((_, i) => entre(b, 0.3 + i * 0.03, 0.4 + i * 0.03));
  const marcas = Array.from({ length: N_GEN }).map((_, i) => entre(b, 0.4 + i * 0.05, 0.5 + i * 0.05));
  const R = mix(0.95, 0.78, entre(b, 0.76, 0.92));
  const nuc: V3 = [NUC_FIB[1][0], NUC_FIB[1][1], 0.95 * 0.82];
  const cam =
    fase === 0
      ? camara(
          [
            { b: 0, p: [0.4, 0.5, 7.4], l: [0, -0.6, 0], fov: 40 },
            { b: 0.08, p: [0.3, 0.4, 7.0], l: [0, -0.6, 0], fov: 40 },
            { b: M1, p: [nuc[0], nuc[1] + 0.05, nuc[2] + 0.5], l: [nuc[0], nuc[1] - 0.05, nuc[2]], fov: 40 },
          ],
          b,
        )
      : fase === 1
        ? camara(
            [
              { b: M1, p: [0, 0.5, 3.9], l: [0, -0.25, 0], fov: 40 },
              { b: M2, p: [-0.5, 0.4, 4.9], l: [0, -0.3, 0], fov: 40 },
            ],
            b,
          )
        : camara(
            [
              { b: M2, p: [0.3, 0.3, 5.2], l: [0, -0.55, 0], fov: 40 },
              { b: 1, p: [-0.4, 0.4, 7.2], l: [0, -0.6, 0], fov: 40 },
            ],
            b,
          );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[6, 20]}>
        {fase === 1 ? (
          <NucleoMemoria p={[0, 0, 0]} r={1.2} genes={genes} marcas={marcas} giro={b * 2} pulso={pulso} />
        ) : (
          <FibraNucleos R={fase === 0 ? 0.95 : R} marcas={fase === 0 ? 0 : 0.7 + 0.3 * pulso} />
        )}
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Destello b={b} en={[M1, M2]} color={K.lima} />
      {fase === 0 ? (
        <Etiquetas cam={cam} b={b} items={[{ p: nuc, t: "Núcleo", a: 0.06, z: 0.2, o: [60, 130], color: "#8fa6ff" }]} />
      ) : null}
      {fase === 1 ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [xGen(0, N_GEN, 1.2), 0.0, 0.1], t: "Genes", a: 0.32, z: 0.72, o: [60, 150], color: K.cian },
            { p: [xGen(3, N_GEN, 1.2), 0.39, 0.1], t: "Marcas", a: 0.52, z: 0.72, o: [-40, -130], color: K.lima },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.04} z={1.1} t={<>Tu músculo tiene <span style={{ color: K.tinta }}>MEMORIA</span> 🧠💪</>} color={K.lima} y={250} tam={70} />
      <Chip b={b} a={0.46} z={M2} t="DURAN MESES" x={540} y={1100} color={K.lima} />
      <Chip b={b} a={0.72} z={0.84} t="EL TAMAÑO REGRESA…" x={540} y={1100} color={K.tinta} />
      <Chip b={b} a={0.84} z={1.1} t="…LAS MARCAS SE QUEDAN" x={540} y={1100} color={K.lima} />
      <Chip b={b} a={0.3} z={1.1} t="Seaborne et al. 2018" x={540} y={470} color={K.suave} />
    </AbsoluteFill>
  );
};

// 4 · Ogasawara 2013: 24 semanas continuas vs pausas de 3 cada 6; mismo musculo final ----------------
const N_SEM = 24;
const PASO = 0.105;
const CONT = Array.from({ length: N_SEM }).map(() => false);
const PAUSAS = Array.from({ length: N_SEM }).map((_, i) => (i >= 6 && i < 9) || (i >= 15 && i < 18));
const FILAS = [
  { y: 0.75, patron: CONT, t: "SIN PARAR", color: K.lima },
  { y: -0.55, patron: PAUSAS, t: "CON PAUSAS", color: K.cian },
];
const ALTO_G = 0.6;
/** Ganancia (0..1) a la semana s: continua lineal; con pausas sube, baja un poco y recupera rapido. */
const NODOS_P: [number, number][] = [
  [0, 0],
  [6, 0.25],
  [9, 0.21],
  [15, 0.62],
  [18, 0.57],
  [24, 1],
];
const ganancia = (fila: number, s: number) => {
  if (fila === 0) return s / N_SEM;
  for (let i = 1; i < NODOS_P.length; i++) {
    const [s0, g0] = NODOS_P[i - 1];
    const [s1, g1] = NODOS_P[i];
    if (s <= s1) return mix(g0, g1, (s - s0) / (s1 - s0));
  }
  return 1;
};
const ptoG = (fila: number, s: number): V3 => [xSemana(0, N_SEM, PASO) - PASO / 2 + (s / N_SEM) * N_SEM * PASO, FILAS[fila].y + 0.18 + ALTO_G * ganancia(fila, s), 0];

const Pausas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const sem = lineal(b, 0.1, 0.72) * N_SEM;
  const fin = entre(b, 0.74, 0.82);
  const pulso = 0.5 + 0.5 * Math.sin(b * 30);
  const cam = camara(
    [
      { b: 0, p: [0.4, 0.1, 8.6], l: [0.05, -0.35, 0], fov: 42 },
      { b: 1, p: [-0.4, 0.0, 8.3], l: [0.05, -0.35, 0], fov: 42 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[10, 26]}>
        {FILAS.map((f, i) => {
          const n = Math.max(2, Math.round(sem * 3));
          const pts = Array.from({ length: n }).map((_, k) => ptoG(i, (k / (n - 1)) * Math.max(0.05, sem)));
          const ult = pts[pts.length - 1];
          const enPausa = f.patron[Math.min(N_SEM - 1, Math.floor(sem))] && sem < N_SEM;
          return (
            <group key={i}>
              <group position={[0, f.y, 0]}>
                <LineaSemanas patron={f.patron} marca={sem / N_SEM} paso={PASO} />
              </group>
              {sem > 0.05 ? <Tubo puntos={pts} radio={0.035} color={f.color} emisivo={0.7} segmentos={n * 2} /> : null}
              {sem > 0.05 ? (
                <mesh position={ult}>
                  <sphereGeometry args={[0.07 + fin * 0.04 * pulso, 16, 12]} />
                  <meshStandardMaterial color="#ffffff" emissive={enPausa ? K.cian : f.color} emissiveIntensity={1.2} />
                </mesh>
              ) : null}
              {enPausa ? <Sol p={[xSemana(N_SEM - 1, N_SEM, PASO) + 0.05, f.y + 0.95, -0.2]} r={0.1} /> : null}
            </group>
          );
        })}
        {fin > 0.01 ? <Igual p={[1.48, (ptoG(0, N_SEM)[1] + ptoG(1, N_SEM)[1]) / 2, 0]} escala={1.0 * fin} color={K.lima} /> : null}
        <Polvo b={b} radio={7} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          ...FILAS.map((f, i) => ({ p: [xSemana(0, N_SEM, PASO) - 0.05, f.y + 0.5, 0] as V3, t: f.t, a: 0.06 + i * 0.05, z: 1.1, color: f.color, tam: 40, anton: true, ancla: "izq" as const })),
          { p: [xSemana(7, N_SEM, PASO), FILAS[1].y - 0.22, 0], t: "pausa", a: 0.32, z: 1.1, color: K.cian, tam: 26, ancla: "centro" as const },
          { p: [xSemana(16, N_SEM, PASO), FILAS[1].y - 0.22, 0], t: "pausa", a: 0.52, z: 1.1, color: K.cian, tam: 26, ancla: "centro" as const },
        ]}
      />
      <Dato b={b} a={0.03} z={0.74} t="24 semanas" sub="pausa de 3 semanas cada 6" color={K.cian} y={250} tam={96} />
      <Dato b={b} a={0.76} z={1.1} t="Mismo músculo" sub="al final de las 24 semanas" color={K.lima} y={250} tam={96} />
      <Chip b={b} a={0.78} z={1.1} t="Ogasawara et al. 2013" x={540} y={1150} color={K.suave} />
    </AbsoluteFill>
  );
};

// 5 · Recuperacion: al regresar la curva sube mucho mas empinada que la primera vez -------------------
const Recupera: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const p1 = lineal(b, 0.06, 0.42);
  const p2 = lineal(b, 0.5, 0.66);
  const cam = camara(
    [
      { b: 0, p: [0.5, 0.0, 7.8], l: [0, -0.5, 0], fov: 40 },
      { b: 1, p: [-0.4, 0.1, 7.4], l: [0, -0.5, 0], fov: 40 },
    ],
    b,
  );
  const W = 2.5;
  const H = 1.8;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[9, 22]}>
        <CurvaRecupera prog1={p1} prog2={p2} ancho={W} alto={H} meta={entre(b, 0.4, 0.46)} />
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [W / 2 - 0.05, -H / 2 - 0.28, 0], t: "tiempo", a: 0.04, z: 1.1, color: K.suave, tam: 30, ancla: "der" },
          { p: [-W / 2 + 0.05, H / 2 + 0.2, 0], t: "músculo", a: 0.04, z: 1.1, color: K.suave, tam: 30, ancla: "izq" },
          { p: [puntoSube(0.62, 1.6, W, H)[0] + 0.1, puntoSube(0.62, 1.6, W, H)[1] - 0.3, 0], t: "1ª VEZ", a: 0.24, z: 1.1, color: K.lima, tam: 46, anton: true, ancla: "izq" },
          { p: [puntoSube(0.13, 9, W, H)[0] + 0.14, puntoSube(0.13, 9, W, H)[1] - 0.22, 0], t: "AL REGRESAR", a: 0.58, z: 1.1, color: K.cian, tam: 46, anton: true, ancla: "izq" },
        ]}
      />
      <Dato b={b} a={0.03} z={0.48} t="La 1ª vez: lento" sub="ganar músculo cuesta tiempo" color={K.lima} y={250} tam={92} />
      <Dato b={b} a={0.5} z={1.1} t="Al regresar: rápido" sub="mucho más que la primera vez" color={K.cian} y={250} tam={92} />
      <Chip b={b} a={0.7} z={1.1} t="RECUPERAS MÁS RÁPIDO" x={540} y={1100} color={K.cian} />
    </AbsoluteFill>
  );
};

// 6 · Sistema nervioso: la via cerebro -> motoneurona -> fibra se conserva ------------------------------
const N1 = 0.38;
const RUTA_CUERPO: V3[] = [
  [0, 1.64, 0.02],
  [0, 1.5, -0.03],
  [0.12, 1.47, -0.01],
  [0.24, 1.44, 0.03],
  [0.27, 1.3, 0.06],
];
const SOMAS: V3[] = [
  [-0.55, -0.05, 0],
  [0, -0.12, 0],
  [0.55, -0.05, 0],
];
const FIBRA_Y = -0.9;
const CEREBRO_Y = 1.0;
const rutaNervio = (i: number): V3[] => [
  [(i - 1) * 0.12, CEREBRO_Y - 0.3, 0.05],
  [(i - 1) * 0.12, 0.45, 0.15],
  [SOMAS[i][0] * 0.6, 0.15, 0.1],
  SOMAS[i],
];
const rutaAxon = (i: number): V3[] => [SOMAS[i], [SOMAS[i][0] * 1.1, -0.45, 0.1], [SOMAS[i][0] * 1.3, FIBRA_Y + 0.2, 0.12]];

const Nervioso: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < N1;
  const k = Math.sin(((b * 5) % 1) * Math.PI);
  const via = entre(b, 0.08, 0.2);
  const sesion = 1 + Math.min(2, Math.floor(entre(b, 0.58, 0.9) * 3));
  const act = [0.35, 0.7, 1][sesion - 1] * entre(b, N1, N1 + 0.08);
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.7, 1.3, 6.2], l: [0, 0.68, 0], fov: 36 },
          { b: 0.2, p: [0.5, 1.4, 4.4], l: [0.05, 1.0, 0], fov: 36 },
          { b: N1, p: [0.3, 1.6, 1.9], l: [0.1, 1.5, 0], fov: 36 },
        ],
        b,
      )
    : camara(
        [
          { b: N1, p: [0.3, 0.5, 9.4], l: [0, -0.35, 0], fov: 40 },
          { b: 1, p: [-0.4, 0.4, 8.8], l: [0, -0.35, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={fuera ? undefined : [8, 22]}>
        {fuera ? (
          <>
            <Atleta ej="curl" k={k} brilla={0.1 + 0.3 * via * k} colorBrillo={F2_COL.nervio} musculo={0.55} />
            <Piso color={F2_COL.nervio} brillo={0.3} />
            <Cerebro p={[0, 1.69, 0.0]} escala={0.27} brillo={via} />
            <F3Nervio pts={RUTA_CUERPO} z={via} r={0.012} act={via} />
            {via > 0.99 ? <PulsoC p={f2Polilinea(RUTA_CUERPO, (b * 4) % 1)} r={0.018} /> : null}
          </>
        ) : (
          <>
            <Cerebro p={[0, CEREBRO_Y, -0.1]} escala={0.7} brillo={act} />
            <group position={[0, FIBRA_Y, 0]} rotation={[0, 0, Math.PI / 2]}>
              <F2Fibra p={[0, 0, 0]} color={F2_COL.I} r={0.2} alto={2.4} act={act * 0.5} seed="vf" />
            </group>
            {SOMAS.map((s, i) => {
              const ini = ((b * 3.2 + i * 0.22) % 1) * 2;
              return (
                <group key={i}>
                  <F3Nervio pts={rutaNervio(i)} r={0.022} act={act} />
                  <F3Soma p={s} tam={0.13} act={act} seed={`vs${i}`} />
                  <F3Nervio pts={rutaAxon(i)} r={0.022} act={act} />
                  <F3Placa p={rutaAxon(i)[2]} act={act} />
                  {b > N1 + 0.05 && ini < 1 ? <PulsoC p={f2Polilinea(rutaNervio(i), ini)} r={0.045} /> : null}
                  {b > N1 + 0.05 && ini >= 1 ? <PulsoC p={f2Polilinea(rutaAxon(i), ini - 1)} r={0.045} /> : null}
                </group>
              );
            })}
            <Polvo b={b} radio={6} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[N1]} color={F2_COL.nervio} />
      {fuera ? <Etiquetas cam={cam} b={b} items={[{ p: [0, 1.72, 0.05], t: "Cerebro", a: 0.1, z: N1, o: [-150, -90], color: "#ff9fb4" }]} /> : null}
      {!fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [SOMAS[2][0] + 0.1, SOMAS[2][1], 0], t: "Neuronas motoras", a: N1 + 0.06, z: 1.1, o: [50, -170], color: F2_COL.nervio },
            { p: [-0.9, FIBRA_Y + 0.1, 0.2], t: "Músculo", a: N1 + 0.1, z: 1.1, o: [-20, -150], color: "#ff8f9a" },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.03} z={1.1} t="Tu sistema nervioso recuerda" sub={b < 0.55 ? "técnica y coordinación" : "vuelven en pocas sesiones"} color={F2_COL.nervio} y={250} tam={72} />
      <Chip b={b} a={0.58} z={1.1} t={`SESIÓN ${sesion}`} x={840} y={640} color={F2_COL.nervio} />
    </AbsoluteFill>
  );
};

// 7 · Vacaciones activas: camina, nada, come proteina; al volver, escalera de cargas ------------------
const ST = { camina: 0, nada: 0.2, come: 0.37, carga: 0.62 };
const X_NADA = 6;
const X_COME = 12;
const X_CARGA = 18;

const Activas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const est = b < ST.nada ? 0 : b < ST.come ? 1 : b < ST.carga ? 2 : 3;
  const sube = entre(b, 0.7, 0.95);
  const escalon = Math.min(3, Math.floor(sube * 4));
  const camAt = (x: number, a: number, z: number, d: number, y: number, ly: number): Cam =>
    camara(
      [
        { b: a, p: [x + 0.5, y, d], l: [x, ly, 0], fov: 38 },
        { b: z, p: [x - 0.5, y, d - 0.3], l: [x, ly, 0], fov: 38 },
      ],
      b,
    );
  const cam = [camAt(0, 0, ST.nada, 6.0, 1.3, 0.72), camAt(X_NADA, ST.nada, ST.come, 5.2, 2.6, -0.45), camAt(X_COME, ST.come, ST.carga, 4.6, 2.4, -0.35), camAt(X_CARGA, ST.carga, 1, 7.4, 1.6, 0.32)][est];
  const ESC = 1.4;
  const altoEsc = 0.25 * (escalon + 1) * Math.min(1, Math.max(0.02, sube * 4 - escalon)) * ESC;
  const top: V3 = [X_CARGA + (escalon - 1.5) * 0.3 * ESC, altoEsc + 0.09, 0.0];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={est < 2 ? "#12424a" : K.fondo2}>
        {est === 0 ? (
          <>
            <Sol p={[1.4, 3.6, -9]} r={0.6} />
            <Playa b={b} />
            <Sombrilla p={[-1.0, 0, -1.4]} />
            <group rotation={[0, -0.5, 0]}>
              <Humano fase={b * 40} marcha={0.6} musculo={0.8} brilla={0.25} colorBrillo={K.lima} />
            </group>
          </>
        ) : null}
        {est === 1 ? (
          <group position={[X_NADA, 0, 0]}>
            <Sol p={[1.4, 3.6, -9]} r={0.6} />
            <Agua b={b} ancho={9} largo={8} />
            <group position={[0, -0.05, 0]}>
              <Nadador fase={b * 30} />
            </group>
          </group>
        ) : null}
        {est === 2 ? (
          <group position={[X_COME, 0, 0]} rotation={[0, (b - ST.come) * 2, 0]}>
            <Plato p={[0, 0, 0]} escala={1.4} />
            <Pechuga p={[-0.15, 0.1, 0.05]} escala={1.1} />
            <Huevo p={[0.38, 0.06, 0.28]} escala={0.8} />
            <Huevo p={[0.36, 0.06, -0.25]} escala={0.75} />
          </group>
        ) : null}
        {est === 3 ? (
          <>
            <group position={[X_CARGA, 0, 0]} scale={ESC}>
              <Escalera crece={sube} />
            </group>
            <group position={[X_CARGA, 0, 0]}>
              <Piso color={K.naranja} r={1.4} brillo={0.3} />
            </group>
            <Mancuerna p={top} escala={0.45} />
          </>
        ) : null}
      </Escena3D>
      <Destello b={b} en={[ST.nada, ST.come, ST.carga]} />
      <Dato b={b} a={0.03} z={ST.carga} t="Disfruta y muévete" sub={["camina", "nada", "come suficiente proteína"][Math.min(2, est)]} color={K.lima} y={250} tam={92} />
      <Chip b={b} a={0.05} z={ST.nada} t="CAMINA 🚶" x={540} y={1100} color={K.lima} />
      <Chip b={b} a={ST.nada + 0.02} z={ST.come} t="NADA 🏊" x={540} y={1100} color={K.cian} />
      <Chip b={b} a={ST.come + 0.02} z={ST.carga} t="PROTEÍNA SUFICIENTE" x={540} y={1100} color={K.amarillo} />
      <Dato b={b} a={ST.carga + 0.02} z={1.1} t="Al volver" color={K.naranja} y={250} tam={100} />
      <Chip b={b} a={ST.carga + 0.06} z={1.1} t="SUBE LA CARGA POCO A POCO" x={540} y={1100} color={K.naranja} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>Guárdalo para <span style={{ color: K.lima }}>enero</span> 📌</>}
    escribe="Descanso…"
    ideas={["1 SEMANA", "2 SEMANAS", "TODO DICIEMBRE"]}
  />
);

const T = [
  "Te vas dos semanas de vacaciones… ¿pierdes todo tu músculo?",
  "Tranquilo: en pocas semanas sin entrenar puedes perder algo de **fuerza**, pero el músculo casi no se va.",
  "Si se ve más pequeño, es porque pierde **glucógeno** y **agua**, no fibras.",
  "Y tu músculo tiene **memoria**: el entrenamiento deja marcas en sus genes que duran meses, aunque el tamaño regrese.",
  "En un estudio, quienes descansaban **tres semanas** cada seis de entrenamiento terminaron con el mismo músculo que quienes nunca pararon.",
  "Al regresar, recuperaban muy rápido: mucho más rápido de lo que tardaron en ganarlo la primera vez.",
  "Tu sistema nervioso también recuerda: la técnica y la coordinación vuelven en pocas sesiones.",
  "Así que disfruta tus vacaciones: muévete, come suficiente proteína, y al volver sube la carga poco a poco.",
  "**Guárdalo** para cuando regreses en enero.",
];

const ESCENAS = [Gancho, FyM, Desinfla, Memoria, Pausas, Recupera, Nervioso, Activas, Final];

export const VACACIONES: ShortDef = {
  id: "Short-Vacaciones",
  titulo: "¿Pierdes el músculo en vacaciones?",
  planos: ESCENAS.map((Escena, i) => ({ id: `vacaciones-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
