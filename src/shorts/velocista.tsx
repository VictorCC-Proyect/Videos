// Short: Velocista vs maratonista: ¿por qué sus cuerpos son tan diferentes?
// Fuentes: Serie de fibras del canal; Yang et al. 2003 (ACTN3).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, camara, entre, lineal, mix3, PlanoDef, useBeat, V3, visible } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Mitocondria } from "../fisio/modelos/musculo";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { ANTON, Chip, Dato, Destello, INTER, K, pop, ShortDef, Titular } from "./marco";
import { Piso } from "./modelos";
import { Camino, Reloj } from "./modelos-fatiga";
import { F1_COL, F1FibraCerca, F1FilaMiosina, F1Pastel, F2_COL, F2Fibra, F2Flecha, F2Pesa } from "./modelos-fibras";
import { F3_ROJO_TXT } from "./modelos-fibras3";
import { Bateria, Check, Ciclista } from "./modelos-mtor";
import { Pista } from "./modelos-respuesta";
import { CuerpoSoma, Soma, somaMedidas } from "./modelos-somatotipos";
import { Barra3D, Rotulos } from "./modelos-sueno";
import { Actinina, ADNGen, Cronometro, vCelda, VHaz } from "./modelos-velocista";
import { camViaje, Viaje } from "./viaje";

// Código de color de la serie: maratonista = cian / lentas rojas; velocista = naranja / rápidas claras.
const ROJO = F3_ROJO_TXT;
const BLANCO = F1_COL.IIx;
const C_MAR = K.cian;
const C_VEL = K.naranja;
const VELOZ: Soma = { endo: 1.6, meso: 6, ecto: 1.8 };
const FONDO: Soma = { endo: 1.4, meso: 3.2, ecto: 5 };
const MV = somaMedidas(VELOZ);
const MF = somaMedidas(FONDO);
const X_MAR = -0.38;
const X_VEL = 0.38;
// fracciones de lentas (tipo I) y de IIx entre las rápidas
const LEN_MAR = 0.8;
const LEN_VEL = 0.25;

/** Integral simple (para fases que se frenan). */
const integra = (v: (x: number) => number, b: number, paso = 0.004) => {
  let s = 0;
  for (let x = 0; x < b; x += paso) s += v(x) * paso;
  return s;
};

/** Cámara que entra al muslo de un CuerpoSoma (pies en y=0, mirando a +Z). */
const camMuslo = (b: number, a: number, z: number, x: number, y: number): Cam =>
  camara(
    [
      { b: a, p: [x + 1.3, y + 0.6, 4.6], l: [x, y + 0.15, 0], fov: 36 },
      { b: z, p: [x + 0.22, y + 0.05, 0.62], l: [x + 0.08, y, 0], fov: 36 },
    ],
    b,
  );

// 0 · Gancho: los dos atletas en la pista ------------------------------------------------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const zV = -0.4 + 1.5 * b;
  const zM = -0.4 + 0.55 * b;
  const cam = camara(
    [
      { b: 0, p: [1.9, 1.2, 6.0], l: [0, 0.62, 0.2], fov: 36 },
      { b: 1, p: [-1.0, 1.1, 5.6], l: [0, 0.65, 0.6], fov: 36 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group scale={[-1, 1, 1]} position={[0, 0, 7]}>
          <Pista largo={18} carril={0.76} salidas={[-7.4, -7.4]} meta={-16} />
        </group>
        <group position={[X_MAR, 0, zM]}>
          <CuerpoSoma {...FONDO} fase={b * 16} marcha={1.0} brilla={0.25} colorBrillo={ROJO} />
        </group>
        <group position={[X_VEL, 0, zV]}>
          <CuerpoSoma {...VELOZ} fase={b * 30} marcha={1.7} brilla={0.35} colorBrillo={C_VEL} />
        </group>
      </Escena3D>
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: [X_VEL + 0.1, MV.cabeza, zV], t: "Velocista", a: 0.3, z: 1.1, o: [70, -40], color: C_VEL },
          { p: [X_MAR - 0.1, MF.cabeza, zM], t: "Maratonista", a: 0.5, z: 1.1, o: [-70, -40], color: C_MAR },
        ]}
      />
      <Titular
        b={b}
        a={0.02}
        z={1.1}
        y={250}
        tam={112}
        t={
          <>
            ¿Eres <span style={{ color: C_VEL }}>velocista ⚡</span>
            <br />o <span style={{ color: C_MAR }}>maratonista 🏃</span>?
          </>
        }
      />
    </AbsoluteFill>
  );
};

