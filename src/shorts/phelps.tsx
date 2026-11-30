// Short: ¿Michael Phelps nació con el cuerpo perfecto para nadar?
// Fuentes: Medidas reportadas públicamente; Holway, Nutrición sin dogmas, Tomo 1, 1.4.1 y 2.11.9.
// El nadador es una figura estilizada genérica (sin rasgos faciales); su nombre solo aparece en texto.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { camara, entre, mix, PlanoDef, useBeat, V3, visible } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, K, pop, ShortDef, Titular } from "./marco";
import { Piso } from "./modelos";
import { LlamaGasto } from "./modelos-ayunas";
import { F2ADN, F2Flecha } from "./modelos-fibras";
import { Hamburguesa, Pastel, PlatoComida, Pizza } from "./modelos-neat";
import {
  ALTO_PODIO,
  Alberca,
  Banco,
  Burbujas,
  Cota,
  Guia,
  Medalla,
  NADADOR,
  Nadador,
  NadadorCrol,
  nadMedidas,
  nadPuntos,
  poseCruz,
  PoseNad,
  POSE_PARADO,
  PROM,
  Podio,
  Salpicadura,
} from "./modelos-phelps";
import { BarraCambio, CalendarioSemanas, LibroHolway } from "./modelos-principiante";
import { CuerpoSoma, Estadiometro as EstadiometroBase, POBLACION, puntoCarta, PuntoCarta, Soma, Somatocarta } from "./modelos-somatotipos";
import { Barra3D, Rotulos } from "./modelos-sueno";

const useSeg = () => useCurrentFrame() / 30;
const MN = nadMedidas(NADADOR);
const MP = nadMedidas(PROM);
const BRAZADA = Math.PI * 2 * 0.75; // ciclos de brazada por segundo (rad/s)

// 0 · Gancho: un nadador en el banco de salida -------------------------------------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = useSeg();
  const Z = 8.35;
  const yB = 0.3 + 0.72;
  const cam = camara(
    [
      { b: 0, p: [3.8, 1.4, 1.8], l: [0, 1.85, Z], fov: 38 },
      { b: 1, p: [2.2, 1.7, 1.4], l: [0, 1.9, Z], fov: 38 },
    ],
    b,
  );
  const balanceo = Math.sin(t * 5) * 0.5 * entre(b, 0.3, 0.45);
  const pose: PoseNad = { ...POSE_PARADO, hombroD: [-balanceo, 0, 0.14], hombroI: [balanceo, 0, 0.14] };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#0d3a4a">
        <Alberca t={t} carriles={3} largo={16} />
        <Banco p={[0, 0.3, Z]} />
        <group position={[0, yB, Z]} rotation={[0, Math.PI, 0]}>
          <Nadador {...NADADOR} pose={pose} brilla={0.15} colorBrillo={K.cian} />
        </group>
      </Escena3D>
      <Chip b={b} a={0.08} z={1} t="MICHAEL PHELPS" x={540} y={1100} color={K.cian} />
      <Titular b={b} a={0.02} z={1} y={270} tam={118} t="¿Nació perfecto para nadar?" />
    </AbsoluteFill>
  );
};

