// Short: ¿Qué fibras necesita un futbolista?
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 1.2.5 y caso fútbol (Rivas 2015).
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, entre, lineal, mix, mix3, PlanoDef, useBeat, V3 } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { Mitocondria } from "../fisio/modelos/musculo";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Atleta, Piso } from "./modelos";
import { Corazon } from "./modelos-cafeina";
import { GLUCOSA_C, MotorAerobico, MotorFosfagenos, MotorGlucolisis, O2Mol, VERDE_PCR } from "./modelos-energia";
import { F1_COL, F1FibraCerca, F2_COL, F2Fibra } from "./modelos-fibras";
import { F3_ROJO_TXT } from "./modelos-fibras3";
import { Balon, Cabeceo, Cajon, Cancha, Cono, enRuta, Estela, LibroFutbol, MedidorFC, SaltoCajon, SentadillaBarra } from "./modelos-futbol";
import { Bateria } from "./modelos-mtor";
import { CuerpoSoma, Soma, somaMedidas } from "./modelos-somatotipos";
import { Rotulos } from "./modelos-sueno";
import { Cronometro, vCelda, VHaz } from "./modelos-velocista";
import { Tarjeta3D } from "./modelos-ventana";
import { camViaje, tramoViaje, Viaje } from "./viaje";

// Código de color de la serie: lentas (tipo I) rojas, IIa rosadas, IIx blancas;
// velocista = naranja, maratonista = cian.
const ROJO = F3_ROJO_TXT;
const BLANCO = F1_COL.IIx;
const C_VEL = K.naranja;
const C_MAR = K.cian;
const VELOZ: Soma = { endo: 1.6, meso: 6, ecto: 1.8 };
const FONDO: Soma = { endo: 1.4, meso: 3.2, ecto: 5 };
const MV = somaMedidas(VELOZ);
const MF = somaMedidas(FONDO);
const MIRA_IZQ = -Math.PI / 2; // Humano mira a +Z; girado así corre hacia -X (vista de perfil)

/** Integral simple (avance o fase con velocidad variable). */
const integra = (v: (x: number) => number, b: number, paso = 0.002) => {
  let s = 0;
  for (let x = 0; x < b; x += paso) s += v(x) * paso;
  return s;
};

/** Pasto con franjas que corren hacia +X (el jugador, de perfil, corre hacia -X). */
const PastoCorre: React.FC<{ avance: number }> = ({ avance }) => (
  <group rotation={[0, Math.PI / 2, 0]}>
    <Cancha lineas={false} desplaza={avance} />
  </group>
);

// 0 · Gancho: futbolista con balón; a los lados, velocista y maratonista con "?" ---------------------
const XS = 1.4;
const ZS = -0.9;
const ES = 0.6;
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const z = -0.8 + b * 1.2;
  const fase = b * 26;
  const cam = camara(
    [
      { b: 0, p: [1.8, 1.9, 9.2], l: [0, 0.75, 0], fov: 38 },
      { b: 1, p: [-1.4, 1.7, 8.8], l: [0, 0.75, 0.3], fov: 38 },
    ],
    b,
  );
  const vVel = entre(b, 0.38, 0.48);
  const vMar = entre(b, 0.6, 0.7);
  const toque = Math.max(0, Math.sin(fase / 2)) * 0.12;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={[11, 30]}>
        <Cancha />
        <group position={[0.05, 0, z]}>
          <Humano fase={fase} marcha={0.9} musculo={0.8} brilla={0.15} colorBrillo={K.lima} />
        </group>
        <Balon p={[0.1, 0.11, z + 0.38 + toque]} giro={[b * 30, 0, 0]} />
        {vVel > 0 ? (
          <group position={[XS, 0, ZS]} scale={ES * vVel}>
            <CuerpoSoma {...VELOZ} fase={b * 34} marcha={1.7} brilla={0.35} colorBrillo={BLANCO} />
            <Piso r={0.45} color={C_VEL} />
          </group>
        ) : null}
        {vMar > 0 ? (
          <group position={[-XS, 0, ZS]} scale={ES * vMar}>
            <CuerpoSoma {...FONDO} fase={b * 18} marcha={1.0} brilla={0.35} colorBrillo={ROJO} />
            <Piso r={0.45} color={C_MAR} />
          </group>
        ) : null}
        <Polvo b={b} radio={7} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [XS, (MV.cabeza + 0.85) * ES, ZS], t: "VELOCISTA", a: 0.4, z: 1.1, color: C_VEL, tam: 40, anton: true },
          { p: [XS, (MV.cabeza + 0.6) * ES, ZS], t: "fibras rápidas", a: 0.42, z: 1.1, color: BLANCO, tam: 28 },
          { p: [XS, (MV.cabeza + 0.25) * ES, ZS], t: "?", a: 0.46, z: 1.1, color: K.tinta, tam: 84, anton: true },
          { p: [-XS, (MF.cabeza + 0.85) * ES, ZS], t: "MARATONISTA", a: 0.62, z: 1.1, color: C_MAR, tam: 40, anton: true },
          { p: [-XS, (MF.cabeza + 0.6) * ES, ZS], t: "fibras lentas", a: 0.64, z: 1.1, color: ROJO, tam: 28 },
          { p: [-XS, (MF.cabeza + 0.25) * ES, ZS], t: "?", a: 0.68, z: 1.1, color: K.tinta, tam: 84, anton: true },
        ]}
      />
      <Titular
        b={b}
        a={0.02}
        z={1.1}
        y={250}
        tam={108}
        t={
          <>
            ¿Qué <span style={{ color: K.lima }}>fibras</span>
            <br />
            necesita? ⚽
          </>
        }
      />
    </AbsoluteFill>
  );
};

