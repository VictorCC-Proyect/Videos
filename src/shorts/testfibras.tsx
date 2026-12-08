// Short: ¿Qué fibras tienes tú? Test rápido
// Fuentes: Serie de fibras del canal.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, camara, entre, lineal, PlanoDef, useBeat, V3, visible } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Atleta, Piso } from "./modelos";
import { Reloj } from "./modelos-fatiga";
import { F1_COL, F2Flecha } from "./modelos-fibras";
import { F3_ROJO_TXT, F3Corte } from "./modelos-fibras3";
import { Bateria } from "./modelos-mtor";
import { curlRep, repsHechas, AtletaPesa } from "./modelos-repeticiones";
import { CuerpoSoma, Soma, somaMedidas } from "./modelos-somatotipos";
import { Rotulos } from "./modelos-sueno";
import { TF_A, TF_B, TfAguja, TfEstallido, TfFicha, TfMarcador, tfMarcTexto, TfPips, TfProgreso, TfTapa } from "./modelos-testfibras";
import { Cronometro, vCelda, VHaz } from "./modelos-velocista";
import { Mancuerna, Tarjeta3D } from "./modelos-ventana";

// Código de color de la serie: A = rápidas (naranja ⚡), B = lentas (cian 🏃).
// En los cortes: tipo I roja (lenta), IIa rosada e IIx blanca (rápidas).
const ROJO = F3_ROJO_TXT;
const BLANCO = F1_COL.IIx;
const NEUTRO: Soma = { endo: 2.4, meso: 4.2, ecto: 3 };
const VELOZ: Soma = { endo: 1.6, meso: 6, ecto: 1.8 };
const FONDO: Soma = { endo: 1.4, meso: 3.2, ecto: 5 };
const MN = somaMedidas(NEUTRO);
const MV = somaMedidas(VELOZ);
const MF = somaMedidas(FONDO);
// proporciones ilustrativas de los cortes (sin cifras en pantalla)
const LEN_A = 0.25;
const LEN_B = 0.8;
const LEN_MIX = 0.5;

/** Tiempo acumulado de b dentro de [a, z] (para animaciones que solo corren en su turno). */
const acum = (b: number, a: number, z: number) => Math.max(0, Math.min(b, z) - a);

/** Cámara que entra al muslo de un cuerpo (pies en y=0, mirando a +Z). */
const camMuslo = (b: number, a: number, z: number, y: number): Cam =>
  camara(
    [
      { b: a, p: [1.2, y + 0.75, 4.8], l: [0, y + 0.3, 0], fov: 36 },
      { b: z, p: [0.4, y + 0.1, 1.5], l: [0.08, y, 0], fov: 36 },
    ],
    b,
  );

/** Cámara de los cortes con marcador (centro del corte en y = YCORTE). */
const YCORTE = 0.15;
const RCORTE = 0.62;
const YMARC = 1.2;
const camCorte = (b: number, a: number): Cam =>
  camara(
    [
      { b: a, p: [0.25, 0.12, 7.6], l: [0, 0, 0], fov: 38 },
      { b: 1, p: [-0.2, 0.1, 7.3], l: [0, 0, 0], fov: 38 },
    ],
    b,
  );

/** Punto de un VHaz colocado en P, inclinado rot en X y escalado s (para etiquetas). */
const enCorte = (P: V3, rot: number, s: number, q: V3): V3 => {
  const c = Math.cos(rot);
  const n = Math.sin(rot);
  return [P[0] + q[0] * s, P[1] + (q[1] * c - q[2] * n) * s, P[2] + (q[1] * n + q[2] * c) * s];
};
const ROT = -0.22;

// ---- Tarjetas de opción (preguntas) ------------------------------------------------------------

const CW = 1.22;
const CH = 1.62;
const XA = -0.66;
const XB = 0.66;
const YC = 0.05;

const camPregunta = (b: number): Cam =>
  camara(
    [
      { b: 0, p: [0.25, -0.1, 7.5], l: [0, -0.28, 0], fov: 38 },
      { b: 1, p: [-0.25, -0.1, 7.2], l: [0, -0.28, 0], fov: 38 },
    ],
    b,
  );