// 1 · Zoom a los muslos -> cortes: velocista con muchas rápidas, maratonista con muchas lentas ---------
const R1 = 0.92;
const XC = 1.02;
const CEL_MAR = vCelda(true, [0.2, 0.35], R1, LEN_MAR, 0.05, "vm");
const CEL_VEL = vCelda(false, [-0.25, -0.3], R1, LEN_VEL, 0.35, "vv");
const Fibras: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.4;
  const fuera = b < A;
  const yM = MV.cadera - MV.muslo * 0.45;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.4, 1.15, 4.6], l: [0, 0.85, 0], fov: 36 },
          { b: A, p: [0.05, yM + 0.08, 2.3], l: [0, yM, 0], fov: 36 },
        ],
        b,
      )
    : camara(
        [
          { b: A, p: [0.0, 1.4, 12.0], l: [0, -0.6, 0], fov: 40 },
          { b: 1, p: [0.5, 1.2, 10.6], l: [0, -0.55, 0], fov: 40 },
        ],
        b,
      );
  const sale = entre(b, A + 0.04, 0.8);
  const rot: [number, number, number] = [-0.3, 0, 0];
  const enCorte = (x: number, q: V3): V3 => {
    const e = new Array(3) as V3;
    // rotación en X de la cara del corte
    const c = Math.cos(rot[0]);
    const s = Math.sin(rot[0]);
    e[0] = x + q[0];
    e[1] = q[1] * c - q[2] * s;
    e[2] = q[1] * s + q[2] * c;
    return e;
  };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? undefined : [7, 24]}>
        {fuera ? (
          <>
            <group position={[X_MAR, 0, 0]}>
              <CuerpoSoma {...FONDO} fase={b * 12} marcha={0.6} brilla={0.2 + 0.5 * entre(b, 0.15, A)} colorBrillo={ROJO} />
              <Piso r={0.42} color={C_MAR} />
            </group>
            <group position={[X_VEL, 0, 0]}>
              <CuerpoSoma {...VELOZ} fase={b * 18} marcha={0.9} brilla={0.2 + 0.5 * entre(b, 0.15, A)} colorBrillo={BLANCO} />
              <Piso r={0.42} color={C_VEL} />
            </group>
          </>
        ) : (
          <>
            <group position={[-XC, 0, 0]} rotation={[rot[0], 0.22 - b * 0.12, 0]}>
              <VHaz R={R1} lentas={LEN_MAR} iix={0.05} sale={sale} seed="vm" />
            </group>
            <group position={[XC, 0, 0]} rotation={[rot[0], -0.22 + b * 0.12, 0]}>
              <VHaz R={R1} lentas={LEN_VEL} iix={0.35} sale={sale} seed="vv" />
            </group>
            <Polvo b={b} radio={6} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      {fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [X_MAR, yM, 0.1], t: "Muslo", a: 0.12, z: A, o: [-80, -110], color: C_MAR },
            { p: [X_VEL, yM, 0.1], t: "Muslo", a: 0.16, z: A, o: [80, -110], color: C_VEL },
          ]}
        />
      ) : (
        <>
          <Rotulos
            cam={cam}
            b={b}
            items={[
              { p: [-XC, R1 + 0.32, 0], t: "MARATONISTA", a: A + 0.03, z: 1.1, color: C_MAR, tam: 52, anton: true },
              { p: [XC, R1 + 0.32, 0], t: "VELOCISTA", a: A + 0.06, z: 1.1, color: C_VEL, tam: 52, anton: true },
            ]}
          />
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: enCorte(-XC, CEL_MAR), t: "Lentas · tipo I", a: 0.62, z: 1.1, o: [-30, 190], color: ROJO },
              { p: enCorte(XC, CEL_VEL), t: "Rápidas · tipo II", a: 0.7, z: 1.1, o: [-40, 230], color: BLANCO },
            ]}
          />
        </>
      )}
      <Dato b={b} a={A + 0.02} z={1.1} t="SUS FIBRAS" sub="corte del muslo" color={K.lima} y={250} tam={110} />
    </AbsoluteFill>
  );
};

