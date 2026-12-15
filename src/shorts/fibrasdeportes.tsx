// Short (formato 2): ¿Qué fibras usa cada deporte?
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, tipos de fibra (Tipo I lentas/oxidativas en maratonistas; predominio rápido en velocistas), 1.2.5 (fútbol: perfil mixto).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, camara, entre, lineal, mix, PlanoDef, useBeat, V3, visible } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaCompartir } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef } from "./marco";
import { Atleta, Piso } from "./modelos";
import { Camino } from "./modelos-fatiga";
import { F2ADN, F2Flecha } from "./modelos-fibras";
import { FD_BLANCO, FD_ROJO_TXT, FD_ROSA, fdCelda, FdCorte, FdOnda, FdPiso } from "./modelos-fibrasdeportes";
import { Balon, Cancha, SentadillaBarra } from "./modelos-futbol";
import { Rotulos } from "./modelos-sueno";

// Código de color obligatorio: ROJO = fibras lentas (tipo I), BLANCO = fibras rápidas (tipo II).
const ROJO = FD_ROJO_TXT;
const BLANCO = FD_BLANCO;
const C_FUT = K.lima;
// fracción de lentas (rojas) en cada corte (ilustrativa, sin cifras en pantalla)
const LEN_MAR = 0.82;
const LEN_VEL = 0.2;
const LEN_FUT = 0.5;
const XA = 0.98; // separación de los tres atletas
const YM = 0.72; // altura del muslo del Humano

/** Cámara que entra al muslo de un Humano (pies en y = 0, mirando a +Z). */
const camMuslo = (b: number, a: number, z: number, x = 0.1): Cam =>
  camara(
    [
      { b: a, p: [x + 1.2, 1.15, 4.2], l: [x, 0.85, 0], fov: 36 },
      { b: z, p: [x + 0.3, YM + 0.08, 1.1], l: [x, YM, 0], fov: 36 },
    ],
    b,
  );

/** Cámara frente a un corte (R ~ 1) centrado en el origen. */
const camCorte = (keys: { b: number; x?: number; y?: number; d?: number }[], b: number): Cam =>
  camara(
    keys.map((k) => ({ b: k.b, p: [k.x ?? 0, (k.y ?? 0) + 0.25, (k.d ?? 5.2) * 1.4] as V3, l: [(k.x ?? 0) * 0.6, (k.y ?? 0) - 0.3, 0] as V3, fov: 40 })),
    b,
  );

/** Futbolista conduciendo el balón (mira a +Z). */
const Futbolista: React.FC<{ fase: number; marcha?: number; brilla?: number; colorBrillo?: string; b: number }> = ({ fase, marcha = 0.9, brilla = 0.2, colorBrillo = C_FUT, b }) => {
  const toque = Math.max(0, Math.sin(fase / 2)) * 0.12;
  return (
    <>
      <Humano fase={fase} marcha={marcha} musculo={0.8} brilla={brilla} colorBrillo={colorBrillo} />
      <Balon p={[0.1, 0.11, 0.38 + toque]} giro={[b * 30, 0, 0]} />
    </>
  );
};

/** Pesista: sentadilla con barra que sube y baja. */
const Pesista: React.FC<{ b: number; vel?: number; brilla?: number }> = ({ b, vel = 9, brilla = 0.3 }) => (
  <SentadillaBarra k={0.5 - 0.5 * Math.cos(b * vel)} musculo={0.8} brilla={brilla} colorBrillo={BLANCO} />
);

/** Los tres atletas lado a lado; cortes = opacidad/escala de su corte encima de cada uno. */
const Trio: React.FC<{ b: number; cortes?: number; giro?: number }> = ({ b, cortes = 0, giro = 0 }) => (
  <>
    <group position={[-XA, 0, 0]} rotation={[0, 0.45, 0]}>
      <Humano fase={b * 9} marcha={0.85} musculo={0.8} brilla={0.3} colorBrillo={ROJO} />
      <FdPiso r={0.42} a={ROJO} />
    </group>
    <group position={[0, 0, -0.15]}>
      <Pesista b={b} vel={7} />
      <FdPiso r={0.42} a={BLANCO} />
    </group>
    <group position={[XA, 0, 0]} rotation={[0, -0.45, 0]}>
      <Futbolista fase={b * 11} b={b} brilla={0.25} />
      <FdPiso r={0.42} a={ROJO} z={BLANCO} />
    </group>
    {cortes > 0.01
      ? [
          { x: -XA, l: LEN_MAR, s: "c0" },
          { x: 0, l: LEN_VEL, s: "c1" },
          { x: XA, l: LEN_FUT, s: "c2" },
        ].map((c, i) => (
          <group key={i} position={[c.x, 2.58, 0]} rotation={[0.15, giro, 0]} scale={0.34 * cortes}>
            <FdCorte lentas={c.l} sale={cortes} seed={c.s} />
          </group>
        ))
      : null}
  </>
);