/** Escala de una tarjeta (aparece con giro y crece un poco con el foco). */
const escCarta = (ap: number, foco: number) => ap * (1 + 0.05 * foco);

/** Tarjeta 3D de la opción A o B con su ficha en la esquina; children = contenido (coords de la tarjeta). */
const Opcion: React.FC<{ op: "A" | "B"; ap: number; foco: number; fase?: number; children?: React.ReactNode }> = ({ op, ap, foco, fase = 0.6, children }) => {
  if (ap <= 0.001) return null;
  const lado = op === "A" ? -1 : 1;
  const s = escCarta(ap, foco);
  return (
    <group position={[op === "A" ? XA : XB, YC, 0]} scale={s} rotation={[0, lado * ((1 - ap) * 1.3 - 0.08), 0]}>
      <Tarjeta3D ancho={CW} alto={CH} color={op === "A" ? TF_A : TF_B} brillo={0.2 + 0.9 * foco} />
      <TfFicha p={[-CW / 2 + 0.2, CH / 2 - 0.2, 0.08]} opcion={op} escala={0.55 * (1 + 0.15 * foco)} brillo={0.3 + 0.5 * foco} fase={fase} />
      {children}
    </group>
  );
};

/** Punto (en el mundo) de la tarjeta op en coordenadas locales (dx, dy). */
const enCarta = (op: "A" | "B", s: number, dx: number, dy: number): V3 => [(op === "A" ? XA : XB) + dx * s, YC + dy * s, 0.15];

/** Rótulos comunes de las tarjetas: letra junto a la ficha, nombre abajo y "+1" al narrar cada opción. */
const rotCartas = (b: number, sA: number, sB: number, tA: number, tB: number, nomA: string, nomB: string) => {
  const sube = (t: number) => Math.min(0.25, Math.max(0, b - t) * 1.2);
  return [
    { p: enCarta("A", sA, -CW / 2 + 0.4, CH / 2 - 0.2), t: "A", a: 0.1, z: 1.1, color: TF_A, tam: 70, anton: true, ancla: "izq" as const },
    { p: enCarta("B", sB, -CW / 2 + 0.4, CH / 2 - 0.2), t: "B", a: 0.15, z: 1.1, color: TF_B, tam: 70, anton: true, ancla: "izq" as const },
    { p: enCarta("A", sA, 0, -CH / 2 + 0.11), t: nomA, a: tA, z: 1.1, color: TF_A, tam: 36, anton: true },
    { p: enCarta("B", sB, 0, -CH / 2 + 0.11), t: nomB, a: tB, z: 1.1, color: TF_B, tam: 36, anton: true },
    { p: enCarta("A", sA, 0.3, CH / 2 - 0.2 + sube(tA)), t: "+1", a: tA + 0.02, z: tA + 0.2, color: TF_A, tam: 54, anton: true },
    { p: enCarta("B", sB, 0.3, CH / 2 - 0.2 + sube(tB)), t: "+1", a: tB + 0.02, z: tB + 0.2, color: TF_B, tam: 54, anton: true },
  ];
};

/** Pista corta bajo el atleta de una tarjeta. */
const Suelo: React.FC<{ y: number; color?: string }> = ({ y, color = "#7a2f2a" }) => (
  <mesh position={[-0.1, y - 0.012, 0.12]}>
    <boxGeometry args={[0.9, 0.025, 0.32]} />
    <meshStandardMaterial color={color} roughness={0.9} />
  </mesh>
);

const YPIE = -0.56;