// 1 · Las dos: zoom al muslo -> corte con fibras mezcladas + libro de Holway ------------------------
const R1 = 0.72;
const C1: V3 = [0.42, 0.12, 0];
const LEN1 = 0.5;
const IIX1 = 0.35;
const Mixto: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.2;
  const fuera = b < A;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.6, 1.3, 4.6], l: [0, 0.95, 0], fov: 36 },
          { b: A, p: [0.16, 0.74, 1.0], l: [0.11, 0.7, 0], fov: 36 },
        ],
        b,
      )
    : camara(
        [
          { b: A, p: [0.1, 0.5, 6.6], l: [0, 0.35, 0], fov: 40 },
          { b: 1, p: [-0.25, 0.45, 7.2], l: [0, 0.35, 0], fov: 40 },
        ],
        b,
      );
  const sale = entre(b, A + 0.03, 0.55);
  const abre = entre(b, 0.36, 0.55);
  const pL = vCelda(true, [-0.25, -0.25], R1, LEN1, IIX1, "fu1");
  const pR = vCelda(false, [0.25, 0.3], R1, LEN1, IIX1, "fu1");
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? [9, 30] : [7, 22]}>
        {fuera ? (
          <>
            <Cancha />
            <Atleta ej="parado" brilla={0.2 + 0.6 * entre(b, 0.04, A)} colorBrillo={K.lima} />
            <Balon p={[0.35, 0.11, 0.35]} />
          </>
        ) : (
          <>
            <group position={C1} rotation={[-0.12, -0.18, 0]}>
              <VHaz R={R1} lentas={LEN1} iix={IIX1} sale={sale} seed="fu1" />
            </group>
            <group position={[-0.72, 0.98, 0.2]} scale={0.58 * entre(b, 0.3, 0.38)} rotation={[0, 0.2, 0]}>
              <LibroFutbol abre={abre} brillo={entre(b, 0.5, 0.62) * 0.8} />
            </group>
            <Polvo b={b} radio={6} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      {!fuera ? (
        <>
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: [C1[0] + pL[0], C1[1] + pL[1], 0.3], t: "Lentas · tipo I", a: A + 0.1, z: 1.1, o: [-40, 230], color: ROJO },
              { p: [C1[0] + pR[0], C1[1] + pR[1], 0.3], t: "Rápidas · tipo II", a: A + 0.16, z: 1.1, o: [-60, -260], color: BLANCO },
            ]}
          />
          <Rotulos cam={cam} b={b} items={[{ p: [-0.72, 0.15, 0.3], t: "Francis Holway", a: 0.4, z: 1.1, color: K.tinta, tam: 30 }]} />
        </>
      ) : null}
      <Dato b={b} a={0.1} z={0.6} t="LAS DOS" sub="rápidas y lentas" color={K.lima} y={250} tam={120} />
      <Dato b={b} a={0.62} z={1.1} t="DEPORTE MIXTO" sub="Holway · Tomo 1" color={K.naranja} y={250} tam={104} />
    </AbsoluteFill>
  );
};