// 0 · Gancho: los tres atletas lado a lado, visibles desde el cuadro 0 ------------------------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.9, 1.2, 7.3], l: [0, 0.66, 0], fov: 38 },
      { b: 0.55, p: [0.25, 1.05, 7.0], l: [0, 0.66, 0], fov: 38 },
      { b: 1, p: [-0.6, 1.0, 6.8], l: [0, 0.68, 0], fov: 38 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <Trio b={b} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [-XA, 2.1, 0], t: "MARATONISTA", a: 0.58, z: 1.1, color: ROJO, tam: 44, anton: true },
          { p: [0, 2.1, 0], t: "PESISTA", a: 0.68, z: 1.1, color: BLANCO, tam: 44, anton: true },
          { p: [XA, 2.1, 0], t: "FUTBOLISTA", a: 0.78, z: 1.1, color: C_FUT, tam: 44, anton: true },
        ]}
      />
    </AbsoluteFill>
  );
};

// 1 · Corte transversal: rojas = lentas (tipo I), blancas = rápidas (tipo II) --------------------------
const DosTipos: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.2;
  const fuera = b < A;
  const cam = fuera
    ? camMuslo(b, 0, A)
    : camCorte(
        [
          { b: A, d: 6.2 },
          { b: 0.36, x: 0.3, d: 5.4 },
          { b: 0.5, x: -0.45, y: 0.15, d: 4.2 },
          { b: 0.62, x: -0.3, y: 0.1, d: 4.4 },
          { b: 0.76, x: 0.45, y: -0.2, d: 4.2 },
          { b: 1, x: 0.1, d: 5.4 },
        ],
        b,
      );
  const sale = entre(b, A, 0.36);
  const actI = visible(b, 0.37, 0.64, 0.05);
  const actII = entre(b, 0.62, 0.7);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fuera ? K.fondo2 : undefined} niebla={fuera ? undefined : [6, 20]}>
        {fuera ? (
          <>
            <Atleta ej="parado" brilla={0.2 + 0.6 * entre(b, 0.04, A)} colorBrillo={ROJO} />
            <Piso color={K.lima} r={0.5} />
          </>
        ) : (
          <>
            <group rotation={[-0.12, 0.25 - b * 0.3, 0]}>
              <FdCorte lentas={0.5} sale={sale} actI={actI} actII={actII} seed="f1" />
            </group>
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      {fuera ? <Chip b={b} a={0.02} z={A} t="TU MÚSCULO" x={540} y={330} color={K.lima} /> : null}
      <Chip b={b} a={0.38} z={1.1} t="LENTAS · TIPO I" x={285} y={1160} color={ROJO} />
      <Chip b={b} a={0.63} z={1.1} t="RÁPIDAS · TIPO II" x={790} y={1160} color={BLANCO} />
      <Dato b={b} a={A + 0.02} z={0.37} t="DOS TIPOS DE FIBRA" sub="corte del músculo" color={K.lima} y={250} tam={96} />
      <Dato b={b} a={0.38} z={0.62} t="ROJAS = LENTAS" sub="tipo I" color={ROJO} y={250} tam={110} />
      <Dato b={b} a={0.63} z={1.1} t="BLANCAS = RÁPIDAS" sub="tipo II" color={BLANCO} y={250} tam={104} />
    </AbsoluteFill>
  );
};

