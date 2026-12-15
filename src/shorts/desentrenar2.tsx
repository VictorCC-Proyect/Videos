// Short (formato 2): ¿Qué se pierde primero: la fuerza o el cardio?
// Fuentes: Mujika y Padilla 2000, Parte I (doi 10.2165/00007256-200030020-00002) y Parte II (doi 10.2165/00007256-200030030-00001): baja rápido el VO2máx y el volumen de sangre, bajan enzimas oxidativas/mitocondrias; la fuerza baja lento; entrenamiento reducido con intensidad mantiene adaptaciones.
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, entre, lineal, mix, PlanoDef, useBeat, V3 } from "../fisio/motor";
import { Polvo, rnd, Tubo } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { MiniATP } from "../fisio/energia/e1";
import { EscenaCompartir } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Atleta, Piso } from "./modelos";
import { Sol } from "./modelos-ayunas";
import { Corazon } from "./modelos-cafeina";
import { PulsoC } from "./modelos-calambres";
import { Aliento, CalendarioVacaciones, GlobuloRojo, Medidor, SANGRE_C, Sudor } from "./modelos-desentrenar2";
import { O2Mol } from "./modelos-energia";
import { F2_COL, F2Fibra, f2Polilinea } from "./modelos-fibras";
import { F3Nervio, F3Placa, F3Soma } from "./modelos-fibras3";
import { SentadillaBarra } from "./modelos-futbol";
import { Check } from "./modelos-mtor";
import { CalendarioSemanas, InteriorMitos, MITO_POS } from "./modelos-principiante";
import { AtletaPesa } from "./modelos-repeticiones";
import { Barra3D, Rotulos } from "./modelos-sueno";
import { Cerebro } from "./modelos-vacaciones";
import { Cronometro } from "./modelos-velocista";
import { camViaje, cortesViaje, Viaje } from "./viaje";

// Codigo de color: FUERZA = naranja, CARDIO / resistencia = cian.
const FUERZA = K.naranja;
const CARDIO = K.cian;

/** Barras FUERZA vs CARDIO (sin numeros) centradas en x0. */
const Barras: React.FC<{ x0: number; fuerza: number; cardio: number; alto?: number; checks?: number }> = ({ x0, fuerza, cardio, alto = 1.1, checks = 0 }) => (
  <group position={[x0, 0, 0]}>
    <group position={[-0.55, 0, 0]}>
      <Barra3D valor={fuerza} color={FUERZA} alto={alto} r={0.2} />
      {checks > 0.02 ? <Check p={[0, alto * 0.62, 0.45]} escala={0.9 * checks} color={K.lima} /> : null}
    </group>
    <group position={[0.55, 0, 0]}>
      <Barra3D valor={cardio} color={CARDIO} alto={alto} r={0.2} />
      {checks > 0.02 ? <Check p={[0, alto * 0.62, 0.45]} escala={0.9 * checks} color={K.lima} /> : null}
    </group>
    <Piso color={K.lima} r={1.2} brillo={0.25} />
  </group>
);

// 0 · Gancho: dos atletas, FUERZA (sentadilla con barra) y CARDIO (corre) ------------------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.35, 1.15, 7.0], l: [0, 0.78, 0], fov: 38 },
      { b: 0.5, p: [0.05, 1.12, 6.7], l: [0, 0.8, 0], fov: 38 },
      { b: 1, p: [-0.45, 1.05, 5.9], l: [0, 0.82, 0], fov: 38 },
    ],
    b,
  );
  const k = 0.5 - 0.5 * Math.cos(b * 10);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group position={[-0.66, 0, 0]} rotation={[0, 0.3, 0]}>
          <SentadillaBarra k={0.8 * k} musculo={0.8} brilla={0.25 + 0.35 * k} colorBrillo={FUERZA} />
          <Piso color={FUERZA} r={0.6} brillo={0.6} />
        </group>
        <group position={[0.66, 0, 0]} rotation={[0, -0.3, 0]}>
          <Atleta ej="sprint" fase={b * 55} brilla={0.35 + 0.2 * Math.sin(b * 25) ** 2} colorBrillo={CARDIO} />
          <Piso color={CARDIO} r={0.6} brillo={0.6} />
        </group>
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [-0.66, 2.05, 0], t: "FUERZA", a: 0.5, z: 1.1, color: FUERZA, tam: 60, anton: true },
          { p: [0.66, 2.05, 0], t: "CARDIO", a: 0.56, z: 1.1, color: CARDIO, tam: 60, anton: true },
        ]}
      />
      <Titular b={b} a={0.62} z={1.1} y={215} tam={84} t={<>¿Cuál se pierde <span style={{ color: K.lima }}>primero</span>?</>} />
      <Chip b={b} a={0.78} z={1.1} t="SI DEJAS DE ENTRENAR" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 1 · La resistencia baja primero: el corredor se cansa antes ----------------------------------