// 0 · Gancho: tu muslo -> corte con las fibras ocultas "?" y el marcador A: 0 · B: 0 ---------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.36;
  const fuera = b < A;
  const yM = MN.cadera - MN.muslo * 0.45;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [1.1, 1.25, 5.6], l: [0, 0.9, 0], fov: 36 },
          { b: 0.12, p: [1.1, 1.2, 5.3], l: [0, 0.85, 0], fov: 36 },
          { b: A, p: [0.4, yM + 0.1, 1.5], l: [0.08, yM, 0], fov: 36 },
        ],
        b,
      )
    : camCorte(b, A);
  const marc = entre(b, 0.5, 0.58);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? undefined : [7, 24]}>
        {fuera ? (
          <>
            <CuerpoSoma {...NEUTRO} fase={b * 14} marcha={0.6} brilla={0.1 + 0.6 * entre(b, 0.1, A)} colorBrillo={K.lima} />
            <Piso r={0.45} />
          </>
        ) : (
          <>
            <group position={[0, YCORTE, 0]} rotation={[ROT, Math.sin(b * 3) * 0.08, 0]}>
              <VHaz R={RCORTE} lentas={LEN_MIX} sale={0} seed="t0" />
              <group position={[0, 0, 0.12]}>
                <TfTapa r={RCORTE} giro={Math.sin(b * 7) * 0.5} />
              </group>
            </group>
            {marc > 0 ? <TfMarcador p={[0, YMARC, 0]} escala={0.9 * marc} focoA={0.4} focoB={0.4} fase={b * 8} /> : null}
            <Polvo b={b} radio={6} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      {fuera ? (
        <Etiquetas cam={cam} b={b} items={[{ p: [0.12, yM, 0.1], t: "¿Qué fibras tiene tu muslo?", a: 0.14, z: A, o: [-120, -170], color: K.lima }]} />
      ) : (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: tfMarcTexto([0, YMARC, 0], 0.9, -1), t: "A: 0", a: 0.56, z: 1.1, color: TF_A, tam: 62, anton: true },
            { p: tfMarcTexto([0, YMARC, 0], 0.9, 1), t: "B: 0", a: 0.56, z: 1.1, color: TF_B, tam: 62, anton: true },
          ]}
        />
      )}
      <Titular b={b} a={0.02} z={1.1} y={240} tam={120} t={<>3 PREGUNTAS</>} color={K.lima} />
    </AbsoluteFill>
  );
};

// 1 · Pregunta 1: A sprint corto (cronómetro ~10 s) · B correr largo (reloj de horas) ------------------
const TA1 = 0.42;
const TB1 = 0.64;
const Pregunta1: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camPregunta(b);
  const apA = entre(b, 0.05, 0.14);
  const apB = entre(b, 0.1, 0.19);
  const fA = visible(b, TA1, TB1 + 0.02, 0.04);
  const fB = entre(b, TB1, TB1 + 0.04);
  const sA = escCarta(apA, fA);
  const sB = escCarta(apB, fB);
  const faseA = 3 * b + 80 * acum(b, TA1, TB1);
  const faseB = 3 * b + 32 * acum(b, TB1, 1);
  const crono = lineal(b, TA1 + 0.02, TA1 + 0.19);
  const horas = 7 * acum(b, TB1 + 0.02, 1);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <TfProgreso p={[0, 1.13, 0]} n={1} escala={0.75} pulso={Math.abs(Math.sin(b * 9))} />
        <Opcion op="A" ap={apA} foco={fA}>
          <group position={[-0.16, YPIE, 0.15]} scale={0.46} rotation={[0, 1.25, 0]}>
            <Atleta ej="sprint" fase={faseA} brilla={0.1 + 0.5 * fA} colorBrillo={TF_A} />
          </group>
          <Suelo y={YPIE} />
          <Cronometro p={[0.34, 0.15, 0.12]} frac={crono} escala={0.26} color={TF_A} />
        </Opcion>
        <Opcion op="B" ap={apB} foco={fB} fase={faseB}>
          <group position={[-0.16, YPIE, 0.15]} scale={0.43} rotation={[0, 1.25, 0]}>
            <CuerpoSoma {...FONDO} fase={faseB} marcha={1.0} brilla={0.1 + 0.5 * fB} colorBrillo={TF_B} />
          </group>
          <Suelo y={YPIE} color="#24525a" />
          <group position={[0.34, 0.15, 0.12]} scale={0.25}>
            <Reloj t={horas} color={TF_B} />
          </group>
        </Opcion>
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          ...rotCartas(b, sA, sB, TA1, TB1, "SPRINT CORTO", "CORRER LARGO"),
          { p: enCarta("A", sA, 0.34, -0.12), t: `${(crono * 10).toFixed(1)} s`, a: TA1 + 0.02, z: 1.1, color: K.tinta, tam: 34, anton: true },
          { p: enCarta("B", sB, 0.34, -0.12), t: "HORAS", a: TB1 + 0.02, z: 1.1, color: K.tinta, tam: 34, anton: true },
        ]}
      />
      <Titular b={b} a={0.01} z={1.1} y={240} tam={104} t={<>PREGUNTA 1</>} />
    </AbsoluteFill>
  );
};

