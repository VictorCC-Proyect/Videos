// Short (formato 2): ¿Cuánta grasa ganas en una cena de Navidad?
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 1.5.3 (glucógeno-agua: ~3 g de agua por g; 1-2 kg que suben y bajan en pocos días) y balance energético sostenido para cambiar el tejido adiposo.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, camara, entre, lineal, mix, PlanoDef, useBeat, V3, visible } from "../fisio/motor";
import { Polvo, rnd } from "../fisio/modelos/comun";
import { Esfera, GotaLipido, Glucogeno } from "../fisio/modelos/energia";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaCompartir } from "./cierre";
import { ANTON, Chip, Dato, Destello, INTER, K, ShortDef, Titular } from "./marco";
import { AguaMol, Atleta, Bascula, Piso } from "./modelos";
import { AGUA_C, GLUC_C, GotasSalen, GRANULOS, GranulosFibra } from "./modelos-agua";
import { Adipocito } from "./modelos-ayuno";
import { Sal } from "./modelos-calambres";
import { Arbol, BasculaGrande, BloquePeso, DiaCal, MesaNavidad } from "./modelos-cenanavidad";
import { Estomago } from "./modelos-fructosa";
import { CalendarioSemanas } from "./modelos-principiante";
import { Rotulos } from "./modelos-sueno";
import { camViaje, cortesViaje, tramoViaje, Viaje } from "./viaje";

const GRASA_C = K.amarillo;
const COMIDA_C = K.naranja;
const FONDO_NAV = "#3a1a1c";

/** Lectura de la báscula como cambio respecto al día anterior (HTML fijo en pantalla). */
const Pantalla: React.FC<{ b: number; a: number; z: number; kg: number; color?: string; y?: number; baja?: boolean }> = ({ b, a, z, kg, color = K.lima, y = 960, baja = false }) => {
  const op = visible(b, a, z, 0.06);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op }}>
      <div
        style={{
          background: "rgba(4,14,17,0.88)",
          border: `4px solid ${color}`,
          borderRadius: 26,
          padding: "6px 34px",
          display: "flex",
          alignItems: "center",
          gap: 22,
          boxShadow: `0 0 40px ${color}44`,
        }}
      >
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 34, color: K.suave }}>BÁSCULA</div>
        <div style={{ fontFamily: ANTON, fontSize: 88, lineHeight: 1.05, color, fontVariantNumeric: "tabular-nums" }}>{kg >= 0.9 ? "+1 a 2 kg" : kg > 0.12 ? (baja ? "▼ bajando" : "▲ subiendo") : "normal"}</div>
      </div>
    </div>
  );
};

/** Atleta de pie sobre la báscula. */
const EnBascula: React.FC<{ brilla?: number; color?: string }> = ({ brilla = 0.15, color }) => (
  <>
    <group position={[0, 0.06, 0]}>
      <Atleta ej="parado" brilla={brilla} colorBrillo={color} />
    </group>
    <Bascula />
    <Piso color={K.cian} />
  </>
);

// 0 · Gancho: mesa navideña servida y el atleta a un lado (visible desde el cuadro 0) ------------------
const MESA_P: V3 = [0.35, 0, -0.9];

const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [1.0, 1.95, 6.0], l: [-0.15, 0.78, -1.0], fov: 40 },
      { b: 0.62, p: [0.75, 1.85, 5.5], l: [-0.15, 0.78, -1.0], fov: 40 },
      { b: 1, p: [-0.2, 1.7, 5.1], l: [-0.1, 0.8, -0.9], fov: 40 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={FONDO_NAV}>
        <MesaNavidad p={MESA_P} b={b} giro={1.25} />
        <Arbol p={[-0.2, 0, -3.0]} b={b} escala={1.2} />
        <group position={[-0.8, 0, 0.55]} rotation={[0, 0.5, 0]}>
          <Atleta ej="parado" brilla={0.12} colorBrillo={K.amarillo} />
        </group>
        <Piso color={K.amarillo} r={2.6} brillo={0.18} />
      </Escena3D>
      <Chip b={b} a={0.66} z={1.1} t="CENA DE NAVIDAD 🎄" x={540} y={1150} color={K.amarillo} />
    </AbsoluteFill>
  );
};