/** Integral de lineal(b, a, z): para que la fase de carrera frene sin saltos. */
const rampaInt = (b: number, a: number, z: number) => (b <= a ? 0 : b <= z ? (b - a) ** 2 / (2 * (z - a)) : (z - a) / 2 + (b - z));
const CORRE_X = -0.15;
const MED: V3 = [0.78, 0.35, 0.35];

const Resistencia: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fase = b * 60 - 36 * rampaInt(b, 0.4, 0.8);
  const marcha = mix(1.7, 0.85, entre(b, 0.4, 0.8));
  const cal = entre(b, 0.18, 0.28) * (1 - entre(b, 0.56, 0.64));
  const dias = lineal(b, 0.24, 0.56);
  const nivel = 1 - 0.62 * entre(b, 0.3, 0.62);
  const cansa = entre(b, 0.55, 0.75);
  const cam = camara(
    [
      { b: 0, p: [0.5, 1.15, 6.4], l: [0.2, 0.95, 0], fov: 38 },
      { b: 0.55, p: [0.1, 1.15, 6.0], l: [0.2, 1.0, 0], fov: 38 },
      { b: 0.7, p: [0.65, 1.4, 3.9], l: [0.4, 1.1, 0], fov: 38 },
      { b: 1, p: [0.45, 1.45, 3.6], l: [0.4, 1.12, 0], fov: 38 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group position={[CORRE_X, 0, 0]}>
          <Humano fase={fase} marcha={marcha} musculo={0.8} brilla={mix(0.4, 0.12, cansa)} colorBrillo={CARDIO} />
          <Aliento p={[0, 1.6, 0.1]} b={b} ritmo={mix(2, 6, cansa)} fuerza={0.4 + 0.6 * cansa} />
          <Sudor p={[0, 1.72, 0.02]} b={b} k={cansa} />
          <Piso color={CARDIO} r={0.65} />
        </group>
        <group position={MED} scale={0.95}>
          <Medidor nivel={nivel} color={CARDIO} />
        </group>
        {cal > 0.01 ? (
          <group position={[-0.5, 2.25, -0.8]} scale={0.95 * cal}>
            <CalendarioSemanas semanas={3} marca={dias} color={K.lima} cab={CARDIO} />
          </group>
        ) : null}
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [MED[0], MED[1] + 1.38, MED[2]], t: "RESISTENCIA", a: 0.06, z: 1.1, color: CARDIO, tam: 40, anton: true },
          { p: [-0.5, 2.66, -0.8], t: "pocas semanas sin entrenar", a: 0.24, z: 0.62, color: K.tinta, tam: 32 },
        ]}
      />
      <Dato b={b} a={0.04} z={0.2} t="Resistencia" sub="lo primero que baja" color={CARDIO} y={250} tam={96} />
      <Dato b={b} a={0.64} z={1.1} t="Te cansas antes" color={K.rojo} y={250} tam={96} />
      <Chip b={b} a={0.7} z={1.1} t="MÁS RÁPIDO SIN AIRE" x={540} y={1100} color={CARDIO} />
    </AbsoluteFill>
  );
};