// 2 · Pregunta 2: A pocas reps con mancuernas pesadas · B muchas reps ligeras ------------------------
const TA2 = 0.29;
const TB2 = 0.61;
const VEL_A2 = 9;
const VEL_B2 = 26;
const Pregunta2: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camPregunta(b);
  const apA = entre(b, 0.04, 0.13);
  const apB = entre(b, 0.09, 0.18);
  const fA = visible(b, TA2, TB2 + 0.02, 0.04);
  const fB = entre(b, TB2, TB2 + 0.04);
  const sA = escCarta(apA, fA);
  const sB = escCarta(apB, fB);
  const kA = b > TA2 && b < TB2 - 0.01 ? curlRep(b, TA2, VEL_A2) : 0;
  const kB = b > TB2 && b < 0.99 ? curlRep(b, TB2, VEL_B2) : 0;
  const repA = repsHechas(b, TA2, VEL_A2, 3);
  const repB = repsHechas(b, TB2, VEL_B2, 10);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <TfProgreso p={[0, 1.13, 0]} n={2} escala={0.75} pulso={Math.abs(Math.sin(b * 9))} />
        <Opcion op="A" ap={apA} foco={fA}>
          <group position={[-0.14, YPIE, 0.15]} scale={0.46} rotation={[0, 0.25, 0]}>
            <AtletaPesa k={kA} carga={0.52} brilla={0.1 + 0.5 * fA} colorBrillo={TF_A} />
          </group>
          <Suelo y={YPIE} color="#2a3138" />
          <TfPips p={[0.4, 0.22, 0.12]} n={3} lit={repA} paso={0.17} r={0.065} color={TF_A} />
        </Opcion>
        <Opcion op="B" ap={apB} foco={fB} fase={b * 8}>
          <group position={[-0.14, YPIE, 0.15]} scale={0.46} rotation={[0, 0.25, 0]}>
            <AtletaPesa k={kB} carga={0.2} brilla={0.1 + 0.5 * fB} colorBrillo={TF_B} color="#4a5566" />
          </group>
          <Suelo y={YPIE} color="#2a3138" />
          <TfPips p={[0.33, 0.3, 0.12]} n={10} lit={repB} cols={2} paso={0.12} r={0.042} color={TF_B} />
        </Opcion>
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          ...rotCartas(b, sA, sB, TA2, TB2, "MUCHO PESO", "MUCHAS REPS"),
          { p: enCarta("A", sA, 0.4, -0.22), t: "pocas", a: TA2 + 0.1, z: 1.1, color: K.tinta, tam: 30 },
          { p: enCarta("B", sB, 0.39, -0.36), t: "ligeras", a: TB2 + 0.1, z: 1.1, color: K.tinta, tam: 30 },
        ]}
      />
      <Titular b={b} a={0.01} z={1.1} y={240} tam={104} t={<>PREGUNTA 2</>} />
    </AbsoluteFill>
  );
};