// 2 · Tres sistemas en la cancha: salto (fosfágenos), sprint ~20 s (glucólisis), caminar (aeróbico) --
const S2 = [0, 0.33, 0.66, 1];
const XJ = -0.75;
const XM = 1.12;
const MOTORES = [
  { y: 1.95, t: "FOSFÁGENOS", c: VERDE_PCR },
  { y: 1.2, t: "GLUCÓLISIS", c: GLUCOSA_C },
  { y: 0.45, t: "AERÓBICO", c: K.naranja },
];
const vel2 = (x: number) => (x < S2[1] ? 0 : x < S2[2] ? 60 : 12);
const fas2 = (x: number) => (x < S2[1] ? 0 : x < S2[2] ? 115 : 50);
const Sistemas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const seg = b < S2[1] ? 0 : b < S2[2] ? 1 : 2;
  const cam = camara(
    [
      { b: 0, p: [0.6, 1.7, 10.2], l: [0.2, 0.62, 0], fov: 38 },
      { b: 1, p: [-0.4, 1.6, 10.0], l: [0.2, 0.62, 0], fov: 38 },
    ],
    b,
  );
  const avance = integra(vel2, b);
  const fase = integra(fas2, b);
  const u = lineal(b, 0.03, 0.3);
  // balón: llega por la izquierda a la cabeza (u = 0.52) y sale rebotado
  const cabeza: V3 = [XJ - 0.08, 2.12, 0];
  const pb: V3 =
    u < 0.52
      ? (() => {
          const s = u / 0.52;
          const q = mix3([-2.6, 1.0, 0.2], cabeza, s);
          return [q[0], q[1] + Math.sin(Math.PI * s) * 0.7, q[2]];
        })()
      : (() => {
          const s = (u - 0.52) / 0.48;
          const q = mix3(cabeza, [-2.9, 1.6, -0.6], s);
          return [q[0], q[1] + Math.sin(Math.PI * s) * 0.6, q[2]];
        })();
  const golpe = Math.max(0, 1 - Math.abs(u - 0.52) / 0.06);
  const reloj = lineal(b, S2[1] + 0.01, S2[2] - 0.02);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={[11, 26]}>
        <PastoCorre avance={avance} />
        <group position={[XJ, 0, 0]} rotation={[0, MIRA_IZQ, 0]}>
          {seg === 0 ? (
            <Cabeceo u={u} musculo={0.8} brilla={0.15 + 0.5 * entre(u, 0.25, 0.4) * (1 - entre(u, 0.7, 0.9))} colorBrillo={VERDE_PCR} />
          ) : (
            <Humano fase={fase} marcha={seg === 1 ? 1.7 : 0.45} musculo={0.8} brilla={seg === 1 ? 0.55 : 0.25} colorBrillo={seg === 1 ? GLUCOSA_C : K.naranja} />
          )}
        </group>
        {seg === 0 && u > 0 && u < 1 ? <Balon p={pb} giro={[u * 20, u * 9, 0]} brillo={golpe} /> : null}
        {seg === 1 ? <Cronometro p={[XJ - 1.0, 1.75, 0.2]} frac={reloj} escala={0.36} color={GLUCOSA_C} /> : null}
        {MOTORES.map((m, i) => {
          const on = i === seg ? 1 : 0;
          const k = entre(b, S2[i] - 0.02, S2[i] + 0.04) * (i === 2 ? 1 : 1 - entre(b, S2[i + 1] - 0.02, S2[i + 1] + 0.04));
          const c = (b * (i === 0 ? 14 : i === 1 ? 10 : 6)) % 1;
          const esc = 0.3 + 0.1 * k;
          return (
            <group key={i} position={[XM, m.y, 0]} scale={esc}>
              {i === 0 ? <MotorFosfagenos c={c} act={0.15 + 0.85 * k * on} /> : null}
              {i === 1 ? <MotorGlucolisis c={c} act={0.15 + 0.85 * k * on} /> : null}
              {i === 2 ? (
                <group scale={0.8}>
                  <MotorAerobico c={c} act={0.15 + 0.85 * k * on} />
                </group>
              ) : null}
            </group>
          );
        })}
        <Polvo b={b} radio={7} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          ...MOTORES.map((m, i) => ({
            p: [XM, m.y - 0.36, 0.3] as V3,
            t: m.t,
            a: 0,
            z: 1.1,
            color: i === seg ? m.c : "#6f8a86",
            tam: i === seg ? 32 : 24,
            anton: true,
          })),
          ...(seg === 1 ? [{ p: [XJ - 1.0, 1.32, 0.3] as V3, t: `${Math.round(reloj * 20)} s`, a: S2[1], z: S2[2], color: "#ffffff", tam: 40, anton: true }] : []),
        ]}
      />
      <Dato b={b} a={0.02} z={S2[1]} t="SALTO" sub="cabecear · fosfágenos" color={VERDE_PCR} y={250} tam={110} />
      <Dato b={b} a={S2[1]} z={S2[2]} t="SPRINT ~20 s" sub="glucólisis" color={GLUCOSA_C} y={250} tam={110} />
      <Dato b={b} a={S2[2]} z={1.1} t="CAMINAR" sub="reubicarte · aeróbico" color={K.naranja} y={250} tam={110} />
    </AbsoluteFill>
  );
};