// 1 · Al día siguiente la báscula sube 1 a 2 kg… pero casi todo no es grasa --------------------------
const Sube: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const kg = mix(0, 2, entre(b, 0.12, 0.42));
  const calma = entre(b, 0.6, 0.72);
  const cam = camara(
    [
      { b: 0, p: [2.2, 1.3, 6.0], l: [0, 0.68, 0], fov: 36 },
      { b: 0.3, p: [1.4, 1.3, 5.0], l: [0, 0.75, 0], fov: 36 },
      { b: 0.5, p: [0.6, 1.55, 3.2], l: [0, 1.15, 0], fov: 36 },
      { b: 0.66, p: [-1.2, 1.3, 5.6], l: [0, 0.72, 0], fov: 36 },
      { b: 1, p: [-2.0, 1.25, 6.1], l: [0, 0.7, 0], fov: 36 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <EnBascula brilla={0.15 + 0.4 * calma} color={K.cian} />
      </Escena3D>
      <Destello b={b} en={[0.6]} color={K.cian} />
      <Chip b={b} a={0.02} z={0.3} t="AL DÍA SIGUIENTE" x={540} y={1150} color={K.tinta} />
      <Dato b={b} a={0.2} z={0.6} t="+1 a 2 kg" sub="en la báscula" color={K.naranja} y={250} tam={120} />
      <Pantalla b={b} a={0.04} z={1.1} kg={kg} color={calma > 0.5 ? K.cian : K.naranja} />
      <Titular b={b} a={0.6} z={1.1} y={250} tam={112} t={<>Casi todo <span style={{ color: K.cian }}>NO</span> es grasa</>} />
      <Chip b={b} a={0.68} z={1.1} t="NO ES GRASA" x={540} y={1150} color={K.cian} />
    </AbsoluteFill>
  );
};

// 2 · Desglose del peso: comida en digestión, sal + agua, glucógeno + agua --------------------------
const D1 = 0.04;
const D2 = 0.38;
const D3 = 0.6;
const ANCHO_B = 1.0;
const FONDO_B = 0.8;
const BASE_Y = 0.105;
const H_COM = 0.3;
const H_SAL = 0.06;
const H_SAGUA = 0.2;
const H_GLU = 0.14;
const H_GAGUA = 0.42;
const Y_SAL = BASE_Y + H_COM;
const Y_GLU = Y_SAL + H_SAL + H_SAGUA;
const cae = (b: number, a: number) => (1 - entre(b, a, a + 0.1)) * 2.4;

const Desglose: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const c1 = cae(b, D1);
  const c2 = cae(b, D2);
  const c3 = cae(b, D3);
  const cam = camara(
    [
      { b: 0, p: [0.9, 0.8, 3.4], l: [0, 0.05, 0], fov: 40 },
      { b: D2 - 0.04, p: [0.5, 0.8, 3.1], l: [0, 0.12, 0], fov: 40 },
      { b: D3 - 0.02, p: [-0.6, 1.0, 3.5], l: [0, 0.3, 0], fov: 40 },
      { b: 0.82, p: [0.2, 1.35, 4.4], l: [0, 0.42, 0], fov: 40 },
      { b: 1, p: [0.7, 1.4, 4.6], l: [0, 0.45, 0], fov: 40 },
    ],
    b,
  );
  const estOp = 1 - entre(b, D2 - 0.06, D2);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[6, 18]}>
        <BasculaGrande escala={1} brillo={0.3 + 0.5 * entre(b, D3, D3 + 0.2)} />
        <Piso color={K.cian} r={1.3} brillo={0.25} />
        {/* comida en digestión */}
        <group position={[0, c1, 0]}>
          <BloquePeso p={[0, BASE_Y + H_COM / 2, 0]} tam={[ANCHO_B, H_COM, FONDO_B]} color={COMIDA_C} op={0.55} brillo={0.3}>
            {Array.from({ length: 22 }).map((_, i) => (
              <Esfera
                key={i}
                p={[(rnd(`cx${i}`) - 0.5) * 0.85, (rnd(`cy${i}`) - 0.5) * 0.2 + Math.sin(b * 6 + i) * 0.02, (rnd(`cz${i}`) - 0.5) * 0.65]}
                r={0.035 + rnd(`cr${i}`) * 0.03}
                color={["#8a4a1e", "#4c9a3c", "#d11f3a", "#f3dcc0"][i % 4]}
                brillo={0.2}
              />
            ))}
          </BloquePeso>
        </group>
        {estOp > 0.01 ? (
          <group position={[-0.05, 1.05 + c1 * 0.2, 0.1]}>
            <Estomago p={[0, 0, 0]} escala={0.28} brillo={0.15} />
            {Array.from({ length: 10 }).map((_, i) => {
              const a = b * 5 + i * 0.63;
              return <Esfera key={i} p={[Math.cos(a) * 0.15, Math.sin(a) * 0.09, 0.05]} r={0.025} color={COMIDA_C} brillo={0.5} op={estOp} />;
            })}
          </group>
        ) : null}
        {/* sal que retiene agua */}
        {b > D2 - 0.02 ? (
          <group position={[0, c2, 0]}>
            <BloquePeso p={[0, Y_SAL + H_SAL / 2, 0]} tam={[ANCHO_B, H_SAL, FONDO_B]} color="#f2f5ff" brillo={0.25} />
            <BloquePeso p={[0, Y_SAL + H_SAL + H_SAGUA / 2, 0]} tam={[ANCHO_B, H_SAGUA, FONDO_B]} color={AGUA_C} op={0.6} brillo={0.3} />
            {Array.from({ length: 6 }).map((_, i) => {
              const q: V3 = [-0.38 + i * 0.15, Y_SAL + H_SAL + 0.09, 0.3];
              return (
                <group key={i}>
                  <Sal p={q} r={0.035} giro={b * 2 + i} />
                  {[0, 1].map((j) => {
                    const a = b * 4 + i + j * Math.PI;
                    return <AguaMol key={j} p={[q[0] + Math.cos(a) * 0.07, q[1] + Math.sin(a) * 0.05, q[2] + 0.08]} escala={0.45} />;
                  })}
                </group>
              );
            })}
          </group>
        ) : null}
        {/* glucógeno + agua (la parte más grande) */}
        {b > D3 - 0.02 ? (
          <group position={[0, c3, 0]}>
            <BloquePeso p={[0, Y_GLU + H_GLU / 2, 0]} tam={[ANCHO_B, H_GLU, FONDO_B]} color={GLUC_C} brillo={0.45} />
            <BloquePeso p={[0, Y_GLU + H_GLU + H_GAGUA / 2, 0]} tam={[ANCHO_B, H_GAGUA, FONDO_B]} color={AGUA_C} op={0.55} brillo={0.3}>
              {Array.from({ length: 4 }).map((_, i) => {
                const q: V3 = [-0.33 + i * 0.22, -0.05, 0.28];
                return (
                  <group key={i}>
                    <Glucogeno p={q} escala={0.42} />
                    {[0, 1, 2].map((j) => {
                      const a = b * 3 + j * 2.1 + i;
                      return <AguaMol key={j} p={[q[0] + Math.cos(a) * 0.1, q[1] + Math.sin(a) * 0.1, q[2] + 0.06]} escala={0.5} />;
                    })}
                  </group>
                );
              })}
            </BloquePeso>
          </group>
        ) : null}
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Destello b={b} en={[D2 + 0.1, D3 + 0.1]} color="#ffffff" />
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [0, BASE_Y + H_COM / 2 + c1, FONDO_B / 2 + 0.02], t: "COMIDA EN DIGESTIÓN", a: D1 + 0.08, z: 1.1, color: K.tinta, tam: 40, anton: true },
          { p: [0, Y_SAL + 0.13 + c2, FONDO_B / 2 + 0.02], t: "SAL + AGUA", a: D2 + 0.08, z: 1.1, color: K.tinta, tam: 40, anton: true },
          { p: [0, Y_GLU + 0.3 + c3, FONDO_B / 2 + 0.02], t: "GLUCÓGENO + AGUA", a: D3 + 0.08, z: 1.1, color: K.tinta, tam: 48, anton: true },
        ]}
      />
      {estOp > 0.01 ? <Etiquetas cam={cam} b={b} items={[{ p: [-0.05, 1.05, 0.2], t: "Estómago", a: 0.06, z: D2 - 0.04, o: [-90, -110], color: "#ff9fb4" }]} /> : null}
      <Dato b={b} a={0.03} z={1.1} t="¿De qué son esos kilos?" color={K.lima} y={250} tam={84} />
    </AbsoluteFill>
  );
};