// 2 · Maratonista: mayoría ROJA, mitocondrias, resisten horas ----------------------------------------
const CEL2 = fdCelda(true, [-0.2, 0.2], 1, LEN_MAR, "fm");
const Maratonista: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.22;
  const fuera = b < A;
  const cam = fuera
    ? camMuslo(b, 0, A)
    : camCorte(
        [
          { b: A, d: 6.0 },
          { b: 0.36, x: 0.2, d: 5.3 },
          { b: 0.52, x: CEL2[0] * 0.9, y: CEL2[1] + 0.2, d: 2.4 },
          { b: 0.64, x: CEL2[0] * 0.9 + 0.1, y: CEL2[1] + 0.2, d: 2.6 },
          { b: 0.8, x: -0.1, d: 5.0 },
          { b: 1, x: 0.25, d: 5.3 },
        ],
        b,
      );
  const pulso = 0.35 + 0.25 * Math.sin(b * 30);
  const mito = entre(b, 0.38, 0.5);
  const largo = entre(b, 0.64, 0.78);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fuera ? K.fondo2 : undefined} niebla={fuera ? undefined : [5, 20]}>
        {fuera ? (
          <>
            <Humano fase={b * 14} marcha={0.95} musculo={0.8} brilla={0.2 + 0.6 * entre(b, 0.04, A)} colorBrillo={ROJO} />
            <Camino avance={-b * 14} ancho={1.0} />
          </>
        ) : (
          <>
            <FdCorte lentas={LEN_MAR} sale={entre(b, A, 0.36)} actI={mix(0.15, pulso, largo)} mito={mito} seed="fm" />
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      {fuera ? <Chip b={b} a={0.0} z={A} t="🏃 MARATONISTA" x={540} y={330} color={ROJO} /> : null}
      {!fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [CEL2[0], CEL2[1], 0.28], t: "Mitocondrias", a: 0.44, z: 0.68, o: [60, -150], color: K.naranja },
            { p: [CEL2[0] + 0.15, CEL2[1] - 0.15, 0.28], t: "Lentas · tipo I", a: 0.26, z: 0.4, o: [-40, 170], color: ROJO },
          ]}
        />
      ) : null}
      <Dato b={b} a={A + 0.02} z={0.4} t="MÁS FIBRAS LENTAS" sub="el corte es casi todo rojo" color={ROJO} y={250} tam={100} />
      <Dato b={b} a={0.41} z={0.65} t="LLENAS DE MITOCONDRIAS" sub="producen energía con oxígeno" color={K.naranja} y={250} tam={84} />
      <Dato b={b} a={0.66} z={1.1} t="NO SE CANSAN" sub="trabajan sin parar" color={ROJO} y={250} tam={110} />
      <Chip b={b} a={0.66} z={1.1} t="⏱ RESISTEN HORAS" x={540} y={1160} color={ROJO} />
    </AbsoluteFill>
  );
};

// 3 · Velocista y pesista: mayoría BLANCA, explosión, luego se apagan --------------------------------
const Rapidos: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.24;
  const fuera = b < A;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.9, 1.4, 6.6], l: [0.05, 0.7, 0], fov: 38 },
          { b: A, p: [0.05, 1.15, 5.6], l: [0.05, 0.72, 0], fov: 38 },
        ],
        b,
      )
    : camCorte(
        [
          { b: A, d: 6.0 },
          { b: 0.42, x: -0.2, d: 5.4 },
          { b: 0.47, x: 0, d: 4.4 },
          { b: 0.62, x: 0.15, d: 4.8 },
          { b: 0.8, x: -0.1, d: 5.6 },
          { b: 1, x: 0, d: 6.0 },
        ],
        b,
      );
  const golpes = [0.45, 0.51, 0.57];
  const flash = Math.max(0, ...golpes.map((g) => 1 - Math.abs(b - g) / 0.03));
  const apaga = entre(b, 0.66, 0.84);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fuera ? K.fondo2 : undefined} niebla={fuera ? undefined : [5, 20]}>
        {fuera ? (
          <>
            <group position={[-0.42, 0, 0.1]} rotation={[0, 1.2, 0]}>
              <Humano fase={b * 32} marcha={1.7} musculo={0.8} brilla={0.25 + 0.5 * entre(b, 0.05, A)} colorBrillo={BLANCO} />
              <FdPiso r={0.36} a={BLANCO} />
            </group>
            <group position={[0.5, 0, -0.45]} rotation={[0, 1.2, 0]}>
              <Pesista b={b} vel={14} brilla={0.25 + 0.5 * entre(b, 0.05, A)} />
              <FdPiso r={0.36} a={BLANCO} />
            </group>
          </>
        ) : (
          <>
            <group rotation={[-0.1, 0.2 - b * 0.25, 0]}>
              <FdCorte lentas={LEN_VEL} sale={entre(b, A, 0.38)} actII={0.25 + 0.9 * flash} apagaII={apaga} seed="fv" />
            </group>
            {golpes.map((g, i) => (
              <FdOnda key={i} p={[0, 0, 0.35]} t={lineal(b, g, g + 0.1)} r={1.0} color={BLANCO} />
            ))}
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A, ...golpes]} />
      {fuera ? (
        <>
          <Chip b={b} a={0.0} z={A} t="⚡ VELOCISTA" x={290} y={400} color={BLANCO} />
          <Chip b={b} a={0.06} z={A} t="🏋️ PESISTA" x={790} y={400} color={BLANCO} />
        </>
      ) : null}
      <Dato b={b} a={A + 0.02} z={0.44} t="MÁS FIBRAS RÁPIDAS" sub="el corte es casi todo blanco" color={BLANCO} y={250} tam={98} />
      <Dato b={b} a={0.45} z={0.66} t="FUERZA Y EXPLOSIÓN" color={K.amarillo} y={250} tam={104} />
      <Dato b={b} a={0.67} z={1.1} t="SE CANSAN RÁPIDO" sub="las blancas se apagan" color={K.rojo} y={250} tam={110} />
      <Chip b={b} a={0.72} z={1.1} t="🪫 SIN ENERGÍA" x={540} y={1160} color={K.rojo} />
    </AbsoluteFill>
  );
};