// 1 · Estatura vs envergadura: brazos = remos ---------------------------------------------
const Envergadura: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = useSeg();
  const cruz = entre(b, 0.33, 0.45);
  const baja = entre(b, 0.06, 0.18);
  const remo = entre(b, 0.76, 0.84);
  const barre = Math.sin(t * 3.2) * 0.55 * remo;
  const base = poseCruz(cruz);
  const pose: PoseNad = remo > 0 ? { ...base, hombroD: [0, -barre, Math.PI / 2], hombroI: [0, barre, Math.PI / 2] } : base;
  const pt = nadPuntos(NADADOR);
  const yH = MN.hombroY - 0.02;
  const vert = entre(b, 0.12, 0.26);
  const hor = entre(b, 0.45, 0.6);
  const cam = camara(
    [
      { b: 0, p: [1.2, 1.1, 7.6], l: [0, 0.68, 0], fov: 38 },
      { b: 1, p: [-0.9, 1.3, 7.4], l: [0, 0.68, 0], fov: 38 },
    ],
    b,
  );
  const xV = 0.55;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <Nadador {...NADADOR} pose={pose} brilla={0.12} resalta={{ brazos: 0.5 * entre(b, 0.45, 0.6) }} colorBrillo={K.lima} />
        <Piso r={0.6} color={K.cian} />
        <Estadio h={mix(2.25, MN.est, baja)} />
        {vert > 0 ? <F2Flecha a={[xV, 0.02, 0.3]} b={[xV, 0.02 + (MN.est - 0.02) * vert, 0.3]} color={K.cian} r={0.022} doble /> : null}
        {hor > 0 ? (
          <F2Flecha a={[-(MN.env / 2) * hor, yH + 0.16, 0.15]} b={[(MN.env / 2) * hor, yH + 0.16, 0.15]} color={K.lima} r={0.024} doble />
        ) : null}
        {hor > 0.9 ? (
          <>
            <Cota x={pt.puntaD[0]} y0={yH - 0.05} y1={yH + 0.2} color={K.lima} r={0.008} />
            <Cota x={pt.puntaI[0]} y0={yH - 0.05} y1={yH + 0.2} color={K.lima} r={0.008} />
          </>
        ) : null}
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [xV + 0.08, MN.est * 0.55, 0.3], t: "1.93 m", a: 0.2, z: 1, color: K.cian, tam: 64, anton: true, ancla: "izq" },
          { p: [0, yH + 0.32, 0.15], t: "2.01 m", a: 0.55, z: 1, color: K.lima, tam: 72, anton: true },
        ]}
      />
      <Dato b={b} a={0.02} z={0.5} t="ESTATURA ≈ 1.93 m" y={270} color={K.cian} tam={84} />
      <Dato b={b} a={0.5} z={1} t="ENVERGADURA ≈ 2.01 m" sub="punta a punta, con los brazos abiertos" y={260} tam={80} />
      <Chip b={b} a={0.76} z={1} t="BRAZOS = REMOS" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

/** Estadiometro detras del nadador (reutiliza el de somatotipos). */
const Estadio: React.FC<{ h: number }> = ({ h }) => <EstadiometroBase p={[-0.3, 0, -0.2]} h={h} alto={2.3} />;

// 2 · Proporciones: torso largo, piernas cortas -------------------------------------------
const Proporciones: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = useSeg();
  const torso = entre(b, 0.1, 0.22);
  const piernas = entre(b, 0.3, 0.42);
  const cam = camara(
    [
      { b: 0, p: [0.9, 1.0, 8.8], l: [0, 0.67, 0], fov: 38 },
      { b: 1, p: [-0.7, 1.1, 8.6], l: [0, 0.67, 0], fov: 38 },
    ],
    b,
  );
  const xP = -0.6;
  const xN = 0.6;
  const giro = Math.sin(t * 0.8) * 0.15;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <group position={[xP, 0, 0]} rotation={[0, giro, 0]}>
          <Nadador {...PROM} tono="#6d7d86" musculo={0.7} gorra={null} />
          <Piso r={0.42} color="#9fb8b4" brillo={0.3} />
        </group>
        <group position={[xN, 0, 0]} rotation={[0, -giro, 0]}>
          <Nadador {...NADADOR} brilla={0.1} colorBrillo={K.lima} resalta={{ torso: 0.6 * torso, piernas: 0.5 * piernas }} />
          <Piso r={0.42} color={K.cian} />
        </group>
        {/* guias: hombros iguales, cadera mas baja en el nadador */}
        <Guia y={MN.hombroY} x0={-1.15} x1={1.15} color={K.tinta} op={0.7 * torso} />
        <Guia y={MP.cadera} x0={-1.15} x1={0.1} color="#9fb8b4" op={0.9 * torso} />
        <Guia y={MN.cadera} x0={0.1} x1={1.15} color={K.rosa} op={torso} />
        {torso > 0 ? <Cota x={1.12} y0={MN.cadera} y1={MN.cadera + (MN.hombroY - MN.cadera) * torso} color={K.rosa} /> : null}
        {torso > 0 ? <Cota x={-1.12} y0={MP.cadera} y1={MP.cadera + (MP.hombroY - MP.cadera) * torso} color="#9fb8b4" /> : null}
        {piernas > 0 ? <Cota x={1.12} y0={0} y1={MN.cadera * piernas} color={K.cian} /> : null}
        {piernas > 0 ? <Cota x={-1.12} y0={0} y1={MP.cadera * piernas} color="#9fb8b4" /> : null}
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [xP, 2.1, 0], t: "PROMEDIO", a: 0.04, z: 1, color: "#9fb8b4", tam: 40, anton: true },
          { p: [xN, 2.1, 0], t: "NADADOR", a: 0.04, z: 1, color: K.cian, tam: 40, anton: true },
        ]}
      />
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: [1.12, (MN.cadera + MN.hombroY) / 2, 0], t: "Torso largo", a: 0.16, z: 1, o: [-40, -150], color: K.rosa },
          { p: [1.12, MN.cadera * 0.45, 0], t: "Piernas más cortas", a: 0.36, z: 1, o: [-60, 120], color: K.cian },
        ]}
      />
      <Dato b={b} a={0.03} z={1} t={<>Un cuerpo diseñado<br />para el agua 🏊</>} y={250} tam={80} color={K.cian} />
      <Chip b={b} a={0.64} z={1} t="+ EMPUJE · − RESISTENCIA" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 3 · Pies como aletas (bajo el agua) ------------------------------------------------------