// 2 · Velocista: viaje a la fibra rápida -> gruesa -> miosina veloz, potencia alta que se agota ---------
const Rapidas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.3;
  const B = 0.52;
  const n = b < A ? 0 : b < B ? 1 : 2;
  const t = Math.pow(lineal(b, 0, A), 1.2) * 0.72;
  const cam =
    n === 0
      ? camViaje(t)
      : n === 1
        ? camara(
            [
              { b: A, p: [0.2, 0.6, 7.4], l: [0, -0.45, 0], fov: 40 },
              { b: B, p: [-0.4, 0.5, 6.8], l: [0, -0.4, 0], fov: 40 },
            ],
            b,
          )
        : camara(
            [
              { b: B, p: [0.3, 0.6, 8.6], l: [0, -0.55, 0], fov: 40 },
              { b: 1, p: [-0.3, 0.5, 8.3], l: [0, -0.55, 0], fov: 40 },
            ],
            b,
          );
  const sube = entre(b, B + 0.02, 0.62);
  const cae = entre(b, 0.76, 0.97);
  const potencia = sube * (1 - 0.92 * cae);
  const reloj = lineal(b, 0.72, 0.97);
  const fase = integra((x) => (x < B ? 0 : 26 * (1 - 0.85 * entre(x, 0.76, 0.97))), b);
  const twitch = Math.pow(Math.max(0, Math.sin(b * 70)), 6);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={n === 0 ? K.fondo2 : undefined} niebla={n === 0 ? undefined : [6, 22]}>
        {n === 0 ? <Viaje t={t} b={b} ej="sprint" fase={b * 40} colorBrillo={C_VEL} /> : null}
        {n === 1 ? (
          <>
            <group rotation={[0.22, b * 1.2, 0]}>
              <F2Fibra p={[0.42, 0, 0]} color={F2_COL.IIx} r={0.62} alto={2.6} act={0.15 + 0.5 * twitch} gluco={10} seed="v2r" />
              <F2Fibra p={[-0.95, 0, 0]} color={F2_COL.I} r={0.3} alto={2.6} op={0.55} seed="v2l" />
            </group>
            <Polvo b={b} radio={5} />
          </>
        ) : null}
        {n === 2 ? (
          <>
            <F1FilaMiosina p={[0, 1.05, 0]} fase={fase} color={K.amarillo} paso={0.07} />
            <group position={[-0.78, -1.75, 0]}>
              <Barra3D valor={Math.max(0.02, potencia)} color={potencia > 0.4 ? C_VEL : K.rojo} alto={1.4} r={0.22} />
            </group>
            <Cronometro p={[0.78, -0.85, 0.1]} frac={reloj} escala={0.82} color={C_VEL} />
            <Polvo b={b} radio={5} />
          </>
        ) : null}
      </Escena3D>
      <Destello b={b} en={[A, B]} />
      {n === 0 ? <Chip b={b} a={0.02} z={A} t="⚡ VELOCISTA" x={540} y={330} color={C_VEL} /> : null}
      {n === 1 ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [0.42, 0.9, 0.62], t: "Rápida · tipo II", a: A + 0.03, z: B, o: [30, -120], color: BLANCO },
            { p: [-0.95, -0.7, 0.3], t: "Lenta", a: A + 0.08, z: B, o: [-20, 140], color: ROJO },
          ]}
        />
      ) : null}
      {n === 2 ? (
        <>
          <Etiquetas cam={cam} b={b} items={[{ p: [-0.4, 1.35, 0.05], t: "Miosina rápida", a: B + 0.02, z: 1.1, o: [-10, -120], color: K.amarillo }]} />
          <Rotulos
            cam={cam}
            b={b}
            items={[
              { p: [-0.78, -2.0, 0.3], t: "POTENCIA", a: B + 0.03, z: 1.1, color: C_VEL, tam: 40, anton: true },
              { p: [0.78, -1.75, 0.3], t: `${(reloj * 10).toFixed(1)} s`, a: 0.7, z: 1.1, color: "#ffffff", tam: 54, anton: true },
            ]}
          />
        </>
      ) : null}
      <Dato b={b} a={A + 0.02} z={B} t="FIBRAS RÁPIDAS" sub="tipo II · gruesas" color={BLANCO} y={250} tam={100} />
      <Dato b={b} a={B + 0.02} z={0.76} t="EXPLOSIVAS" sub="mucha potencia" color={C_VEL} y={250} tam={110} />
      <Dato b={b} a={0.77} z={1.1} t="EN SEGUNDOS" sub="la potencia se agota" color={K.rojo} y={250} tam={110} />
    </AbsoluteFill>
  );
};