// 3 · Sprints y saltos: viaje a la fibra rápida (blanca), que se enciende en pocas jugadas ----------
const JUGADAS = [0.5, 0.63, 0.8, 0.92];
const Rapidas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.4;
  const dentro = b >= A;
  const t = Math.pow(lineal(b, 0, A), 1.1) * 0.72;
  const cam = dentro
    ? camara(
        [
          { b: A, p: [0.2, 0.7, 9.6], l: [0, -0.45, 0], fov: 40 },
          { b: 1, p: [-0.5, 0.6, 9.0], l: [0, -0.4, 0], fov: 40 },
        ],
        b,
      )
    : camViaje(t);
  const jugada = Math.max(0, ...JUGADAS.map((k) => 1 - Math.abs(b - k) / 0.035));
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={dentro ? undefined : K.fondo2} niebla={dentro ? [6, 22] : undefined}>
        {!dentro ? (
          <>
            <Viaje t={t} b={b} ej="sprint" fase={b * 40} colorBrillo={BLANCO} />
            {tramoViaje(t) === 0 ? (
              <>
                <Cancha lineas={false} desplaza={-b * 40} />
                <Balon p={[0.1, 0.11, 0.42 + Math.max(0, Math.sin(b * 20)) * 0.1]} giro={[b * 60, 0, 0]} />
              </>
            ) : null}
          </>
        ) : (
          <>
            <group rotation={[0.2, b * 1.1, 0]}>
              <F2Fibra p={[0.42, 0, 0]} color={F2_COL.IIx} r={0.62} alto={2.6} act={0.08 + 0.92 * jugada} gluco={10} seed="fu3r" />
              <F2Fibra p={[-0.95, 0, -0.1]} color={F2_COL.I} r={0.3} alto={2.6} op={0.55} seed="fu3l" />
            </group>
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      <Destello b={b} en={JUGADAS} color={K.amarillo} />
      {!dentro ? <Chip b={b} a={0.02} z={A} t="⚡ SPRINTS Y SALTOS" x={540} y={330} color={BLANCO} /> : null}
      {dentro ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [0.42, 0.9, 0.62], t: "Rápida · tipo II", a: A + 0.03, z: 1.1, o: [30, -120], color: BLANCO },
            { p: [-0.95, -0.7, 0.3], t: "Lenta", a: A + 0.08, z: 1.1, o: [-20, 140], color: ROJO },
          ]}
        />
      ) : null}
      <Dato b={b} a={A + 0.02} z={1.1} t="FIBRAS RÁPIDAS" sub="explosivas" color={BLANCO} y={250} tam={104} />
      <Chip b={b} a={0.6} z={1.1} t="POCAS JUGADAS, DECIDEN PARTIDOS" x={540} y={1110} color={K.amarillo} />
    </AbsoluteFill>
  );
};

// 4 · 90 minutos al 80-90 % de la FC máx -> fibras lentas con mitocondrias y capilares ----------------
const FIB4: V3 = [-0.3, -0.25, 0];
const MITO4: V3 = [-0.1, 0.3, 0.75];
const XJ4 = -0.55;
const MED4: V3 = [1.05, 1.6, 0.2];
const Lentas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.63;
  const fuera = b < A;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.5, 1.6, 9.6], l: [0.25, 0.68, 0], fov: 38 },
          { b: 0.55, p: [0.1, 1.5, 9.2], l: [0.25, 0.68, 0], fov: 38 },
          { b: A, p: [XJ4 + 0.2, 0.8, 1.9], l: [XJ4, 0.7, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: A, p: [-0.4, 0.3, 6.4], l: [-0.3, -0.5, 0], fov: 40 },
          { b: 1, p: [0.1, 0.4, 7.0], l: [-0.2, -0.5, 0], fov: 40 },
        ],
        b,
      );
  const min = Math.round(lineal(b, 0.02, 0.22) * 90);
  const sube = entre(b, 0.22, 0.34);
  const v = mix(0.55, 0.85 + 0.035 * Math.sin(b * 38), sube);
  const pulso = Math.pow(Math.max(0, Math.sin(b * 95)), 8);
  const vMito = entre(b, 0.8, 0.9);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fuera ? K.fondo2 : undefined} niebla={fuera ? [11, 26] : [6, 22]}>
        {fuera ? (
          <>
            <PastoCorre avance={b * 30} />
            <group position={[XJ4, 0, 0]} rotation={[0, MIRA_IZQ, 0]}>
              <Humano fase={b * 75} marcha={0.75} musculo={0.8} brilla={0.2 + 0.5 * entre(b, 0.45, A)} colorBrillo={ROJO} />
            </group>
            <group position={MED4} scale={0.62 * entre(b, 0.2, 0.26)}>
              <MedidorFC v={v} on={sube} />
            </group>
            <Corazon p={[MED4[0], 0.72, 0.2]} escala={0.2 * entre(b, 0.2, 0.26)} pulso={pulso} brillo={0.4} />
            <Cronometro p={[-1.55, 2.0, 0.2]} frac={min / 90} escala={0.34 * (1 - entre(b, 0.5, 0.56))} color={K.cian} />
          </>
        ) : (
          <>
            <group position={FIB4}>
              <F1FibraCerca b={b} color={F1_COL.I} radio={0.85} largo={4.4} mito={26} mio={12} cap={5} verMito={vMito} verCap={entre(b, 0.86, 0.96)} verMio={entre(b, A + 0.02, 0.75)} />
            </group>
            {vMito > 0 ? <Mitocondria pos={MITO4} rot={[0.3, 0, 0.3]} escala={1.3 * vMito} /> : null}
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      {fuera ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [-1.55, 1.58, 0.3], t: `${min} min`, a: 0.02, z: 0.5, color: K.cian, tam: 42, anton: true },
            { p: [MED4[0], MED4[1] + 0.68, 0.3], t: "80–90 %", a: 0.3, z: A, color: K.lima, tam: 46, anton: true },
            { p: [MED4[0], MED4[1] - 0.2, 0.3], t: "FC máx", a: 0.26, z: A, color: K.tinta, tam: 26 },
          ]}
        />
      ) : (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: MITO4, t: "Mitocondrias", a: 0.82, z: 1.1, o: [60, -110], color: K.naranja },
            { p: [FIB4[0] + 0.9, FIB4[1] - 1.1, 0.3], t: "Capilares", a: 0.88, z: 1.1, o: [-60, 130], color: "#ff8a8a" },
          ]}
        />
      )}
      <Dato b={b} a={0.02} z={0.24} t="90 MINUTOS" sub="de partido" color={K.cian} y={250} tam={110} />
      <Dato b={b} a={0.25} z={A} t="80–90 %" sub="de la frecuencia cardiaca máxima" color={K.rojo} y={250} tam={120} />
      <Dato b={b} a={A + 0.02} z={1.1} t="FIBRAS LENTAS" sub="tipo I · mitocondrias" color={ROJO} y={250} tam={104} />
    </AbsoluteFill>
  );
};