// 4 · Futbolista: corte MIXTO; trote = rojas activas, sprint = blancas activas ------------------------
const FASES4 = [
  { a: 0.3, z: 0.5, sprint: false },
  { a: 0.5, z: 0.64, sprint: true },
  { a: 0.64, z: 0.78, sprint: false },
  { a: 0.78, z: 1.1, sprint: true },
];
const FutbolMixto: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.2;
  const fuera = b < A;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [1.6, 1.5, 5.4], l: [0, 0.7, 0], fov: 38 },
          { b: A, p: [0.35, YM + 0.1, 1.2], l: [0.1, YM, 0], fov: 38 },
        ],
        b,
      )
    : camCorte(
        [
          { b: A, d: 6.0 },
          { b: 0.3, x: 0, d: 5.5 },
          { b: 0.5, x: -0.35, y: 0.1, d: 4.6 },
          { b: 0.64, x: 0.35, y: -0.1, d: 4.6 },
          { b: 0.78, x: -0.35, y: 0.1, d: 4.6 },
          { b: 1, x: 0.35, y: -0.1, d: 4.8 },
        ],
        b,
      );
  const actI = Math.max(...FASES4.filter((f) => !f.sprint).map((f) => visible(b, f.a, f.z, 0.03)));
  const actII = Math.max(...FASES4.filter((f) => f.sprint).map((f) => visible(b, f.a, f.z, 0.03)));
  const latido = 0.75 + 0.25 * Math.sin(b * 40);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fuera ? K.fondo2 : undefined} niebla={fuera ? [11, 30] : [5, 20]}>
        {fuera ? (
          <>
            <Cancha />
            <Futbolista fase={b * 16} b={b} brilla={0.2 + 0.5 * entre(b, 0.05, A)} colorBrillo={C_FUT} />
          </>
        ) : (
          <>
            <group rotation={[-0.1, -0.2 + b * 0.3, 0]}>
              <FdCorte lentas={LEN_FUT} sale={entre(b, A, 0.32)} actI={actI * latido} actII={actII * latido * 1.2} seed="ff" />
            </group>
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A, 0.5, 0.64, 0.78]} />
      {fuera ? <Chip b={b} a={0.0} z={A} t="⚽ FUTBOLISTA" x={540} y={330} color={C_FUT} /> : null}
      <Dato b={b} a={A + 0.02} z={0.5} t="UNA MEZCLA" sub="rojas y blancas parecidas" color={C_FUT} y={250} tam={110} />
      {FASES4.map((f, i) =>
        f.sprint ? (
          <Chip key={i} b={b} a={f.a} z={f.z} t="⚡ SPRINT → BLANCAS" x={540} y={1160} color={BLANCO} />
        ) : (
          <Chip key={i} b={b} a={f.a} z={f.z} t="🏃 TROTE → ROJAS" x={540} y={1160} color={ROJO} />
        ),
      )}
      <Dato b={b} a={0.51} z={1.1} t="LOS SPRINTS GANAN" sub="las jugadas decisivas" color={BLANCO} y={250} tam={104} />
    </AbsoluteFill>
  );
};