// 3 · Holway: cada gramo de glucógeno se guarda con ~3 g de agua; la fibra se llena ---------------
const V3F = 0.4;
const G_I = GRANULOS.reduce((m, p, i) => (Math.abs(p[0]) + Math.abs(p[1] + 0.4) < Math.abs(GRANULOS[m][0]) + Math.abs(GRANULOS[m][1] + 0.4) ? i : m), 0);
const G = GRANULOS[G_I];
const FIN_VIAJE: V3 = [0, 0.3, 10.5];

const Glucogeno3: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = lineal(b, 0, V3F);
  const fuera = b < V3F;
  const dentro = tramoViaje(t) === 3;
  const carga = entre(b, 0.3, 0.5);
  const agua = entre(b, 0.4, 0.58);
  const llena = entre(b, 0.68, 0.92);
  const cam: Cam = fuera
    ? camViaje(t, FIN_VIAJE)
    : camara(
        [
          { b: V3F, p: FIN_VIAJE, l: [0, -0.9, 0], fov: 40 },
          { b: 0.52, p: [G[0] + 0.3, G[1] + 0.2, G[2] + 2.3], l: G, fov: 40 },
          { b: 0.64, p: [G[0] - 0.2, G[1] + 0.1, G[2] + 2.1], l: G, fov: 40 },
          { b: 0.8, p: [0.3, 0.3, 9.0], l: [0, -0.9, 0], fov: 40 },
          { b: 1, p: [0.8, 0.4, 10.2], l: [0, -0.9, 0], fov: 40 },
        ],
        b,
      );
  const aj = 0 * 2.1 + G_I + b * 1.5;
  const aguaP: V3 = [G[0] + Math.cos(aj) * 0.42, G[1] + Math.sin(aj) * 0.42, G[2] + 0.15];
  const cerca = b > 0.46 && b < 0.68;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={t > 0.72 ? [10, 34] : undefined}>
        <Viaje t={t} b={b} ej="parado" colorBrillo={GLUC_C} interior={{ pcr: 0, hinchazon: llena }} />
        {dentro ? <GranulosFibra b={b} carga={carga} agua={agua} /> : null}
      </Escena3D>
      <Destello b={b} en={cortesViaje(0, V3F)} />
      <Chip b={b} a={0.02} z={1.1} t="FRANCIS HOLWAY" x={540} y={470} color={K.lima} />
      <Chip b={b} a={0.06} z={0.16} t="MÚSCULO" x={540} y={1150} color={K.rojo} />
      <Chip b={b} a={0.17} z={V3F - 0.02} t="FIBRA MUSCULAR" x={540} y={1150} color={K.rosa} />
      {dentro && !cerca ? (
        <Etiquetas cam={cam} b={b} items={[{ p: [-1.2, 0.3, 1.0], t: "Glucógeno", a: V3F, z: 0.47, o: [-60, -120], color: GLUC_C }]} />
      ) : null}
      {cerca ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: G, t: "Glucógeno", a: 0.5, z: 0.67, o: [-150, 170], color: GLUC_C },
            { p: aguaP, t: "Agua", a: 0.53, z: 0.67, o: [90, -150], color: AGUA_C },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.44} z={1.1} t="1 g glucógeno ≈ 3 g agua" sub="cada gránulo se guarda con su agua" color={AGUA_C} y={250} tam={70} />
      <Chip b={b} a={0.72} z={1.1} t="LA FIBRA SE LLENA → PESAS MÁS" x={540} y={1150} color={AGUA_C} />
    </AbsoluteFill>
  );
};