// 5 · Sprint -> recuperación (batería que baja y se recarga con el aeróbico); VO2máx y distancia -----
const C5 = [0.03, 0.18, 0.33];
const D5 = 0.15;
const ciclo5 = (x: number) => {
  for (const c of C5) if (x >= c && x < c + D5) return { en: true, p: (x - c) / D5 };
  return { en: false, p: 1 };
};
const sprint5 = (x: number) => {
  const c = ciclo5(x);
  return c.en && c.p < 0.42;
};
const nivel5 = (x: number) => {
  const c = ciclo5(x);
  if (!c.en) return x < C5[0] ? 1 : 0.95;
  return c.p < 0.42 ? mix(0.95, 0.3, c.p / 0.42) : mix(0.3, 0.95, entre(c.p, 0.48, 1));
};
const XJ5 = -0.7;
const XB5 = 1.1;
const Recupera: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.5;
  const fuera = b < A;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.6, 1.7, 10.2], l: [0.2, 0.62, 0], fov: 38 },
          { b: A, p: [-0.3, 1.6, 9.8], l: [0.2, 0.62, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: A, p: [1.5, 7.5, 9.8], l: [0, 0.4, -1.6], fov: 40 },
          { b: 1, p: [-1.2, 7.8, 10.2], l: [0, 0.4, -1.8], fov: 40 },
        ],
        b,
      );
  const corre = sprint5(b);
  const avance = integra((x) => (x >= A ? 0 : sprint5(x) ? 60 : 10), b);
  const fase = integra((x) => (sprint5(x) ? 115 : 45), b);
  const nivel = nivel5(b);
  const recarga = fuera && !corre && b > C5[0] + 0.05 ? 1 : 0.15;
  const u = lineal(b, A + 0.02, 0.97);
  const pj = enRuta(u);
  const pj2 = enRuta(u + 0.01);
  const rumbo = Math.atan2(pj2[0] - pj[0], pj2[2] - pj[2]);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? [11, 26] : [12, 32]}>
        {fuera ? (
          <>
            <PastoCorre avance={avance} />
            <group position={[XJ5, 0, 0]} rotation={[0, MIRA_IZQ, 0]}>
              <Humano fase={fase} marcha={corre ? 1.7 : 0.45} musculo={0.8} brilla={corre ? 0.55 : 0.25} colorBrillo={corre ? BLANCO : ROJO} />
            </group>
            <Bateria p={[XB5, 1.65, 0]} nivel={nivel} escala={0.8} />
            <group position={[XB5, 0.5, 0]} scale={0.3}>
              <MotorAerobico c={(b * 6) % 1} act={recarga} />
            </group>
            {recarga > 0.5
              ? Array.from({ length: 5 }).map((_, i) => {
                  const s = (b * 5 + i / 5) % 1;
                  return <O2Mol key={i} p={mix3([XB5 + 0.9, 0.9 + i * 0.1, 0.2], [XB5 + 0.1, 0.55, 0.2], s)} escala={0.9} op={1 - s * 0.6} />;
                })
              : null}
          </>
        ) : (
          <>
            <Cancha />
            <Estela u={u} />
            <group position={pj} rotation={[0, rumbo, 0]}>
              <Humano fase={b * 120} marcha={1.0} musculo={0.85} brilla={0.35} colorBrillo={K.cian} />
            </group>
          </>
        )}
        <Polvo b={b} radio={8} />
      </Escena3D>
      <Destello b={b} en={[A]} />
      {fuera ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [XJ5, 2.25, 0.2], t: corre ? "SPRINT" : "RECUPERA", a: C5[0], z: A, color: corre ? C_VEL : K.cian, tam: 40, anton: true },
            { p: [XB5, 0.08, 0.3], t: "AERÓBICO", a: 0.05, z: A, color: recarga > 0.5 ? K.naranja : "#6f8a86", tam: 28, anton: true },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.02} z={A} t="SISTEMA AERÓBICO" sub="recarga entre esfuerzos" color={K.naranja} y={250} tam={96} />
      <Chip b={b} a={0.12} z={A} t="RECUPERACIÓN ENTRE SPRINTS" x={540} y={1110} color={K.cian} />
      <Dato b={b} a={A + 0.04} z={1.1} t="+ VO₂MÁX" sub="se relaciona con más distancia recorrida" color={K.cian} y={250} tam={116} />
    </AbsoluteFill>
  );
};