const Aletas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = useSeg();
  const fase = t * BRAZADA;
  const avance = (t * 1.6) % 2;
  const aleta = entre(b, 0.55, 0.7);
  const yN = -0.22;
  const pieZ = -(MN.est * 0.55) - 0.05;
  const cam = camara(
    [
      { b: 0, p: [1.05, -0.85, 3.2], l: [0, -0.3, 0], fov: 40 },
      { b: 0.38, p: [1.05, -0.75, 0.4], l: [0, -0.3, -0.9], fov: 40 },
      { b: 1, p: [1.2, -0.62, -0.1], l: [0, -0.28, pieZ - 0.1], fov: 40 },
    ],
    b,
  );
  const empuje = entre(b, 0.45, 0.6);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#0a5a78" niebla={[3, 14]}>
        <group position={[0, 0, -avance]}>
          <Alberca t={t} carriles={3} largo={60} opAgua={0.7} />
        </group>
        <group position={[0, yN, 0]}>
          <NadadorCrol {...NADADOR} fase={fase} rolido={0.35} brilla={0.1} colorBrillo={K.cian} resalta={{ pies: 0.7 * entre(b, 0.3, 0.45) }} aleta={aleta} />
        </group>
        <Salpicadura p={[0.1, 0, pieZ - 0.2]} t={t} seed="p1" fuerza={0.8} />
        <Salpicadura p={[-0.1, 0, pieZ - 0.35]} t={t + 0.27} seed="p2" fuerza={0.7} />
        <Burbujas p={[0, -0.9, pieZ - 0.4]} t={t} radio={0.25} alto={0.8} />
        {empuje > 0 ? (
          <>
            <F2Flecha a={[0.08, yN - 0.05, pieZ - 0.3]} b={[0.08, yN - 0.05, pieZ - 0.3 - 0.7 * empuje]} color={K.cian} r={0.03} op={0.9} />
            <F2Flecha a={[-0.08, yN - 0.15, pieZ - 0.3]} b={[-0.08, yN - 0.2, pieZ - 0.3 - 0.55 * empuje]} color={K.cian} r={0.025} op={0.8} />
            <F2Flecha a={[0, yN - 0.5, -0.4]} b={[0, yN - 0.5, -0.4 + 0.9 * empuje]} color={K.lima} r={0.035} />
          </>
        ) : null}
        <Polvo b={b} radio={3} n={30} color="#bff4ff" />
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: [0.1, yN, pieZ + 0.05], t: "Pies grandes", a: 0.3, z: 1, o: [-60, -170], color: K.cian },
          { p: [0.08, yN - 0.05, pieZ - 0.8], t: "Empuja el agua", a: 0.5, z: 1, o: [-40, 150], color: K.cian },
          { p: [0, yN - 0.5, 0.3], t: "Avance", a: 0.56, z: 1, o: [-140, 110], color: K.lima },
        ]}
      />
      <Dato b={b} a={0.6} z={1} t="PIES = ALETAS" sub="más superficie en cada patada" y={260} tam={90} color={K.cian} />
    </AbsoluteFill>
  );
};