// 3 · Maratonista: fibra lenta con mitocondrias y capilares; batería que casi no baja ---------------
const FIB3: V3 = [-0.55, -0.2, 0];
const MITO3: V3 = [-0.35, 0.35, 0.75];
const BAT3: V3 = [1.05, 0.55, 0.3];
const REL3: V3 = [1.05, -1.0, 0.3];
const Lentas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.2;
  const fuera = b < A;
  const yM = MF.cadera - MF.muslo * 0.45;
  const cam = fuera
    ? camMuslo(b, 0, A, X_MAR * 0, yM)
    : camara(
        [
          { b: A, p: [-0.6, 0.3, 6.6], l: [-0.55, -0.55, 0], fov: 40 },
          { b: 0.74, p: [-0.2, 0.4, 7.0], l: [-0.45, -0.55, 0], fov: 40 },
          { b: 0.84, p: [0.5, 0.5, 9.0], l: [0.2, -0.6, 0], fov: 40 },
          { b: 1, p: [0.2, 0.5, 8.8], l: [0.2, -0.6, 0], fov: 40 },
        ],
        b,
      );
  const vMito = entre(b, 0.46, 0.58);
  const vCap = entre(b, 0.62, 0.74);
  const vBat = entre(b, 0.78, 0.86);
  const horas = lineal(b, 0.82, 1) * 3;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fuera ? K.fondo2 : undefined} niebla={fuera ? undefined : [6, 22]}>
        {fuera ? (
          <>
            <CuerpoSoma {...FONDO} fase={b * 14} marcha={1.0} brilla={0.2 + 0.6 * entre(b, 0.05, A)} colorBrillo={ROJO} />
            <Camino avance={-b * 14} ancho={1.0} />
          </>
        ) : (
          <>
            <group position={FIB3}>
              <F1FibraCerca b={b} color={F1_COL.I} radio={0.85} largo={4.4} mito={26} mio={12} cap={5} verMito={vMito} verCap={vCap} verMio={entre(b, 0.25, 0.4)} />
            </group>
            {vMito > 0 ? <Mitocondria pos={MITO3} rot={[0.3, 0, 0.3]} escala={1.3 * vMito} /> : null}
            {vBat > 0 ? (
              <>
                <Bateria p={BAT3} nivel={1 - 0.1 * lineal(b, 0.82, 1)} escala={0.95 * vBat} />
                <group position={REL3} scale={0.62 * vBat}>
                  <Reloj t={horas} color={K.cian} />
                </group>
              </>
            ) : null}
            <Polvo b={b} radio={5} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[A]} />
      {fuera ? <Chip b={b} a={0.0} z={A} t="🏃 MARATONISTA" x={540} y={330} color={C_MAR} /> : null}
      {!fuera ? (
        <>
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: MITO3, t: "Mitocondrias", a: 0.5, z: 1.1, o: [60, -110], color: K.naranja },
              { p: [FIB3[0] + 0.9, FIB3[1] - 1.1, 0.3], t: "Capilares", a: 0.66, z: 1.1, o: [40, 120], color: "#ff8a8a" },
            ]}
          />
          <Rotulos cam={cam} b={b} items={[{ p: [REL3[0], REL3[1] - 0.6, 0.3], t: `${horas.toFixed(1)} h`, a: 0.82, z: 1.1, color: K.cian, tam: 54, anton: true }]} />
        </>
      ) : null}
      <Dato b={b} a={A + 0.02} z={0.8} t="FIBRAS LENTAS" sub="tipo I · rojas" color={ROJO} y={250} tam={104} />
      <Dato b={b} a={0.81} z={1.1} t="AGUANTAN HORAS" sub="la batería casi no baja" color={K.cian} y={250} tam={100} />
    </AbsoluteFill>
  );
};