// 5 · Genética + entrenamiento; vuelven los tres atletas con su corte encima ---------------------------
const AdnYEntreno: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.48;
  const B = 0.72;
  const n = b < A ? 0 : b < B ? 1 : 2;
  const cam =
    n === 0
      ? camara(
          [
            { b: 0, p: [0.3, 0.3, 7.6], l: [0, -0.45, 0], fov: 40 },
            { b: A, p: [-0.3, 0.2, 6.8], l: [0, -0.45, 0], fov: 40 },
          ],
          b,
        )
      : n === 1
        ? camCorte(
            [
              { b: A, d: 5.6 },
              { b: B, x: 0.25, d: 4.6 },
            ],
            b,
          )
        : camara(
            [
              { b: B, p: [0.6, 1.5, 8.8], l: [0, 0.9, 0], fov: 38 },
              { b: 1, p: [-0.4, 1.4, 8.3], l: [0, 0.9, 0], fov: 38 },
            ],
            b,
          );
  const gen = entre(b, 0.12, 0.3);
  const rosa = entre(b, A + 0.06, B - 0.04);
  const trio = entre(b, B, B + 0.12);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={n === 2 ? K.fondo2 : undefined} niebla={n === 2 ? undefined : [5, 20]}>
        {n === 0 ? (
          <>
            <F2ADN p={[-0.6, -0.3, 0]} alto={2.4} r={0.3} giro={b * 5} n={22} brillo={0.15 + 0.5 * gen} />
            <group position={[0.65, -0.3, 0]} rotation={[0, -0.35, 0]} scale={0.55}>
              <FdCorte lentas={0.5} sale={entre(b, 0.2, 0.42)} seed="fg" />
            </group>
            <F2Flecha a={[-0.15, -0.3, 0.2]} b={[0.1, -0.3, 0.2]} color={K.lima} r={0.035} op={gen} />
            <Polvo b={b} radio={5} />
          </>
        ) : null}
        {n === 1 ? (
          <>
            <group rotation={[-0.1, 0.2 - b * 0.2, 0]}>
              <FdCorte lentas={0.5} rosa={rosa} actII={0.3 * rosa} seed="fg" />
            </group>
            <Polvo b={b} radio={5} />
          </>
        ) : null}
        {n === 2 ? <Trio b={b} cortes={trio} giro={Math.sin(b * 6) * 0.2} /> : null}
      </Escena3D>
      <Destello b={b} en={[A, B]} />
      {n === 0 ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [-0.55, 0.6, 0.3], t: "Tu ADN", a: 0.08, z: A, o: [50, -120], color: K.lima },
            { p: [0.6, -0.75, 0.3], t: "Rojas y blancas", a: 0.3, z: A, o: [-60, 140], color: BLANCO },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.06} z={A} t="GENÉTICA" sub="decide mucho de la mezcla" color={K.lima} y={250} tam={120} />
      <Dato b={b} a={A + 0.02} z={B} t="EL ENTRENAMIENTO" sub="también las adapta" color={K.lima} y={250} tam={110} />
      <Chip b={b} a={A + 0.12} z={B} t="BLANCAS MÁS RESISTENTES" x={540} y={1160} color={FD_ROSA} />
      {n === 2 ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [-XA, 2.06, 0.3], t: "MARATONISTA", a: B + 0.04, z: 1.1, color: ROJO, tam: 30, anton: true },
            { p: [0, 2.06, 0.3], t: "PESISTA", a: B + 0.06, z: 1.1, color: BLANCO, tam: 30, anton: true },
            { p: [XA, 2.06, 0.3], t: "FUTBOLISTA", a: B + 0.08, z: 1.1, color: C_FUT, tam: 30, anton: true },
          ]}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaCompartir
    textos={textos}
    pregunta={<>¿Cuál eres tú: <span style={{ color: K.rojo }}>maratonista</span>, velocista o <span style={{ color: K.lima }}>futbolista</span>? 👇</>}
    escribe="Yo soy…"
    cta="Las Partes 1, 2 y 3 de fibras están en mi perfil"
  />
);

const T = [
  "¿Qué fibras usa cada deporte? Mira estos tres atletas.",
  "Tus músculos tienen dos tipos principales de fibras. Las **rojas** son las **lentas**, tipo uno. Las **blancas** son las **rápidas**, tipo dos.",
  "El **maratonista** tiene más fibras lentas: llenas de mitocondrias, resisten horas sin cansarse.",
  "El **velocista** y el **pesista** tienen más fibras rápidas: mucha fuerza y explosión, pero se cansan rápido.",
  "¿Y el **futbolista**? Tiene una **mezcla**: corre todo el partido, pero las jugadas se ganan en los sprints.",
  "Cuántas tienes de cada una depende mucho de tu genética, pero el entrenamiento también las adapta.",
  "¿Cuál eres tú: maratonista, velocista o futbolista? **Escríbelo** abajo. Las partes uno, dos y tres de fibras están en mi perfil.",
];

const ESCENAS = [Gancho, DosTipos, Maratonista, Rapidos, FutbolMixto, AdnYEntreno, Final];

export const FIBRASDEPORTES: ShortDef = {
  id: "Short-FibrasDeportes",
  titulo: "¿Qué fibras usa cada deporte?",
  gancho: <>¿Qué <span style={{ color: K.rojo }}>fibras</span> usa cada deporte? ⚽🏃🏋️</>,
  planos: ESCENAS.map((Escena, i) => ({ id: `fibrasdeportes-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