// 6 · Entrenar las rápidas: sprints cortos, saltos al cajón y sentadilla pesada ---------------------
const CARTAS = [
  { x: -1.08, t: "SPRINTS", s: "cortos", a: 0.4 },
  { x: 0, t: "SALTOS", s: "al cajón", a: 0.57 },
  { x: 1.08, t: "SENTADILLA", s: "pesada", a: 0.68 },
];
const YC6 = 0.88;
const AC6 = 1.05;
const EM6 = 0.34;
const Entrena1: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.3, 0.8, 8.6], l: [0, 0.55, 0], fov: 38 },
      { b: 1, p: [-0.3, 0.7, 8.2], l: [0, 0.55, 0], fov: 38 },
    ],
    b,
  );
  const twitch = Math.pow(Math.max(0, Math.sin(b * 40)), 4);
  const act = entre(b, 0.38, 0.45) * (0.25 + 0.75 * twitch);
  const piso = YC6 - AC6 / 2 + 0.07;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[7, 22]}>
        {CARTAS.map((c, i) => {
          const e = entre(b, c.a - 0.02, c.a + 0.06);
          if (e <= 0) return null;
          const foco = i === 2 ? entre(b, c.a, c.a + 0.04) : entre(b, c.a, c.a + 0.04) * (1 - entre(b, CARTAS[i + 1].a, CARTAS[i + 1].a + 0.04));
          return (
            <group key={i} position={[c.x, YC6, 0]} scale={e}>
              <Tarjeta3D ancho={0.98} alto={AC6} color={BLANCO} brillo={0.3 + 0.7 * foco} />
              <group position={[0, piso - YC6, 0.12]} scale={EM6}>
                {i === 0 ? (
                  <group position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <Humano fase={b * 60} marcha={1.7} musculo={0.85} brilla={0.2 + 0.5 * foco} colorBrillo={BLANCO} />
                  </group>
                ) : null}
                {i === 1 ? (
                  <group rotation={[0, Math.PI / 2, 0]}>
                    <group position={[0, 0, -0.55]}>
                      <SaltoCajon u={(lineal(b, c.a, 1) * 2.2) % 1} dz={0.8} musculo={0.85} brilla={0.2 + 0.5 * foco} colorBrillo={BLANCO} />
                    </group>
                    <Cajon p={[0, 0, 0.3]} alto={0.6} ancho={0.7} fondo={0.55} color={K.naranja} />
                  </group>
                ) : null}
                {i === 2 ? (
                  <group rotation={[0, 0.7, 0]}>
                    <SentadillaBarra k={0.5 - 0.5 * Math.cos(lineal(b, c.a, 1) * 18)} musculo={0.85} brilla={0.2 + 0.5 * foco} colorBrillo={BLANCO} />
                  </group>
                ) : null}
              </group>
            </group>
          );
        })}
        <group position={[0, 1.92, 0]} rotation={[0, 0, Math.PI / 2]}>
          <F2Fibra p={[0, 0, 0]} color={F2_COL.IIx} r={0.2} alto={2.9} act={act} gluco={8} seed="fu6" />
        </group>
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={CARTAS.flatMap((c) => [
          { p: [c.x, YC6 - AC6 / 2 - 0.14, 0.2] as V3, t: c.t, a: c.a, z: 1.1, color: BLANCO, tam: 34, anton: true },
          { p: [c.x, YC6 - AC6 / 2 - 0.3, 0.2] as V3, t: c.s, a: c.a, z: 1.1, color: K.tinta, tam: 26 },
        ])}
      />
      <Etiquetas cam={cam} b={b} items={[{ p: [0.9, 1.92, 0.2], t: "Fibra rápida", a: 0.36, z: 1.1, o: [-20, -70], color: BLANCO }]} />
      <Dato b={b} a={0.02} z={0.36} t="¿CÓMO ENTRENARLAS?" color={K.lima} y={250} tam={90} />
      <Dato b={b} a={0.37} z={1.1} t="RÁPIDAS" sub="potencia y fuerza" color={BLANCO} y={250} tam={104} />
    </AbsoluteFill>
  );
};