// 4 · Proporciones: maratonista de élite ~80 % lentas, velocista ~25 % -----------------------------
const GRUPOS = [
  { n: "MARATONISTA", s: FONDO, frac: LEN_MAR, a: 0.2, x: -0.95, c: C_MAR, pre: "hasta " },
  { n: "VELOCISTA", s: VELOZ, frac: LEN_VEL, a: 0.66, x: 0.95, c: C_VEL, pre: "~" },
];
const Proporcion: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.5, 1.2, 9.6], l: [0, -0.3, 0], fov: 38 },
      { b: 1, p: [-0.5, 1.1, 9.1], l: [0, -0.3, 0], fov: 38 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {GRUPOS.map((g, i) => {
          const f = entre(b, g.a, g.a + 0.18);
          const foco = entre(b, g.a - 0.04, g.a + 0.04);
          return (
            <group key={i} position={[g.x, 0, 0]}>
              <group position={[0, 0.82, -0.2]} scale={0.62}>
                <CuerpoSoma {...g.s} fase={b * (i ? 34 : 18)} marcha={i ? 1.6 : 1.0} brilla={0.1 + 0.4 * foco} colorBrillo={i ? BLANCO : ROJO} />
                <Piso r={0.5} color={g.c} />
              </group>
              <group rotation={[0, (i ? -1 : 1) * 0.25, 0]}>
                <F1Pastel p={[0, 0, 0]} frac={Math.max(0.002, g.frac * f)} r={0.72} grosor={0.22} />
              </group>
            </group>
          );
        })}
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Chip b={b} a={0.02} z={1.1} t="LENTAS · TIPO I" x={290} y={300} color={ROJO} />
      <Chip b={b} a={0.06} z={1.1} t="RÁPIDAS · TIPO II" x={790} y={300} color={BLANCO} />
      {GRUPOS.map((g, i) => {
        const op = visible(b, g.a, 1.1, 0.08);
        if (op <= 0) return null;
        const f = entre(b, g.a, g.a + 0.18);
        return (
          <div key={i} style={{ position: "absolute", top: 1010, left: 40 + i * 520, width: 480, textAlign: "center", opacity: op, transform: `scale(${pop(b, g.a)})` }}>
            <div style={{ fontFamily: ANTON, fontSize: 92, lineHeight: 1, whiteSpace: "nowrap", color: ROJO, WebkitTextStroke: "9px #04090b", paintOrder: "stroke fill" }}>
              {g.pre}
              {Math.round(g.frac * f * 100)} %
            </div>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 34, color: g.c, marginTop: 4, textShadow: "0 3px 12px #000" }}>{g.n}</div>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, color: K.tinta, textShadow: "0 3px 12px #000" }}>fibras lentas</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 5 · Genética: el gen ACTN3 -> α-actinina-3 en la fibra rápida; al menos una copia funcional ---------
const ADN5: V3 = [-0.75, -0.35, 0];
const GEN5: [number, number] = [0.25, 0.85];
const FIB5: V3 = [0.85, -0.35, 0];
const PROTS = Array.from({ length: 12 }).map((_, i) => ({ t0: 0.3 + i * 0.016, y: -0.9 + ((i * 7) % 12) * 0.16, z: ((i * 5) % 3) * 0.12 }));
const COPIAS = [
  { x: -0.68, t: "Copia de mamá", ok: true },
  { x: 0.68, t: "Copia de papá", ok: false },
];
const Genetica: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const A = 0.13;
  const B = 0.54;
  const n = b < A ? 0 : b < B ? 1 : 2;
  const yM = MV.cadera - MV.muslo * 0.45;
  const cam =
    n === 0
      ? camMuslo(b, 0, A, 0, yM)
      : n === 1
        ? camara(
            [
              { b: A, p: [-0.3, 0.4, 7.2], l: [-0.2, -0.65, 0], fov: 40 },
              { b: B, p: [0.4, 0.4, 7.8], l: [0, -0.65, 0], fov: 40 },
            ],
            b,
          )
        : camara(
            [
              { b: B, p: [0.3, 0.6, 7.6], l: [0, -0.6, 0], fov: 40 },
              { b: 1, p: [-0.3, 0.5, 7.2], l: [0, -0.6, 0], fov: 40 },
            ],
            b,
          );
  const gen = entre(b, 0.2, 0.28);
  const act = entre(b, 0.4, 0.52);
  const pg: V3 = [ADN5[0], ADN5[1] + (GEN5[0] + GEN5[1]) / 2, 0.2];
  const c1 = entre(b, 0.6, 0.68);
  const ok = entre(b, 0.7, 0.76);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={n === 0 ? K.fondo2 : undefined} niebla={n === 0 ? undefined : [6, 22]}>
        {n === 0 ? (
          <>
            <CuerpoSoma {...VELOZ} fase={b * 30} marcha={1.6} brilla={0.2 + 0.6 * entre(b, 0.02, A)} colorBrillo={BLANCO} />
            <Camino avance={-b * 30} ancho={1.0} />
          </>
        ) : null}
        {n === 1 ? (
          <>
            <ADNGen p={ADN5} alto={3.0} r={0.34} giro={b * 4} gen={GEN5} on={gen} color={K.lima} />
            <F2Fibra p={FIB5} color={F2_COL.IIx} r={0.5} alto={3.0} act={0.6 * act} seed="v5" />
            {PROTS.map((q, i) => {
              const u = lineal(b, q.t0, q.t0 + 0.12);
              if (u <= 0) return null;
              const fin: V3 = [FIB5[0] - 0.05, FIB5[1] + q.y, 0.52 + q.z];
              const p = mix3(pg, fin, u);
              return <Actinina key={i} p={[p[0], p[1] + Math.sin(u * Math.PI) * 0.35, p[2]]} escala={1.3} giro={u * 4 + i} op={u >= 1 ? 0.85 : 1} />;
            })}
            <Polvo b={b} radio={5} />
          </>
        ) : null}
        {n === 2 ? (
          <>
            {COPIAS.map((c, i) => {
              const on = c.ok ? c1 : 0;
              return (
                <group key={i}>
                  <ADNGen p={[c.x, -0.35, 0]} alto={2.6} r={0.3} giro={b * 3 + i} gen={[0.15, 0.7]} on={on} color={K.lima} op={c.ok ? 1 : 0.75} />
                  {c.ok && ok > 0 ? <Check p={[c.x, 1.45, 0.2]} escala={1.3 * ok} /> : null}
                </group>
              );
            })}
            <Polvo b={b} radio={5} />
          </>
        ) : null}
      </Escena3D>
      <Destello b={b} en={[A, B]} />
      <Chip b={b} a={0.02} z={0.2} t="GENÉTICA" x={540} y={330} color={K.lima} />
      {n === 1 ? (
        <>
          <Rotulos cam={cam} b={b} items={[{ p: [ADN5[0] + 0.62, pg[1], 0.2], t: "ACTN3", a: 0.21, z: B, color: K.lima, tam: 64, anton: true, ancla: "izq" }]} />
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: [ADN5[0], ADN5[1] - 1.2, 0.3], t: "ADN", a: 0.15, z: B, o: [40, 110], color: "#7aa8ff" },
              { p: [FIB5[0] - 0.2, FIB5[1] + 0.6, 0.6], t: "α-actinina-3", a: 0.38, z: B, o: [-30, -150], color: K.amarillo },
              { p: [FIB5[0] + 0.2, FIB5[1] - 1.1, 0.5], t: "Fibra rápida", a: 0.42, z: B, o: [-40, 110], color: BLANCO },
            ]}
          />
        </>
      ) : null}
      {n === 2 ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            ...COPIAS.map((c) => ({ p: [c.x, -1.95, 0.2] as V3, t: c.t, a: B + 0.02, z: 1.1, color: K.tinta, tam: 34 })),
            { p: [COPIAS[0].x, -2.25, 0.2], t: "funciona", a: 0.7, z: 1.1, color: K.lima, tam: 34 },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.21} z={B} t="GEN ACTN3" sub="ayuda a las fibras rápidas" color={K.lima} y={250} tam={104} />
      <Dato b={b} a={0.74} z={1.1} t="≥ 1 COPIA QUE FUNCIONA" sub="casi todos los velocistas de élite" color={K.lima} y={250} tam={80} />
    </AbsoluteFill>
  );
};