// 3 · Pregunta 3: A explosivo (salta, la batería se vacía rápido) · B batería que casi no baja --------
const TA3 = 0.32;
const TB3 = 0.6;
const SALTOS = 0.2; // duración de los saltos de A (luego se cansa)
const Pregunta3: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camPregunta(b);
  const apA = entre(b, 0.04, 0.13);
  const apB = entre(b, 0.09, 0.18);
  const fA = visible(b, TA3, TB3 + 0.02, 0.04);
  const fB = entre(b, TB3, TB3 + 0.04);
  const sA = escCarta(apA, fA);
  const sB = escCarta(apB, fB);
  // ciclo de salto: agacharse (s < 0) y volar (s > 0)
  const salta = b > TA3 && b < TA3 + SALTOS;
  const ph = ((b - TA3) * 14) % 1;
  const s = salta ? Math.sin(ph * Math.PI * 2) : 0;
  const kA = salta ? 0.6 * Math.max(0, -s) : b >= TA3 + SALTOS && b < TB3 ? 0.18 : 0;
  const alto = 0.45 * Math.max(0, s);
  const nivelA = 1 - 0.88 * entre(b, TA3 + 0.01, TA3 + SALTOS);
  const nivelB = 1 - 0.1 * lineal(b, TB3, 1);
  const cansado = entre(b, TA3 + SALTOS - 0.03, TA3 + SALTOS + 0.03) * (b < TB3 ? 1 : 0);
  const faseB = 3 * b + 26 * acum(b, TB3, 1);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <TfProgreso p={[0, 1.13, 0]} n={3} escala={0.75} pulso={Math.abs(Math.sin(b * 9))} />
        <Opcion op="A" ap={apA} foco={fA}>
          <group position={[-0.16, YPIE + alto * 0.46, 0.15]} scale={0.46}>
            <Atleta ej="sentadilla" k={kA} brilla={0.1 + 0.5 * fA} colorBrillo={cansado > 0.5 ? K.rojo : TF_A} />
          </group>
          {salta ? <TfEstallido p={[-0.16, YPIE + 0.01, 0.15]} t={ph < 0.45 ? ph / 0.45 : 0} r={0.32} /> : null}
          <Suelo y={YPIE} color="#2a3138" />
          <Bateria p={[0.36, 0.06, 0.15]} nivel={nivelA} escala={0.42} />
        </Opcion>
        <Opcion op="B" ap={apB} foco={fB} fase={faseB}>
          <group position={[-0.16, YPIE, 0.15]} scale={0.43} rotation={[0, 1.25, 0]}>
            <CuerpoSoma {...FONDO} fase={faseB} marcha={1.0} brilla={0.1 + 0.5 * fB} colorBrillo={TF_B} />
          </group>
          <Suelo y={YPIE} color="#24525a" />
          <Bateria p={[0.36, 0.06, 0.15]} nivel={nivelB} escala={0.42} />
        </Opcion>
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          ...rotCartas(b, sA, sB, TA3, TB3, "EXPLOSIVO", "AGUANTA"),
          { p: enCarta("A", sA, 0.36, -0.3), t: "se vacía", a: TA3 + SALTOS - 0.02, z: 1.1, color: K.rojo, tam: 30 },
          { p: enCarta("B", sB, 0.36, -0.3), t: "casi no baja", a: TB3 + 0.12, z: 1.1, color: K.lima, tam: 30 },
        ]}
      />
      <Titular b={b} a={0.01} z={1.1} y={240} tam={104} t={<>PREGUNTA 3</>} />
    </AbsoluteFill>
  );
};

// 4 · Resultado "MÁS A": velocista -> el corte se destapa con muchas fibras blancas/rosadas -----------
const P4: V3 = [0, YCORTE, 0];
const CEL4_R = vCelda(false, [0.2, -0.15], RCORTE, LEN_A, 0.35, "ta");
const CEL4_L = vCelda(true, [-0.25, 0.25], RCORTE, LEN_A, 0.35, "ta");
const MasA: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.24;
  const fuera = b < A;
  const yM = MV.cadera - MV.muslo * 0.45;
  const cam = fuera ? camMuslo(b, 0, A, yM) : camCorte(b, A);
  const abre = entre(b, A + 0.04, 0.4);
  const sale = entre(b, 0.3, 0.62);
  const marc = entre(b, A + 0.02, A + 0.1);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? undefined : [7, 24]}>
        {fuera ? (
          <>
            <CuerpoSoma {...VELOZ} fase={b * 34} marcha={1.6} brilla={0.2 + 0.6 * entre(b, 0.04, A)} colorBrillo={BLANCO} />
            <Piso r={0.45} color={TF_A} />
          </>
        ) : (
          <>
            <group position={P4} rotation={[ROT, Math.sin(b * 2) * 0.1, 0]}>
              <VHaz R={RCORTE} lentas={LEN_A} iix={0.35} sale={sale} seed="ta" />
              <group position={[0, 0, 0.12]}>
                <TfTapa r={RCORTE} abre={abre} giro={b * 3} />
              </group>
            </group>
            <TfMarcador p={[0, YMARC, 0]} escala={0.75 * marc} focoA={1} focoB={0.05} />
            <Polvo b={b} radio={6} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      {fuera ? <Chip b={b} a={0.02} z={A} t="MÁS RESPUESTAS A" x={540} y={330} color={TF_A} /> : null}
      {!fuera ? (
        <>
          <Rotulos
            cam={cam}
            b={b}
            items={[
              { p: tfMarcTexto([0, YMARC, 0], 0.75, -1), t: "A: 2–3", a: A + 0.08, z: 1.1, color: TF_A, tam: 52, anton: true },
              { p: tfMarcTexto([0, YMARC, 0], 0.75, 1), t: "B: 0–1", a: A + 0.08, z: 1.1, color: TF_B, tam: 52, anton: true },
            ]}
          />
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: enCorte(P4, ROT, 1, CEL4_R), t: "Rápidas · tipo II", a: 0.55, z: 1.1, o: [120, 140], color: BLANCO },
              { p: enCorte(P4, ROT, 1, CEL4_L), t: "Lentas", a: 0.62, z: 1.1, o: [-90, 260], color: ROJO },
            ]}
          />
        </>
      ) : null}
      <Dato b={b} a={0.42} z={1.1} t="FIBRAS RÁPIDAS ⚡" sub="como un velocista" color={TF_A} y={250} tam={88} />
    </AbsoluteFill>
  );
};