// 7 · Entrenar las lentas: intervalos/fartlek entre conos y juego en espacio reducido ---------------
const CONOS7: V3[] = Array.from({ length: 6 }).map((_, i) => [-2.5 + i * 1.0, 0, -2.2 + (i % 2 ? 0.35 : -0.35)]);
const SQ = 1.7; // medio lado del cuadro
const ZQ = 1.6;
const JUG7: { p: V3; eq: 0 | 1 }[] = [
  { p: [-1.1, 0, ZQ - 0.9], eq: 0 },
  { p: [1.0, 0, ZQ - 1.0], eq: 0 },
  { p: [0.1, 0, ZQ + 1.1], eq: 0 },
  { p: [-0.4, 0, ZQ - 0.1], eq: 1 },
  { p: [0.6, 0, ZQ + 0.2], eq: 1 },
  { p: [-1.2, 0, ZQ + 1.0], eq: 1 },
];
const PASES = [0, 1, 2, 0, 1, 2, 1];
const vel7 = (x: number) => (x < 0.1 ? 0 : x < 0.2 ? 30 : x < 0.3 ? 9 : x < 0.37 ? 30 : 9);
const Entrena2: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.44;
  const zc = mix(-2.2, ZQ, entre(b, A - 0.04, A + 0.06));
  const cam = camara(
    [
      { b: 0, p: [0.5, 4.6, zc + 9.0], l: [0, 1.2, zc], fov: 40 },
      { b: 1, p: [-0.5, 4.6, zc + 8.8], l: [0, 1.2, zc], fov: 40 },
    ],
    b,
  );
  // intervalos / fartlek: ida y vuelta entre los conos con velocidad variable
  const s = integra(vel7, Math.min(b, A)) / 9.4;
  const tri = (s % 2 < 1 ? s % 2 : 2 - (s % 2)) * 5.2 - 2.6;
  const haciaDer = s % 2 < 1;
  const rapido = vel7(Math.min(b, A - 0.001)) > 20;
  const zj = -2.2 + Math.sin(((tri + 2.5) / 1.0) * Math.PI) * 0.35;
  const fase = integra((x) => (vel7(x) > 20 ? 110 : 55), b);
  // pases del juego reducido
  const kp = lineal(b, A + 0.04, 0.98) * PASES.length;
  const ip = Math.min(PASES.length - 1, Math.floor(kp));
  const fp = Math.min(1, (kp - ip) / 0.55);
  const de = JUG7[PASES[ip]].p;
  const a = JUG7[PASES[(ip + 1) % PASES.length]].p;
  const pb = mix3(de, a, fp);
  const mito = Math.round(3 + 15 * entre(b, 0.15, 0.95));
  const pf: V3 = [cam.l[0], cam.l[1] + 2.55, cam.l[2] + 0.6];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={[9, 26]}>
        <Cancha />
        {CONOS7.map((p, i) => (
          <Cono key={i} p={p} escala={1.3} />
        ))}
        <group position={[tri, 0, zj]} rotation={[0, haciaDer ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <Humano fase={fase} marcha={b < 0.1 ? 0.2 : rapido ? 1.6 : 0.6} musculo={0.85} brilla={rapido ? 0.45 : 0.25} colorBrillo={rapido ? C_VEL : ROJO} />
        </group>
        {/* cuadro de juego reducido */}
        {[
          [-SQ, ZQ - SQ],
          [SQ, ZQ - SQ],
          [-SQ, ZQ + SQ],
          [SQ, ZQ + SQ],
        ].map(([x, z], i) => (
          <Cono key={i} p={[x, 0, z]} escala={1.3} color={K.amarillo} />
        ))}
        {[
          [0, ZQ - SQ, 2 * SQ, 0.05],
          [0, ZQ + SQ, 2 * SQ, 0.05],
          [-SQ, ZQ, 0.05, 2 * SQ],
          [SQ, ZQ, 0.05, 2 * SQ],
        ].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 0.006, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w, d]} />
            <meshBasicMaterial color={K.amarillo} transparent opacity={0.7} />
          </mesh>
        ))}
        {JUG7.map((j, i) => {
          const osc = Math.sin(b * 9 + i * 1.7) * 0.18;
          const mira = Math.atan2(pb[0] - j.p[0], pb[2] - j.p[2]);
          return (
            <group key={i} position={[j.p[0] + osc, 0, j.p[2] + Math.cos(b * 7 + i) * 0.12]} rotation={[0, mira, 0]}>
              <Humano fase={b * 50 + i} marcha={0.35} musculo={0.85} brilla={0.4} colorBrillo={j.eq ? K.naranja : K.cian} />
            </group>
          );
        })}
        {b > A ? <Balon p={[pb[0], 0.11 + Math.sin(Math.PI * fp) * 0.15, pb[2]]} giro={[b * 50, 0, b * 20]} /> : null}
        {/* fibra lenta que gana mitocondrias */}
        <group position={pf} rotation={[0, 0, Math.PI / 2]}>
          <F2Fibra p={[0, 0, 0]} color={F2_COL.I} r={0.32} alto={3.0} op={0.6} mito={mito} capilares={entre(b, 0.5, 0.9)} seed="fu7" />
        </group>
        <Polvo b={b} radio={8} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [tri, 2.15, zj], t: rapido ? "RÁPIDO" : "SUAVE", a: 0.1, z: A - 0.02, color: rapido ? C_VEL : K.cian, tam: 34, anton: true },
          { p: [pf[0], pf[1] - 0.55, pf[2]], t: `+ mitocondrias`, a: 0.2, z: 1.1, color: K.naranja, tam: 30 },
        ]}
      />
      <Etiquetas cam={cam} b={b} items={[{ p: [pf[0] - 1.2, pf[1] + 0.2, pf[2] + 0.3], t: "Fibra lenta", a: 0.06, z: 1.1, o: [-20, -60], color: ROJO }]} />
      <Dato b={b} a={0.02} z={0.25} t="LENTAS" sub="y la recuperación" color={ROJO} y={250} tam={110} />
      <Dato b={b} a={0.26} z={A} t="INTERVALOS · FARTLEK" color={K.cian} y={250} tam={84} />
      <Dato b={b} a={A} z={1.1} t="ESPACIO REDUCIDO" sub="juegos en cuadro pequeño" color={K.lima} y={250} tam={96} />
      <Chip b={b} a={0.66} z={1.1} t="RESISTENCIA" x={200} y={1120} color={K.cian} />
      <Chip b={b} a={0.75} z={1.1} t="TÉCNICA" x={540} y={1120} color={K.lima} />
      <Chip b={b} a={0.84} z={1.1} t="DECISIONES" x={870} y={1120} color={K.amarillo} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿En qué <span style={{ color: K.lima }}>posición</span> juegas?</>}
    escribe="Juego de…"
    ideas={["DEFENSA", "MEDIO", "DELANTERO"]}
  />
);