// 4 · Somatotipos: un punto para el nadador ------------------------------------------------
const NAD_SOMA: Soma = { endo: 2, meso: 5, ecto: 3 };
const DEPORTES: { s: Soma; n: string; c: string; a: number; o: [number, number] }[] = [
  { s: { endo: 1.5, meso: 4, ecto: 4 }, n: "Fondistas", c: K.cian, a: 0.58, o: [60, 100] },
  { s: { endo: 1.7, meso: 5.8, ecto: 1.8 }, n: "Velocistas", c: K.naranja, a: 0.64, o: [-70, -70] },
  { s: { endo: 3.5, meso: 6.5, ecto: 1 }, n: "Lanzadores", c: K.rosa, a: 0.7, o: [-90, 80] },
];
const ESC = 0.075;
const Somatotipo: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = useSeg();
  const corte = 0.3;
  const fuera = b < corte;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [1.6, 1.1, 6.6], l: [0, 0.75, 0], fov: 38 },
          { b: corte, p: [0.3, 1.2, 4.4], l: [0, 0.95, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: corte, p: [0.5, -0.25, 4.6], l: [0, -0.2, 0], fov: 38 },
          { b: 1, p: [-0.3, -0.12, 4.1], l: [0, -0.15, 0], fov: 38 },
        ],
        b,
      );
  const pN = puntoCarta(NAD_SOMA, ESC);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        {fuera ? (
          <group rotation={[0, t * 0.6, 0]}>
            <Nadador {...NADADOR} brilla={0.3} colorBrillo={K.cian} />
            <Piso r={0.5} color={K.cian} />
          </group>
        ) : (
          <>
            <Somatocarta esc={ESC} traza={entre(b, corte, corte + 0.15)} />
            {POBLACION.map((s, i) => (
              <PuntoCarta key={i} p={puntoCarta(s, ESC)} color="#9fd8ff" r={0.016} op={0.3} />
            ))}
            {DEPORTES.map((d, i) => (
              <PuntoCarta key={i} p={puntoCarta(d.s, ESC)} color={d.c} r={0.045 * entre(b, d.a, d.a + 0.04)} />
            ))}
            <PuntoCarta p={pN} color={K.lima} r={0.06 * pop(b, 0.42)} />
            <Polvo b={b} radio={4} n={40} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[corte]} />
      {fuera ? null : (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: pN, t: "Nadador", a: 0.44, z: 1, o: [70, -110], color: K.lima },
            ...DEPORTES.map((d) => ({ p: puntoCarta(d.s, ESC), t: d.n, a: d.a, z: 1, o: d.o, color: d.c })),
          ]}
        />
      )}
      <Dato b={b} a={0.03} z={1} t="SOMATOTIPOS" sub="la forma de tu cuerpo" y={260} tam={92} color={K.lima} />
      <Chip b={b} a={0.74} z={1} t="TU CUERPO INFLUYE EN TU DEPORTE" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 5 · Holway: 20 km al dia y ~8000 kcal ------------------------------------------------------