// 2 · Menos volumen de sangre y menos O2 por latido ------------------------------------------
const PECHO: V3 = [0.05, 1.36, 0.12];
const S1 = 0.2;
const S2 = 0.52;
const HEART: V3 = [0, 1.05, 0];
const VASO: V3[] = [
  [0.05, 0.55, 0],
  [0.35, 0.0, 0.1],
  [0.15, -0.75, 0.12],
  [-0.3, -1.5, 0.05],
  [-0.25, -2.5, 0],
];
const N_GR = 26;

const Sangre: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < S1;
  const pulso = Math.pow(Math.max(0, Math.sin(b * 46)), 8);
  const baja = entre(b, S1 + 0.04, 0.46);
  const dens = mix(1, 0.45, baja);
  const o2 = entre(b, S2 + 0.04, S2 + 0.14);
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [1.4, 1.3, 4.8], l: [0, 1.0, 0], fov: 38 },
          { b: S1, p: [0.2, 1.38, 0.85], l: PECHO, fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: S1, p: [0.6, -0.55, 2.7], l: [0.1, -0.9, 0], fov: 40 },
          { b: S2 - 0.04, p: [0.2, -0.6, 2.4], l: [0.05, -0.85, 0], fov: 40 },
          { b: S2 + 0.08, p: [0.5, 0.75, 5.8], l: [0, 0.3, 0], fov: 40 },
          { b: 1, p: [-0.3, 0.75, 5.4], l: [0, 0.3, 0], fov: 40 },
        ],
        b,
      );
  const flujo = b * 0.55;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fuera ? K.fondo2 : "#2a0d12"} niebla={fuera ? undefined : [6, 16]}>
        {fuera ? (
          <>
            <Atleta ej="parado" brilla={0.12} colorBrillo={K.rojo} musculo={0.55} />
            <Corazon p={PECHO} escala={0.08} pulso={pulso} brillo={0.6} />
            <Piso color={K.rojo} />
          </>
        ) : (
          <>
            <Corazon p={HEART} escala={0.42} pulso={pulso} brillo={0.4} />
            <Tubo puntos={VASO} radio={0.3} color={SANGRE_C} opacidad={0.22} segmentos={60} />
            {Array.from({ length: N_GR }).map((_, i) => {
              const r0 = rnd(`gr${i}`);
              const vis = Math.min(1, Math.max(0, (dens - r0) * 8));
              if (vis <= 0.02) return null;
              const u = (i / N_GR + flujo + 0.04 * pulso) % 1;
              const q = f2Polilinea(VASO, u);
              const d: V3 = [(rnd(`gx${i}`) - 0.5) * 0.3, (rnd(`gy${i}`) - 0.5) * 0.1, (rnd(`gz${i}`) - 0.5) * 0.3];
              const p: V3 = [q[0] + d[0], q[1] + d[1], q[2] + d[2]];
              const op = Math.min(vis, u * 10, (1 - u) * 10);
              return (
                <group key={i}>
                  <GlobuloRojo p={p} r={0.1 * Math.min(1, vis * 1.2)} giro={b * 3 + i} op={op} />
                  {o2 > 0.01 ? <O2Mol p={[p[0] + 0.1, p[1] + 0.08, p[2] + 0.08]} escala={0.45 * o2} op={op} giro={b * 5 + i} /> : null}
                </group>
              );
            })}
            <Polvo b={b} radio={5} color="#ff9aa6" />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[S1]} color="#ffb3b3" />
      {!fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: f2Polilinea(VASO, 0.55), t: "Sangre", a: S1 + 0.04, z: S2 - 0.04, o: [90, -120], color: "#ff8f9a" },
            { p: [HEART[0] + 0.2, HEART[1] + 0.1, 0.2], t: "Corazón", a: S2 + 0.08, z: 1.1, o: [-210, 70], color: "#ff8f9a" },
            { p: f2Polilinea(VASO, 0.45), t: "O₂", a: S2 + 0.16, z: 1.1, o: [110, 60], color: K.cian },
          ]}
        />
      ) : null}
      <Dato b={b} a={S1 + 0.04} z={S2} t="Menos sangre" sub="baja tu volumen de sangre" color={K.rojo} y={250} tam={96} />
      <Dato b={b} a={S2 + 0.06} z={1.1} t="Menos O₂" sub="en cada latido" color={K.cian} y={250} tam={104} />
      <Chip b={b} a={0.03} z={S1} t="¿POR QUÉ?" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 3 · Dentro de la fibra: disminuyen las mitocondrias, menos O2 usado, menos ATP ----------------