// 5 · Resultado "MÁS B": maratonista -> corte con muchas rojas; luego "MIXTO" mitad y mitad ----------
const TM = 0.52;
const CEL5_L = vCelda(true, [0.25, -0.15], RCORTE, LEN_B, 0.05, "tb");
const CELM_L = vCelda(true, [-0.2, 0.3], RCORTE, LEN_MIX, 0.3, "tm");
const CELM_R = vCelda(false, [0.3, -0.2], RCORTE, LEN_MIX, 0.3, "tm");
const PM: V3 = [0, YCORTE, 0];
const SM = 0.85;
const MasB: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.18;
  const fuera = b < A;
  const yM = MF.cadera - MF.muslo * 0.45;
  const cam = fuera ? camMuslo(b, 0, A, yM) : camCorte(b, A);
  const abre = entre(b, A + 0.03, 0.32);
  const sale = entre(b, 0.24, 0.46);
  const marc = entre(b, A + 0.02, A + 0.1) * (1 - entre(b, TM - 0.02, TM + 0.05));
  const m = entre(b, TM, TM + 0.1);
  const mix = entre(b, TM + 0.06, TM + 0.18);
  const lados = entre(b, TM + 0.1, TM + 0.2);
  const PB: V3 = [0.98 * m, YCORTE - 0.05 * m, 0];
  const sBz = 1 - 0.47 * m;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? undefined : [7, 24]}>
        {fuera ? (
          <>
            <CuerpoSoma {...FONDO} fase={b * 16} marcha={1.0} brilla={0.2 + 0.6 * entre(b, 0.03, A)} colorBrillo={ROJO} />
            <Piso r={0.45} color={TF_B} />
          </>
        ) : (
          <>
            <group position={PB} scale={sBz} rotation={[ROT, Math.sin(b * 2) * 0.1 - 0.25 * m, 0]}>
              <VHaz R={RCORTE} lentas={LEN_B} iix={0.05} sale={sale} seed="tb" />
              <group position={[0, 0, 0.12]}>
                <TfTapa r={RCORTE} abre={abre} giro={b * 3} />
              </group>
            </group>
            {lados > 0 ? (
              <group position={[-0.98, YCORTE - 0.05, 0]} scale={0.53 * lados} rotation={[ROT, 0.25, 0]}>
                <VHaz R={RCORTE} lentas={LEN_A} iix={0.35} sale={1} seed="ta" />
              </group>
            ) : null}
            {mix > 0 ? (
              <group position={PM} scale={SM * mix} rotation={[ROT, Math.sin(b * 2) * 0.1, 0]}>
                <VHaz R={RCORTE} lentas={LEN_MIX} iix={0.3} sale={entre(b, TM + 0.08, 0.85)} seed="tm" />
              </group>
            ) : null}
            {marc > 0 ? <TfMarcador p={[0, YMARC, 0]} escala={0.75 * marc} focoA={0.05} focoB={1} fase={b * 10} /> : null}
            <Polvo b={b} radio={6} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A, TM + 0.02]} />
      {fuera ? <Chip b={b} a={0.02} z={A} t="MÁS RESPUESTAS B" x={540} y={330} color={TF_B} /> : null}
      {!fuera ? (
        <>
          <Rotulos
            cam={cam}
            b={b}
            items={[
              { p: tfMarcTexto([0, YMARC, 0], 0.75, -1), t: "A: 0–1", a: A + 0.08, z: TM, color: TF_A, tam: 52, anton: true },
              { p: tfMarcTexto([0, YMARC, 0], 0.75, 1), t: "B: 2–3", a: A + 0.08, z: TM, color: TF_B, tam: 52, anton: true },
              { p: [-0.98, YCORTE - 0.52, 0.2], t: "MÁS A", a: TM + 0.16, z: 1.1, color: TF_A, tam: 40, anton: true },
              { p: [0.98, YCORTE - 0.52, 0.2], t: "MÁS B", a: TM + 0.16, z: 1.1, color: TF_B, tam: 40, anton: true },
            ]}
          />
          <Etiquetas cam={cam} b={b} items={[{ p: enCorte([0, YCORTE, 0], ROT, 1, CEL5_L), t: "Lentas · tipo I", a: 0.36, z: TM - 0.02, o: [100, 130], color: ROJO }]} />
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: enCorte(PM, ROT, SM, CELM_L), t: "Lentas", a: TM + 0.22, z: 1.1, o: [-40, -200], color: ROJO },
              { p: enCorte(PM, ROT, SM, CELM_R), t: "Rápidas", a: TM + 0.26, z: 1.1, o: [60, 150], color: BLANCO },
            ]}
          />
        </>
      ) : null}
      <Dato b={b} a={0.26} z={TM} t="FIBRAS LENTAS 🏃" sub="como un maratonista" color={TF_B} y={250} tam={88} />
      <Dato b={b} a={TM + 0.04} z={1.1} t="MIXTO" sub="como la mayoría · mitad y mitad" color={K.lima} y={250} tam={104} />
    </AbsoluteFill>
  );
};