// 6 · El entrenamiento las ajusta: pesas -> fibra rápida más gruesa; cardio -> más mitocondrias ------
const XP = -0.92;
const XC6 = 0.92;
const FY = -0.75;
const Entreno: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.2, 0.7, 7.4], l: [0, -0.5, 0], fov: 40 },
      { b: 0.3, p: [0.3, 0.8, 9.0], l: [0, -0.5, 0], fov: 40 },
      { b: 1, p: [-0.4, 0.7, 8.7], l: [0, -0.5, 0], fov: 40 },
    ],
    b,
  );
  const crece = entre(b, 0.38, 0.6);
  const mito = entre(b, 0.68, 0.9);
  const alza = Math.max(0, Math.sin(b * 22)) * 0.25;
  const focoP = visible(b, 0.3, 0.66, 0.06);
  const focoC = visible(b, 0.64, 1.2, 0.06);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[7, 22]}>
        {/* pesas */}
        <F2Pesa p={[XP, 1.05 + alza, 0]} escala={0.62} giro={0.3} />
        <F2Flecha a={[XP, 0.65, 0]} b={[XP, 0.35, 0]} color={C_VEL} r={0.04} op={0.4 + 0.6 * focoP} />
        <F2Fibra p={[XP, FY, 0]} color={F2_COL.IIx} r={0.3} alto={1.9} grosor={1 + 0.65 * crece} act={0.5 * focoP * Math.pow(Math.max(0, Math.sin(b * 44)), 4)} seed="v6a" />
        {/* cardio */}
        <group position={[XC6, 0.42, -0.2]} rotation={[0, -0.9, 0]} scale={0.48}>
          <Ciclista giro={b * 26} brilla={0.25 * focoC} colorBrillo={K.cian} color={K.cian} />
        </group>
        <F2Flecha a={[XC6, 0.65, 0]} b={[XC6, 0.35, 0]} color={K.cian} r={0.04} op={0.4 + 0.6 * focoC} />
        <F2Fibra p={[XC6, FY, 0]} color={F2_COL.IIa} r={0.38} alto={1.9} op={0.55} mito={Math.round(14 * mito)} capilares={mito} seed="v6b" />
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [XP, FY - 1.25, 0.3], t: "PESAS", a: 0.3, z: 1.1, color: C_VEL, tam: 48, anton: true },
          { p: [XC6, FY - 1.25, 0.3], t: "CARDIO", a: 0.64, z: 1.1, color: K.cian, tam: 48, anton: true },
          { p: [XP, FY - 1.55, 0.3], t: "+ grosor", a: 0.5, z: 1.1, color: K.tinta, tam: 34 },
          { p: [XC6, FY - 1.55, 0.3], t: "+ mitocondrias y capilares", a: 0.8, z: 1.1, color: K.tinta, tam: 30 },
        ]}
      />
      <Chip b={b} a={0.03} z={0.32} t="EL ENTRENAMIENTO LAS AJUSTA" x={540} y={330} color={K.lima} />
      <Dato b={b} a={0.33} z={0.66} t="RÁPIDAS MÁS GRANDES" sub="con pesas" color={C_VEL} y={250} tam={92} />
      <Dato b={b} a={0.67} z={1.1} t="MÁS RESISTENTES" sub="con cardio" color={K.cian} y={250} tam={100} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿Eres <span style={{ color: K.lima }}>velocista ⚡</span> o maratonista 🏃?</>}
    escribe="Soy…"
    ideas={["⚡ VELOCISTA", "🏃 MARATONISTA", "UN POCO DE AMBOS"]}
  />
);