const V3_FIN = 0.3;
const Mitocondrias: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const viaje = b < V3_FIN;
  const t = lineal(b, 0, V3_FIN);
  const baja = entre(b, 0.36, 0.6);
  const n = mix(11.99, 4, baja);
  const vivas = Math.floor(n) + 1;
  const cam = viaje
    ? camViaje(t)
    : camara(
        [
          { b: V3_FIN, p: [0, 0.3, 10.5], l: [0, -0.9, 0], fov: 40 },
          { b: 0.6, p: [0.4, 0.1, 8.8], l: [0, -0.6, 0], fov: 40 },
          { b: 1, p: [-0.3, 0.3, 9.6], l: [0, -0.7, 0], fov: 40 },
        ],
        b,
      );
  const flujo = entre(b, V3_FIN, V3_FIN + 0.06);
  const nO2 = Math.round(mix(18, 7, baja));
  const nATP = Math.round(mix(16, 5, baja));
  const MED3: V3 = [1.15, -1.7, 2.2];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={viaje ? (t > 0.72 ? [10, 34] : undefined) : [7, 22]}>
        {viaje && t < 0.72 ? (
          <Viaje t={t} b={b} ej="parado" colorBrillo={CARDIO} />
        ) : (
          <>
            <InteriorMitos n={n} tam={1} brilloMito={0.15 + 0.25 * (1 - baja)} />
            {flujo > 0
              ? Array.from({ length: nO2 }).map((_, i) => {
                  const f = (b * 1.4 + rnd(`o${i}`)) % 1;
                  const m = MITO_POS[i % Math.min(vivas, MITO_POS.length)].p;
                  const desde: V3 = [-2.8, m[1] + (rnd(`oy${i}`) - 0.5) * 1.5, 1.6];
                  const p: V3 = [mix(desde[0], m[0], f), mix(desde[1], m[1], f), mix(desde[2], m[2] + 0.3, f)];
                  return <O2Mol key={`o${i}`} p={p} escala={1.6} op={flujo * Math.min(1, f * 6, (1 - f) * 5)} giro={b * 4 + i} />;
                })
              : null}
            {flujo > 0
              ? Array.from({ length: nATP }).map((_, i) => {
                  const f = (b * 1.1 + rnd(`a${i}`)) % 1;
                  const m = MITO_POS[(i + 1) % Math.min(vivas, MITO_POS.length)].p;
                  const ang = rnd(`aa${i}`) * Math.PI * 2;
                  const p: V3 = [m[0] + Math.cos(ang) * f * 1.3, m[1] + Math.sin(ang) * f * 1.3, m[2] + 0.5 + f * 0.6];
                  return <MiniATP key={`a${i}`} p={p} escala={1.5} op={flujo * Math.min(1, f * 6, (1 - f) * 4)} brillo={0.6} />;
                })
              : null}
            <group position={MED3} scale={1.3}>
              <Medidor nivel={mix(1, 0.4, entre(b, 0.55, 0.8))} color={K.amarillo} />
            </group>
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={cortesViaje(0, V3_FIN)} color={K.naranja} />
      {!viaje ? (
        <>
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: [MITO_POS[0].p[0], MITO_POS[0].p[1] + 0.25, MITO_POS[0].p[2]], t: "Mitocondrias", a: V3_FIN + 0.02, z: 1.1, o: [80, -150], color: K.naranja },
              { p: [-2.2, 1.0, 1.6], t: "O₂", a: 0.62, z: 1.1, o: [40, -110], color: K.cian },
            ]}
          />
          <Rotulos cam={cam} b={b} items={[{ p: [MED3[0], MED3[1] + 1.85, MED3[2]], t: "ENERGÍA", a: 0.55, z: 1.1, color: K.amarillo, tam: 40, anton: true }]} />
        </>
      ) : null}
      <Chip b={b} a={0.03} z={V3_FIN} t="DENTRO DE TUS FIBRAS" x={540} y={1100} color={K.naranja} />
      <Dato b={b} a={V3_FIN + 0.04} z={0.6} t="Menos mitocondrias" sub="las fábricas de energía" color={K.naranja} y={250} tam={84} />
      <Dato b={b} a={0.62} z={1.1} t="Menos energía" sub="usan menos oxígeno" color={K.amarillo} y={250} tam={96} />
    </AbsoluteFill>
  );
};