const Volumen: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = useSeg();
  const corte = 0.36;
  const libro = b < corte;
  const fase = t * BRAZADA;
  const avance = (t * 1.6) % 2;
  const km = Math.round(20 * entre(b, 0.44, 0.62));
  const llama = entre(b, 0.72, 0.82);
  const cam = libro
    ? camara(
        [
          { b: 0, p: [0.9, 0.1, 5.8], l: [0, -0.1, 0], fov: 38 },
          { b: corte, p: [-0.5, 0.15, 5.2], l: [0, -0.1, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: corte, p: [2.6, 1.7, -3.0], l: [0, 0.15, 0.3], fov: 40 },
          { b: 1, p: [2.2, 1.9, -2.2], l: [0, 0.3, 0.3], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={libro ? K.fondo2 : "#0d3a4a"}>
        {libro ? (
          <>
            <group rotation={[0, mix(-0.5, 0.25, entre(b, 0, corte)), 0]}>
              <LibroHolway abre={0} brillo={visible(b, 0.15, corte) * 0.5} />
            </group>
            <Polvo b={b} radio={3} n={30} />
          </>
        ) : (
          <>
            <group position={[-1.25, 0, -avance]}>
              <Alberca t={t} carriles={2} largo={40} />
            </group>
            <group position={[0, -0.12, 0]}>
              <NadadorCrol {...NADADOR} fase={fase} brilla={0.15 + 0.4 * llama} colorBrillo={K.naranja} />
            </group>
            <Salpicadura p={[0, 0, -1.2]} t={t} seed="v1" fuerza={0.9} />
            <Salpicadura p={[0.3, 0, 0.9]} t={t + 0.3} seed="v2" fuerza={0.6} />
            {llama > 0 ? <LlamaGasto p={[0, 0.3, 0.2]} escala={0.9 * llama} b={b} /> : null}
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[corte]} />
      {libro ? (
        <Chip b={b} a={0.12} z={corte} t="FRANCIS HOLWAY · TOMO 1" x={540} y={1130} color={K.lima} />
      ) : (
        <>
          <Chip b={b} a={0.4} z={1} t="SEMANAS MÁS DURAS" x={540} y={1100} color={K.cian} />
        </>
      )}
      <Titular b={b} a={0.02} z={0.16} y={290} tam={110} t="El cuerpo no basta" />
      <Dato b={b} a={0.42} z={1} t={`${km} km/día`} sub="nadando" y={250} tam={100} color={K.cian} />
      <Dato b={b} a={0.74} z={1} t="≈ 8000 kcal/día" sub="de gasto" y={455} tam={84} color={K.naranja} />
    </AbsoluteFill>
  );
};

// 6 · 2500 vs 8000 kcal: alimentos densos en energia ---------------------------------------
const ALTO = 1.8;
const COMIDAS = 6;
const Densos: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const llegan = (i: number) => 0.55 + i * 0.06;
  const comidas = Array.from({ length: COMIDAS }).reduce<number>((n, _, i) => n + entre(b, llegan(i) + 0.03, llegan(i) + 0.06), 0);
  const nivel = mix(2500 / 8000, 1, comidas / COMIDAS) * entre(b, 0.22, 0.32);
  const prom = (2500 / 8000) * ALTO * entre(b, 0.04, 0.16);
  const kcal = Math.round((2500 + (5500 * comidas) / COMIDAS) / 100) * 100;
  const cam = camara(
    [
      { b: 0, p: [0.6, 1.2, 10.0], l: [0, 0.32, 0], fov: 38 },
      { b: 1, p: [-0.5, 1.3, 9.6], l: [0, 0.34, 0], fov: 38 },
    ],
    b,
  );
  const xP = -0.42;
  const xN = 0.42;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <group position={[-1.1, 0, -0.2]} scale={0.75}>
          <CuerpoSoma endo={3.5} meso={4} ecto={2} brilla={0.1} />
        </group>
        <group position={[1.1, 0, -0.2]} scale={0.75}>
          <Nadador {...NADADOR} brilla={0.2 * comidas / COMIDAS} colorBrillo={K.naranja} />
        </group>
        <group position={[xP, 0, 0]}>
          <BarraCambio valor={Math.max(0.01, prom)} color="#9fb8b4" ancho={0.45} />
        </group>
        <group position={[xN, -0.08, 0]}>
          <Barra3D valor={Math.max(0.01, nivel)} color={K.naranja} alto={ALTO} r={0.22} />
        </group>
        <Guia y={(2500 / 8000) * ALTO} x0={-0.9} x1={0.9} z={0.3} color={K.tinta} op={0.6 * entre(b, 0.2, 0.3)} />
        {Array.from({ length: COMIDAS }).map((_, i) => {
          const a = llegan(i);
          const k = entre(b, a, a + 0.05);
          if (b < a || b > a + 0.07) return null;
          const y = mix(3.4, nivel * ALTO, k);
          const p: V3 = [xN, y, 0];
          const g = b * 8 + i;
          return i % 3 === 0 ? (
            <Pizza key={i} p={p} escala={1.1} giro={g} />
          ) : i % 3 === 1 ? (
            <Hamburguesa key={i} p={p} escala={1.3} giro={g} />
          ) : (
            <Pastel key={i} p={p} escala={1.3} giro={g} />
          );
        })}
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [xP, prom + 0.18, 0], t: "2500", a: 0.08, z: 1, color: K.tinta, tam: 56, anton: true },
          { p: [xN, nivel * ALTO + 0.18, 0], t: `${kcal}`, a: 0.25, z: 1, color: K.naranja, tam: 64, anton: true },
          { p: [-1.1, 1.62, -0.2], t: "Hombre promedio", a: 0.06, z: 1, color: "#9fb8b4", tam: 30 },
          { p: [1.1, 1.62, -0.2], t: "Nadador", a: 0.22, z: 1, color: K.cian, tam: 30 },
        ]}
      />
      <Dato b={b} a={0.03} z={0.55} t="kcal por día" sub="hombre promedio vs. nadador" y={270} tam={88} color={K.naranja} />
      <Dato b={b} a={0.55} z={1} t="ALIMENTOS DENSOS" sub="en energía, para cubrir el gasto" y={270} tam={88} color={K.naranja} />
      <Chip b={b} a={0.42} z={1} t="SOLO EN LAS SEMANAS DE MÁS VOLUMEN" x={540} y={1120} color={K.amarillo} />
    </AbsoluteFill>
  );
};