// 4 · Grasa de verdad: muchos días seguidos de excedente vs una sola cena ---------------------------
const XD = 0.78;
const Y_CAL = 1.3;
const Y_ADI = 0.62;

const GrasaReal: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const marca = lineal(b, 0.08, 0.5);
  const una = entre(b, 0.55, 0.62);
  const cam = camara(
    [
      { b: 0, p: [XD + 0.5, 1.15, 4.6], l: [XD * 0.8, 0.86, 0], fov: 40 },
      { b: 0.5, p: [XD + 0.1, 1.1, 4.3], l: [XD * 0.8, 0.86, 0], fov: 40 },
      { b: 0.6, p: [-XD - 0.1, 1.1, 4.4], l: [-XD * 0.8, 0.86, 0], fov: 40 },
      { b: 0.76, p: [-XD - 0.4, 1.1, 4.6], l: [-XD * 0.8, 0.86, 0], fov: 40 },
      { b: 0.9, p: [0, 1.05, 6.6], l: [0, 0.8, 0], fov: 40 },
      { b: 1, p: [0.25, 1.05, 6.8], l: [0, 0.8, 0], fov: 40 },
    ],
    b,
  );
  const rD = mix(0.3, 0.42, marca);
  const gD = mix(0.45, 0.88, marca);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[6, 18]}>
        {/* muchos días seguidos de excedente */}
        <group position={[XD, Y_CAL, 0]} scale={0.72}>
          <CalendarioSemanas semanas={4} marca={marca} color={K.naranja} cab={K.rojo} />
        </group>
        <Adipocito p={[XD, Y_ADI, 0]} r={rD} gota={gD} brillo={0.1 * marca} />
        {Array.from({ length: 8 }).map((_, i) => {
          const k = (marca * 6 + i / 8) % 1;
          if (marca <= 0.02 || marca >= 0.99) return null;
          return <GotaLipido key={i} p={[XD + (rnd(`lg${i}`) - 0.5) * 0.5, mix(Y_CAL - 0.4, Y_ADI + 0.1, k), 0.25]} r={0.035} op={Math.sin(k * Math.PI)} />;
        })}
        {/* una sola cena */}
        <DiaCal p={[-XD, Y_CAL, 0]} escala={0.95} brillo={una} />
        <Adipocito p={[-XD, Y_ADI, 0]} r={0.3} gota={0.45} brillo={0.05} />
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Destello b={b} en={[0.55]} color="#ffffff" />
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [XD, Y_CAL + 0.25, 0.05], t: "MUCHOS DÍAS", a: 0.06, z: 1.1, color: "#ffffff", tam: 34, anton: true },
          { p: [-XD, Y_CAL + 0.25, 0.06], t: "UNA CENA", a: 0.56, z: 1.1, color: "#ffffff", tam: 34, anton: true },
          { p: [-XD, Y_CAL - 0.06, 0.05], t: "24", a: 0.56, z: 1.1, color: K.rojo, tam: 96, anton: true },
        ]}
      />
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: [XD - rD * 0.6, Y_ADI - rD * 0.5, 0.2], t: "Célula de grasa", a: 0.2, z: 0.5, o: [-130, -10], color: GRASA_C },
          { p: [-XD + 0.2, Y_ADI + 0.1, 0.25], t: "Casi igual", a: 0.64, z: 0.86, o: [80, -70], color: GRASA_C },
        ]}
      />
      <Dato b={b} a={0.03} z={1.1} t="Grasa de verdad" sub="comer de más muchos días seguidos" color={GRASA_C} y={250} tam={96} />
      <Chip b={b} a={0.3} z={0.55} t="CRECE SI SE REPITE" x={540} y={1150} color={K.naranja} />
      <Chip b={b} a={0.62} z={1.1} t="UNA SOLA CENA NO BASTA" x={540} y={1150} color={K.amarillo} />
    </AbsoluteFill>
  );
};