// 4 · La fuerza aguanta: el nervio sigue mandando impulsos y la fibra sigue fuerte -------------
const F1 = 0.34;
const F2 = 0.72;
const RUTA_CUERPO: V3[] = [
  [0, 1.64, 0.02],
  [0, 1.5, -0.03],
  [0.12, 1.47, -0.01],
  [0.24, 1.44, 0.03],
  [0.27, 1.3, 0.06],
];
const SOMA: V3 = [0, 0.9, 0];
const FIBRAS = [
  { y: -0.3, x: -0.45 },
  { y: -0.78, x: 0.15 },
  { y: -1.26, x: 0.55 },
];
const placa = (i: number): V3 => [FIBRAS[i].x, FIBRAS[i].y + 0.19, 0.1];
const rutaAxon = (i: number): V3[] => [SOMA, [0, 0.35, 0.12], [0, 0.0, 0.16], [FIBRAS[i].x * 0.6, (FIBRAS[i].y + 0.19) / 2, 0.16], placa(i)];
const BX = 8;

const FuerzaAguanta: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fase = b < F1 ? 0 : b < F2 ? 1 : 2;
  const k = Math.sin(((b * 5) % 1) * Math.PI);
  const via = entre(b, 0.1, 0.22);
  const cam =
    fase === 0
      ? camara(
          [
            { b: 0, p: [0.6, 1.25, 5.6], l: [0, 0.85, 0], fov: 38 },
            { b: 0.16, p: [0.5, 1.35, 4.2], l: [0.05, 1.05, 0], fov: 38 },
            { b: F1, p: [0.35, 1.5, 1.9], l: [0.15, 1.4, 0], fov: 38 },
          ],
          b,
        )
      : fase === 1
        ? camara(
            [
              { b: F1, p: [0.4, 0.1, 4.4], l: [0, -0.25, 0], fov: 40 },
              { b: F2, p: [-0.3, 0.0, 4.9], l: [0, -0.25, 0], fov: 40 },
            ],
            b,
          )
        : camara(
            [
              { b: F2, p: [BX + 0.3, 1.1, 5.8], l: [BX, 0.75, 0], fov: 38 },
              { b: 1, p: [BX - 0.3, 1.05, 5.4], l: [BX, 0.75, 0], fov: 38 },
            ],
            b,
          );
  const cae = entre(b, F2 + 0.06, F2 + 0.2);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fase === 1 ? [7, 20] : undefined}>
        {fase === 0 ? (
          <>
            <AtletaPesa k={k} carga={0.42} brilla={0.25 + 0.35 * k} colorBrillo={FUERZA} musculo={0.6} />
            <Piso color={FUERZA} />
            <Cerebro p={[0, 1.69, 0]} escala={0.27} brillo={via} />
            <F3Nervio pts={RUTA_CUERPO} z={via} r={0.012} act={via} />
            {via > 0.99 ? <PulsoC p={f2Polilinea(RUTA_CUERPO, (b * 4) % 1)} r={0.018} /> : null}
          </>
        ) : null}
        {fase === 1 ? (
          <>
            <F3Nervio pts={[[0, 2.2, -0.1], [0.05, 1.5, 0], SOMA]} r={0.026} act={0.8} />
            <F3Soma p={SOMA} tam={0.16} act={0.6 + 0.4 * Math.sin(b * 30) ** 2} seed="fa" />
            {FIBRAS.map((f, i) => {
              const u = (b * 3 + i * 0.33) % 1;
              const act = Math.max(0, 1 - u / 0.3);
              return (
                <group key={i}>
                  <group position={[0, f.y, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <F2Fibra p={[0, 0, 0]} color={F2_COL.IIa} r={0.18} alto={2.8} act={0.3 + 0.7 * act} grosor={1 + 0.06 * act} seed={`fz${i}`} />
                  </group>
                  <F3Nervio pts={rutaAxon(i)} r={0.022} act={0.7} />
                  <F3Placa p={placa(i)} act={act} />
                  <PulsoC p={f2Polilinea([[0, 2.2, -0.1], [0.05, 1.5, 0], ...rutaAxon(i)], u)} r={0.05} />
                </group>
              );
            })}
            <Polvo b={b} radio={6} />
          </>
        ) : null}
        {fase === 2 ? (
          <>
            <Barras x0={BX} fuerza={mix(1, 0.93, cae)} cardio={mix(1, 0.45, cae)} />
            <group position={[BX, 0, -1.6]} scale={0.8}>
              <AtletaPesa k={k} carga={0.42} brilla={0.3 + 0.3 * k} colorBrillo={FUERZA} musculo={0.7} />
            </group>
          </>
        ) : null}
      </Escena3D>
      <Destello b={b} en={[F1, F2]} color={F2_COL.nervio} />
      {fase === 0 ? <Etiquetas cam={cam} b={b} items={[{ p: [0, 1.72, 0.05], t: "Sistema nervioso", a: 0.14, z: F1, o: [-170, -90], color: F2_COL.nervio }]} /> : null}
      {fase === 1 ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [SOMA[0] + 0.12, SOMA[1] + 0.05, 0], t: "Nervio", a: F1 + 0.03, z: F2, o: [-190, 30], color: F2_COL.nervio },
            { p: [-0.9, FIBRAS[2].y, 0.2], t: "Fibra muscular", a: F1 + 0.08, z: F2, o: [-20, 150], color: "#ff8f9a" },
          ]}
        />
      ) : null}
      {fase === 2 ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [BX - 0.55, 1.68, 0.3], t: "FUERZA", a: F2 + 0.02, z: 1.1, color: FUERZA, tam: 50, anton: true },
            { p: [BX + 0.55, 1.68, 0.3], t: "CARDIO", a: F2 + 0.02, z: 1.1, color: CARDIO, tam: 50, anton: true },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.04} z={1.1} t="La fuerza aguanta" sub={b < F2 ? "nervios y músculo la conservan" : "mucho más que el cardio"} color={FUERZA} y={250} tam={92} />
      <Chip b={b} a={F1 + 0.1} z={F2} t="LA SEÑAL SIGUE LLEGANDO" x={540} y={1100} color={F2_COL.nervio} />
      <Chip b={b} a={F2 + 0.18} z={1.1} t="CASI INTACTA" x={540} y={1100} color={FUERZA} />
    </AbsoluteFill>
  );
};