// 7 · La formula: genetica + entrenamiento + nutricion -> podio -----------------------------
const Formula: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = useSeg();
  const une = entre(b, 0.62, 0.76);
  const podio = entre(b, 0.7, 0.8);
  const sube = entre(b, 0.74, 0.84);
  const cam = camara(
    [
      { b: 0, p: [0.3, 1.8, 7.0], l: [0, 1.35, 0], fov: 38 },
      { b: 0.62, p: [-0.3, 1.8, 7.2], l: [0, 1.35, 0], fov: 38 },
      { b: 0.8, p: [0.4, 1.7, 11.5], l: [0, 0.95, 0], fov: 38 },
      { b: 1, p: [0.9, 1.8, 11.2], l: [0, 0.95, 0], fov: 38 },
    ],
    b,
  );
  const meta: V3 = [0, ALTO_PODIO + MN.cadera + MN.torso * 0.6, 0.2];
  const pieza = (x: number, a: number): { p: V3; s: number } => {
    const k = pop(b, a);
    const p0: V3 = [x, 1.75, 0.6];
    return { p: [mix(p0[0], meta[0], une), mix(p0[1], meta[1], une), mix(p0[2], meta[2], une)], s: Math.max(0, k) * (1 - une) };
  };
  const g = pieza(-0.82, 0.03);
  const e = pieza(0, 0.18);
  const n = pieza(0.82, 0.42);
  const brazos = entre(b, 0.84, 0.92);
  const pose: PoseNad = { ...POSE_PARADO, hombroD: [0, 0, mix(0.12, 2.6, brazos)], hombroI: [0, 0, mix(0.12, 2.6, brazos)], codoD: -0.1, codoI: -0.1 };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        {podio > 0 ? (
          <group scale={[1, 1, 1]}>
            <Podio sube={podio} />
          </group>
        ) : null}
        {sube > 0 ? (
          <group position={[0, ALTO_PODIO * podio, 0]} scale={sube}>
            <Nadador {...NADADOR} pose={pose} brilla={0.25 + 0.2 * Math.sin(t * 4)} colorBrillo={K.lima} />
            <group position={[0, MN.hombroY + 0.04, 0.02]}>
              <Medalla brillo={0.8} />
            </group>
          </group>
        ) : null}
        {g.s > 0.01 ? <F2ADN p={g.p} alto={0.95 * g.s} r={0.17 * g.s} n={12} giro={t * 1.5} brillo={0.5} /> : null}
        {e.s > 0.01 ? (
          <group position={e.p} scale={0.75 * e.s}>
            <CalendarioSemanas semanas={5} marca={entre(b, 0.2, 0.45)} />
          </group>
        ) : null}
        {n.s > 0.01 ? (
          <group position={n.p} scale={1.1 * n.s} rotation={[0.6, 0, 0]}>
            <PlatoComida p={[0, 0, 0]} cantidad={1} />
          </group>
        ) : null}
        <Polvo b={b} radio={4} n={30} />
      </Escena3D>
      <Destello b={b} en={[0.75]} color={K.lima} />
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [-0.82, 1.1, 0.6], t: "GENÉTICA", a: 0.05, z: 0.64, color: K.morado, tam: 40, anton: true },
          { p: [0, 1.1, 0.6], t: "AÑOS DE ENTRENO", a: 0.2, z: 0.64, color: K.lima, tam: 40, anton: true },
          { p: [0.82, 1.1, 0.6], t: "NUTRICIÓN", a: 0.44, z: 0.64, color: K.naranja, tam: 40, anton: true },
          { p: [-0.41, 1.75, 0.6], t: "+", a: 0.18, z: 0.62, color: K.tinta, tam: 80, anton: true },
          { p: [0.41, 1.75, 0.6], t: "+", a: 0.42, z: 0.62, color: K.tinta, tam: 80, anton: true },
        ]}
      />
      <Chip b={b} a={0.46} z={0.66} t="AJUSTADA A CADA ETAPA" x={540} y={420} color={K.naranja} />
      <Dato b={b} a={0.78} z={1} t="LA FÓRMULA" sub="genética + entrenamiento + nutrición" y={260} tam={100} color={K.lima} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿Para qué <span style={{ color: K.lima }}>deporte</span> está hecho tu cuerpo?</>}
    escribe="El mío es para…"
    ideas={["NATACIÓN", "FUERZA", "FONDO"]}
  />
);