// 5 · Regreso a la rutina: el peso extra se va solo en unos días; disfruta sin culpa ----------------
const R1 = 0.3;
const R2 = 0.68;

const Regreso: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fase = b < R1 ? 0 : 1;
  const kg = mix(2, 0, entre(b, R1 + 0.04, R2 - 0.04));
  const k = Math.sin(((b * 4) % 1) * Math.PI);
  const cam =
    fase === 0
      ? camara(
          [
            { b: 0, p: [1.6, 1.3, 4.8], l: [0, 0.85, 0], fov: 36 },
            { b: R1, p: [0.4, 1.35, 4.2], l: [0, 0.9, 0], fov: 36 },
          ],
          b,
        )
      : camara(
          [
            { b: R1, p: [-1.6, 1.25, 5.6], l: [0, 0.7, 0], fov: 36 },
            { b: R2 - 0.06, p: [-0.6, 1.3, 5.0], l: [0, 0.75, 0], fov: 36 },
            { b: 0.8, p: [0.6, 1.7, 7.2], l: [0, 0.75, -0.8], fov: 38 },
            { b: 1, p: [1.0, 1.75, 7.6], l: [0, 0.75, -0.8], fov: 38 },
          ],
          b,
        );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={b > R2 ? FONDO_NAV : undefined}>
        {fase === 0 ? (
          <>
            <Atleta ej="curl" k={k} brilla={0.25} colorBrillo={K.lima} />
            <Piso color={K.lima} brillo={0.3} />
          </>
        ) : (
          <>
            <EnBascula brilla={0.25} color={K.cian} />
            <GotasSalen k={lineal(b, R1, R2 + 0.05)} n={16} />
            <MesaNavidad p={[0.75, 0, -2.2]} b={b} giro={0.15} />
            <Arbol p={[-1.25, 0, -2.6]} b={b} escala={1.1} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[R1]} color={K.cian} />
      <Chip b={b} a={0.03} z={R1} t="VUELVES A TU RUTINA" x={540} y={1150} color={K.lima} />
      <Pantalla b={b} a={R1} z={1.1} kg={kg} color={K.cian} baja />
      <Chip b={b} a={R1 + 0.04} z={R2} t="EN UNOS DÍAS 💧" x={540} y={1150} color={K.cian} />
      <Dato b={b} a={R1 + 0.06} z={R2 + 0.02} t="Se va solito" sub="al volver a comer normal" color={K.cian} y={250} tam={100} />
      <Dato b={b} a={R2} z={1.1} t="Disfruta la cena 🎄" color={K.amarillo} y={250} tam={100} />
      <Chip b={b} a={R2 + 0.05} z={1.1} t="SIN CULPA" x={540} y={1150} color={K.lima} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaCompartir
    textos={textos}
    pregunta={<>¿Tú te pesas después de <span style={{ color: K.rojo }}>Navidad</span>? 👇</>}
    escribe="Yo me peso…"
    cta="Mándaselo a quien ya tiene miedo de la cena del 24"
    fuente="Fuente: Francis Holway, Nutrición sin dogmas"
  />
);