// 5 · Consejo: 1–2 sesiones cortas pero intensas por semana en vacaciones ----------------------
const C1 = 0.42;
const C2 = 0.74;
const SESIONES = [1, 4, 8, 12, 15, 18];
const AX = 7;
const MX = 14;

const Consejo: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fase = b < C1 ? 0 : b < C2 ? 1 : 2;
  const marca = entre(b, 0.14, 0.4);
  const k = 0.5 - 0.5 * Math.cos(b * 22);
  const cam =
    fase === 0
      ? camara(
          [
            { b: 0, p: [0.3, 0.7, 5.9], l: [0, 0.45, 0], fov: 40 },
            { b: C1, p: [-0.25, 0.65, 5.2], l: [0, 0.45, 0], fov: 40 },
          ],
          b,
        )
      : fase === 1
        ? camara(
            [
              { b: C1, p: [AX + 0.7, 1.25, 5.4], l: [AX, 0.85, 0], fov: 38 },
              { b: C2, p: [AX - 0.3, 1.2, 4.6], l: [AX, 0.9, 0], fov: 38 },
            ],
            b,
          )
        : camara(
            [
              { b: C2, p: [MX + 0.3, 1.1, 5.8], l: [MX, 0.75, 0], fov: 38 },
              { b: 1, p: [MX - 0.3, 1.05, 5.4], l: [MX, 0.75, 0], fov: 38 },
            ],
            b,
          );
  const reloj = lineal(b, C1 + 0.04, C2 - 0.04);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fase === 0 ? "#12424a" : K.fondo2}>
        {fase === 0 ? (
          <>
            <Sol p={[-1.5, 2.0, -4]} r={0.45} />
            <group position={[0, 0.55, 0]} scale={0.88}>
              <CalendarioVacaciones semanas={3} sesiones={SESIONES} marca={marca} color={K.lima} cab={CARDIO} />
            </group>
          </>
        ) : null}
        {fase === 1 ? (
          <group position={[AX, 0, 0]}>
            <SentadillaBarra k={0.85 * k} musculo={0.8} brilla={0.35 + 0.45 * k} colorBrillo={FUERZA} />
            <Piso color={FUERZA} r={0.7} brillo={0.6} />
            <Cronometro p={[0.8, 0.8, 0.25]} frac={reloj * 0.3} escala={0.32} color={K.lima} />
          </group>
        ) : null}
        {fase === 2 ? <Barras x0={MX} fuerza={0.97} cardio={0.95} checks={entre(b, C2 + 0.08, C2 + 0.16)} /> : null}
      </Escena3D>
      <Destello b={b} en={[C1, C2]} />
      {fase === 2 ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [MX - 0.55, 1.68, 0.3], t: "FUERZA", a: C2 + 0.02, z: 1.1, color: FUERZA, tam: 50, anton: true },
            { p: [MX + 0.55, 1.68, 0.3], t: "CARDIO", a: C2 + 0.02, z: 1.1, color: CARDIO, tam: 50, anton: true },
          ]}
        />
      ) : null}
      <Chip b={b} a={0.03} z={C1} t="EN VACACIONES" x={540} y={1100} color={CARDIO} />
      <Dato b={b} a={0.16} z={C1} t="1–2 sesiones" sub="por semana" color={K.lima} y={250} tam={104} />
      <Chip b={b} a={C1 + 0.04} z={C2} t="CORTAS PERO INTENSAS" x={540} y={1100} color={FUERZA} />
      <Dato b={b} a={C2 + 0.04} z={1.1} t="Mantienes lo ganado" color={K.lima} y={250} tam={84} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaCompartir
    textos={textos}
    pregunta={<>¿Tú cuántas semanas vas a descansar en <span style={{ color: K.lima }}>diciembre</span>? 👇</>}
    escribe="Yo descanso…"
    cta="Si te perdiste la Parte 1, está en mi perfil"
  />
);