const T = [
  "¿Michael Phelps nació con el cuerpo perfecto para nadar?",
  "Mide alrededor de un metro noventa y tres, pero con los brazos abiertos llega a unos **dos metros y un centímetro**. Es como tener remos más largos.",
  "Tiene un **torso largo** y piernas proporcionalmente **cortas**: más superficie para empujar el agua y menos resistencia.",
  "Y unos pies enormes que, al patear, funcionan casi como **aletas**.",
  "Esto conecta con los **somatotipos**: la forma de tu cuerpo influye en qué deporte se te da mejor.",
  "Pero el cuerpo no basta. Según Francis Holway, en sus semanas más duras nadaba hasta **veinte kilómetros** al día y gastaba unas **ocho mil calorías**.",
  "Un hombre promedio necesita unas dos mil quinientas. Para cubrirlo, en esas semanas tenía que comer alimentos muy densos en energía.",
  "Genética, años de entrenamiento y una nutrición ajustada a cada etapa: esa es la fórmula.",
  "¿Para qué deporte crees que está hecho tu cuerpo? **Escríbelo en los comentarios**.",
];

const ESCENAS = [Gancho, Envergadura, Proporciones, Aletas, Somatotipo, Volumen, Densos, Formula, Final];

export const PHELPS: ShortDef = {
  id: "Short-Phelps",
  titulo: "¿Michael Phelps nació con el cuerpo perfecto para nadar?",
  planos: ESCENAS.map((Escena, i) => ({ id: `phelps-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