const T = [
  "¿Qué fibras necesita un futbolista? ¿Las rápidas del velocista, o las lentas del maratonista?",
  "La respuesta: las **dos**. Como explica Francis Holway, el fútbol es un deporte **mixto**.",
  "Un salto para cabecear usa los **fosfágenos**; un sprint de veinte segundos, la **glucólisis**; y caminar para reubicarte, el sistema **aeróbico**.",
  "En los sprints y los saltos trabajan las fibras **rápidas**: son pocas jugadas, pero deciden los partidos.",
  "Pero durante noventa minutos, el corazón va al **ochenta a noventa por ciento** de su máximo: ahí mandan las fibras **lentas** y sus mitocondrias.",
  "Además, el sistema aeróbico te ayuda a **recuperarte** entre un sprint y otro. Por eso un mejor consumo de oxígeno se relaciona con correr más en el partido.",
  "¿Cómo entrenarlas? Para las rápidas: **sprints cortos**, saltos y fuerza con cargas pesadas.",
  "Para las lentas y la recuperación: **intervalos**, fartlek y **juegos en espacio reducido**, que mezclan resistencia, técnica y decisiones.",
  "¿En qué posición juegas tú? **Escríbelo en los comentarios**.",
];

const ESCENAS = [Gancho, Mixto, Sistemas, Rapidas, Lentas, Recupera, Entrena1, Entrena2, Final];

export const FUTBOL: ShortDef = {
  id: "Short-Futbol",
  titulo: "¿Qué fibras necesita un futbolista?",
  planos: ESCENAS.map((Escena, i) => ({ id: `futbol-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