const T = [
  "¿Cuánta grasa ganas de verdad en una cena de Navidad?",
  "Al día siguiente la báscula puede subir **uno o dos kilos**, y te asustas. Pero casi todo eso no es grasa.",
  "Es la comida que todavía estás digiriendo, la **sal**, que retiene agua, y sobre todo el **glucógeno**.",
  "Según Francis Holway, cada gramo de glucógeno se guarda con unos **tres gramos de agua**. Por eso el músculo se llena y pesas más.",
  "Para ganar grasa de verdad necesitas comer de más **muchos días seguidos**, no en una sola cena.",
  "Al volver a tu rutina normal, en unos días ese peso extra **se va solito**. Disfruta la cena sin culpa.",
  "¿Tú te pesas después de Navidad? Cuéntame abajo, y mándaselo a quien ya tiene miedo de la cena del veinticuatro.",
];

const ESCENAS = [Gancho, Sube, Desglose, Glucogeno3, GrasaReal, Regreso, Final];

export const CENANAVIDAD: ShortDef = {
  id: "Short-CenaNavidad",
  titulo: "¿Cuánta grasa ganas en una cena de Navidad?",
  gancho: <>¿Cuánta <span style={{ color: K.amarillo }}>grasa</span> ganas de verdad en una cena de Navidad?</>,
  planos: ESCENAS.map((Escena, i) => ({ id: `cenanavidad-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