// 6 · Aviso: es solo un juego; la certeza es la biopsia; el entrenamiento cambia fibras (IIx -> IIa) ---
const B6 = 0.52;
const YM6 = MN.cadera - MN.muslo * 0.38;
const XM6 = 0.11 + MN.g * 0.3; // pierna derecha (+X)
const PIEL6: V3 = [XM6 + 0.075, YM6, 0.02];
const CORTE6: V3 = [0.22, -0.15, 0];
const Aviso: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < B6;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.9, 1.25, 5.6], l: [0, 1.05, 0], fov: 36 },
          { b: 0.17, p: [0.95, 1.15, 5.0], l: [0, 0.95, 0], fov: 36 },
          { b: 0.3, p: [0.75, YM6 + 0.3, 2.4], l: [0.2, YM6 + 0.02, 0], fov: 36 },
          { b: B6, p: [0.6, YM6 + 0.22, 2.0], l: [0.22, YM6, 0], fov: 36 },
        ],
        b,
      )
    : camara(
        [
          { b: B6, p: [0.2, -0.05, 6.4], l: [0, -0.2, 0], fov: 38 },
          { b: 1, p: [-0.2, -0.1, 6.2], l: [0, -0.2, 0], fov: 38 },
        ],
        b,
      );
  const marc = 1 - entre(b, 0.15, 0.22);
  // aguja: se acerca, entra apenas, sale con la muestra
  const entra = entre(b, 0.26, 0.36);
  const saca = entre(b, 0.4, 0.48);
  const fueraAguja = 0.9 * (1 - entra) - 0.05 * entra + 0.3 * saca;
  const muestra = entre(b, 0.4, 0.46);
  const cambia = entre(b, 0.66, 0.9);
  const iix = 0.22 - 0.16 * cambia;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? undefined : [6, 22]}>
        {fuera ? (
          <>
            <CuerpoSoma {...NEUTRO} abd={0.85} brilla={0.12} colorBrillo={K.lima} />
            <Piso r={0.45} />
            {marc > 0 ? <TfMarcador p={[0, 2.0, 0]} escala={0.45 * marc} focoA={0.5} focoB={0.5} fase={b * 8} /> : null}
            {b > 0.2 ? <TfAguja p={PIEL6} fuera={fueraAguja} muestra={muestra} escala={0.42} inclina={0.25} /> : null}
          </>
        ) : (
          <>
            <F3Corte p={CORTE6} r={0.65} lentas={0.45} iix={iix} brillaIIx={visible(b, 0.62, 0.95, 0.05)} seed="t6" />
            <Mancuerna p={[-0.8, 0.85, 0.2]} escala={0.55} giro={0.2 * Math.sin(b * 14)} color="#3a4250" />
            <F2Flecha a={[-0.6, 0.55, 0.2]} b={[-0.3, 0.25, 0.2]} color={K.lima} r={0.035} op={entre(b, B6 + 0.06, B6 + 0.12)} />
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[B6]} />
      {fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [PIEL6[0] + 0.1, PIEL6[1], PIEL6[2]], t: "Aguja de biopsia", a: 0.27, z: 0.42, o: [40, -200], color: K.lima },
            { p: [PIEL6[0] + 0.15, PIEL6[1], PIEL6[2]], t: "Muestra mínima", a: 0.44, z: B6, o: [40, 200], color: "#ff8a9a" },
          ]}
        />
      ) : (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [-0.8, 0.55, 0.3], t: "ENTRENO", a: B6 + 0.05, z: 1.1, color: K.lima, tam: 40, anton: true },
            { p: [CORTE6[0] + 0.35, CORTE6[1] + 0.86, 0.3], t: "IIx → IIa", a: 0.66, z: 1.1, color: BLANCO, tam: 52, anton: true },
          ]}
        />
      )}
      <Chip b={b} a={0.02} z={0.22} t="ES SOLO UN JUEGO" x={540} y={1100} color={K.amarillo} />
      <Chip b={b} a={0.24} z={B6} t="LA CERTEZA: BIOPSIA" x={540} y={330} color={K.lima} />
      <Dato b={b} a={B6 + 0.04} z={1.1} t="EL ENTRENAMIENTO LAS CAMBIA" sub="sobre todo IIx → IIa" color={K.lima} y={250} tam={70} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿Cuál fue tu <span style={{ color: K.lima }}>resultado</span>?</>}
    escribe="Me salió…"
    ideas={["MÁS A ⚡", "MÁS B 🏃", "MIXTO"]}
  />
);