const T = [
  "¿Por qué un velocista y un maratonista tienen cuerpos tan diferentes?",
  "La respuesta está dentro de sus músculos: en sus **fibras**.",
  "El velocista tiene más fibras **rápidas**, tipo dos: gruesas, explosivas y muy potentes, pero se cansan en segundos.",
  "El maratonista tiene más fibras **lentas**, tipo uno: llenas de mitocondrias y capilares, que aguantan **horas**.",
  "En un maratonista de élite pueden ser hasta el **ochenta por ciento** lentas. En un velocista, apenas una **cuarta parte**.",
  "Buena parte es **genética**. Por ejemplo, el gen ACTN3 ayuda a las fibras rápidas, y casi todos los velocistas de élite tienen al menos una copia que funciona.",
  "Pero el entrenamiento las **ajusta**: con pesas tus fibras rápidas crecen, y con cardio se vuelven más resistentes.",
  "¿Tú eres más velocista o maratonista? **Comenta cuál eres**.",
];

const ESCENAS = [Gancho, Fibras, Rapidas, Lentas, Proporcion, Genetica, Entreno, Final];

export const VELOCISTA: ShortDef = {
  id: "Short-Velocista",
  titulo: "Velocista vs maratonista: ¿por qué sus cuerpos son tan diferentes?",
  planos: ESCENAS.map((Escena, i) => ({ id: `velocista-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