const T = [
  "¿Qué se pierde primero si dejas de entrenar: la fuerza o el cardio?",
  "Lo primero que baja es tu **resistencia**: en pocas semanas ya te cansas antes.",
  "¿Por qué? Baja tu **volumen de sangre**, y el corazón manda menos oxígeno en cada latido.",
  "Y dentro de tus fibras disminuyen las **mitocondrias**, las fábricas que usan ese oxígeno para darte energía.",
  "La **fuerza**, en cambio, aguanta mucho más: tu sistema nervioso y tu músculo la conservan mejor.",
  "El consejo: en vacaciones, aunque sea **una o dos sesiones cortas**, pero intensas, por semana te ayudan a mantener lo ganado.",
  "¿Tú cuántas semanas vas a descansar en diciembre? **Escríbelo** abajo. Y si te perdiste la Parte uno, está en mi perfil.",
];

const ESCENAS = [Gancho, Resistencia, Sangre, Mitocondrias, FuerzaAguanta, Consejo, Final];

export const DESENTRENAR2: ShortDef = {
  id: "Short-Desentrenar2",
  titulo: "¿Qué se pierde primero: la fuerza o el cardio?",
  gancho: <>¿Qué se pierde primero: la <span style={{ color: K.naranja }}>fuerza</span> o el <span style={{ color: K.cian }}>cardio</span>?</>,
  planos: ESCENAS.map((Escena, i) => ({ id: `desentrenar2-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