const T = [
  "Adivina qué fibras tienes con solo **tres preguntas**. Ve contando tus respuestas.",
  "Pregunta uno: en una carrera, ¿qué se te da mejor? Opción A: un **sprint** corto. Opción B: correr **largo** sin parar.",
  "Pregunta dos: en el gym, ¿qué prefieres? Opción A: pocas repeticiones con **mucho peso**. Opción B: **muchas** repeticiones sin cansarte.",
  "Pregunta tres: en un esfuerzo intenso, ¿cómo eres? Opción A: **explosivo**, pero te cansas rápido. Opción B: no tan explosivo, pero **casi no te cansas**.",
  "Si tienes más respuestas A, tiendes a fibras **rápidas**, como un velocista.",
  "Si tienes más B, tus fibras tienden a ser **lentas**, como un maratonista. Y si quedaste en medio, eres **mixto**, como la mayoría.",
  "Ojo: esto es solo un juego. Saberlo con precisión requiere una **biopsia** de músculo, y el entrenamiento también cambia tus fibras.",
  "¿Cuál fue tu resultado? **Comenta**: A, B, o mixto.",
];

const ESCENAS = [Gancho, Pregunta1, Pregunta2, Pregunta3, MasA, MasB, Aviso, Final];

export const TESTFIBRAS: ShortDef = {
  id: "Short-Testfibras",
  titulo: "¿Qué fibras tienes tú? Test rápido",
  planos: ESCENAS.map((Escena, i) => ({ id: `testfibras-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
