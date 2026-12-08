// Short: ¿A qué intensidad quemas más grasa? FatMax y zonas de entrenamiento.
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 1.6.9 (FatMax, zonas, RQ), recuadro p. 42 (Swain: 70 % VO2máx ≈ 82 % FCmáx) y 1.6.13.
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, CamKey, entre, lineal, mix, mix3, PlanoDef, useBeat, V3 } from "../fisio/motor";
import { Polvo, rnd } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { Cadena, Glucogeno, MitocondriaGrande, Mol } from "../fisio/modelos/energia";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Atleta, Piso } from "./modelos";
import { BalanzaPlatos, BarraApilada, Bloque, LlamaGasto } from "./modelos-ayunas";
import { Corazon } from "./modelos-cafeina";
import { GRASO, Libro } from "./modelos-carnitina";
import { Columna, LACTATO_C, O2Mol } from "./modelos-energia";
import { Analizador, CHO_C, CO2_C, CO2Mol, CurvaFatMax, FibraMitos, Mascarilla, MedidorRQ, puntoFat, xZona, ZONA_C } from "./modelos-fatmax";
import { MedidorFC } from "./modelos-futbol";
import { Ciclista } from "./modelos-mtor";
import { Rotulos } from "./modelos-sueno";
import { camViaje, tramoViaje, Viaje } from "./viaje";

const ZONA_GRASA = GRASO;
// Gasto por minuto (ilustrativo, sin unidades): [grasa, carbohidratos] en cada zona.
const GASTO = { suave: [0.5, 0.1], z3: [0.75, 0.85], alta: [0.04, 2.2] };
const ALTO_BARRA = 2.4;

/** Particulas que fluyen de un origen a un destino en bucle. tasa 0..1 = cuantas se ven. */
const flujo = (b: number, n: number, vel: number, tasa: number, semilla: string) =>
  Array.from({ length: n })
    .map((_, i) => ({ i, k: (b * vel + i / n + rnd(`${semilla}${i}`) * 0.3) % 1, on: rnd(`${semilla}o${i}`) < tasa }))
    .filter((q) => q.on);

// ---- Interior de la fibra: mitocondria que recibe grasa y carbohidrato ----------------------
const MITO: V3 = [-0.8, 0.4, 0];
const CAM_INT: CamKey[] = [
  { b: 0, p: [0.6, 0.0, 11.6], l: [0.3, -0.2, 0], fov: 40 },
  { b: 1, p: [0.1, 0.1, 10.4], l: [0.3, -0.2, 0], fov: 40 },
];
const GLUCOGENO: V3 = [-1.55, -0.95, 0.4];

const InteriorCombustible: React.FC<{ b: number; grasa: number; cho: number; lactato?: number; brillo?: number }> = ({ b, grasa, cho, lactato = 0, brillo = 0.2 }) => {
  const ag = flujo(b, 10, 1.6, grasa, "ag");
  const gl = flujo(b, 16, 2.2, cho, "gl");
  return (
    <>
      <group position={MITO} rotation={[0, 0, Math.PI / 2]} scale={0.5}>
        <MitocondriaGrande brillo={brillo} />
      </group>
      {ag.map(({ i, k }) => {
        const desde: V3 = [-2.6 + rnd(`agx${i}`) * 0.4, 1.2 + rnd(`agy${i}`) * 1.4, 0.6];
        const hasta: V3 = [MITO[0] + (rnd(`agh${i}`) - 0.5) * 0.3, MITO[1] + (rnd(`agv${i}`) - 0.5) * 1.0, 0.4];
        const op = k < 0.1 ? k * 10 : k > 0.8 ? (1 - k) * 5 : 1;
        return <Cadena key={`a${i}`} n={6} p={mix3(desde, hasta, k)} color={GRASO} sep={0.1} brillo={0.7} op={op} />;
      })}
      {cho > 0.01 ? <Glucogeno p={GLUCOGENO} escala={1.5} /> : null}
      {gl.map(({ i, k }) => {
        const aLactato = rnd(`gll${i}`) < lactato;
        const hasta: V3 = aLactato ? [2.6, -0.4 + rnd(`gly${i}`) * 1.2, 0.5] : [MITO[0] + (rnd(`glh${i}`) - 0.5) * 0.3, MITO[1] - 0.4 + rnd(`glv${i}`) * 0.6, 0.4];
        const q = mix3(GLUCOGENO, hasta, k);
        const op = k < 0.1 ? k * 10 : k > 0.8 ? (1 - k) * 5 : 1;
        const col = aLactato && k > 0.35 ? LACTATO_C : CHO_C;
        return <Mol key={`g${i}`} p={q} color={col} r={0.07} op={op} brillo={1} />;
      })}
      <Polvo b={b} radio={5} />
    </>
  );
};

// 0 · Gancho: uno camina suave, otro corre a tope; ¿quién quema más grasa? -------------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.5, 1.2, 7.6], l: [0, 1.25, 0], fov: 38 },
      { b: 1, p: [-0.4, 1.2, 8.4], l: [0, 1.3, 0], fov: 38 },
    ],
    b,
  );
  const llama = entre(b, 0.25, 0.4);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group position={[-0.72, 0, 0]}>
          <Humano fase={b * 22} marcha={0.45} musculo={0.8} brilla={0.15} colorBrillo={ZONA_C[0]} />
          <Piso color={ZONA_C[0]} r={0.6} />
          {llama > 0 ? <LlamaGasto p={[0, 1.88, 0]} escala={0.8 * llama} b={b} /> : null}
        </group>
        <group position={[0.72, 0, 0]}>
          <Atleta ej="sprint" fase={b * 60} brilla={0.3 + 0.3 * Math.sin(b * 20) ** 2} colorBrillo={K.rojo} />
          <Piso color={K.rojo} r={0.6} />
          {llama > 0 ? <LlamaGasto p={[0, 1.88, 0]} escala={0.8 * llama} b={b + 0.3} /> : null}
        </group>
      </Escena3D>
      <Titular b={b} a={0.02} z={1} y={250} tam={104} t={<>¿Quemas más <span style={{ color: GRASO }}>grasa</span>…</>} />
      <Titular b={b} a={0.3} z={1} y={370} tam={88} t="suave o a tope?" color={K.tinta} />
      <Titular b={b} a={0.62} z={1} y={600} tam={300} t="?" color={GRASO} giro={-6} />
      <Chip b={b} a={0.3} z={1} t="SUAVE" x={290} y={1100} color={ZONA_C[0]} />
      <Chip b={b} a={0.42} z={1} t="A TOPE" x={790} y={1100} color={K.rojo} />
    </AbsoluteFill>
  );
};

// 1 · Holway: la intensidad de máxima oxidación de grasa = FatMax -----------------------------
const CURVA1: V3 = [0, -0.35, 0];
const Holway: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.4, 1.3, 3.6], l: [0, 1.15, 0], fov: 38 },
      { b: 0.2, p: [0.1, 1.2, 4.2], l: [0, 1.1, 0], fov: 38 },
      { b: 0.34, p: [0, 0.1, 7.2], l: [0, -0.15, 0], fov: 38 },
      { b: 1, p: [-0.2, 0.05, 6.9], l: [0, -0.2, 0], fov: 38 },
    ],
    b,
  );
  const sale = entre(b, 0.2, 0.32);
  const prog = entre(b, 0.27, 0.7);
  const pico = entre(b, 0.74, 0.84);
  const pp = puntoFat(0.5, 0.5, 2.0, 1.4);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        {sale < 1 ? <Libro p={mix3([0, 1.15, 0], [0, 2.4, -1.0], sale)} escala={0.85 * (1 - sale)} giro={0.25 * Math.sin(b * 3)} /> : null}
        {sale > 0.3 ? (
          <group position={CURVA1}>
            <CurvaFatMax prog={prog} ancho={2.0} alto={1.4} brilloPico={pico} />
          </group>
        ) : null}
        <Polvo b={b} radio={5} color={GRASO} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [CURVA1[0] + 0.1, CURVA1[1] - 0.9, 0], t: "Intensidad →", a: 0.3, z: 1.2, color: K.suave, tam: 34 },
          { p: [CURVA1[0] - 0.95, CURVA1[1] + 0.98, 0], t: "Grasa quemada por minuto", a: 0.3, z: 1.2, color: GRASO, tam: 32, ancla: "izq" },
        ]}
      />
      <Etiquetas cam={cam} b={b} items={[{ p: [CURVA1[0] + pp[0], CURVA1[1] + pp[1], 0], t: "FatMax", a: 0.76, z: 1.2, o: [90, -70], color: GRASO }]} />
      <Chip b={b} a={0.03} z={0.34} t="FRANCIS HOLWAY" x={540} y={1100} color={K.lima} />
      <Dato b={b} a={0.78} z={1.2} t="FatMax" sub="máxima grasa quemada por minuto" color={GRASO} y={250} tam={110} />
    </AbsoluteFill>
  );
};

// 2 · Calorimetría indirecta: mascarilla, O2 que entra y CO2 que sale; CO2/O2 -----------------
const BOCA: V3 = [0, 1.67, -0.1];
const ANALIZ: V3 = [0.85, 1.25, 0.55];
const MANG: V3[] = [
  [BOCA[0], BOCA[1] - 0.02, BOCA[2] + 0.13],
  [(BOCA[0] + ANALIZ[0] - 0.25) / 2, Math.min(BOCA[1], ANALIZ[1]) - 0.25, (BOCA[2] + 0.13 + ANALIZ[2]) / 2 + 0.25],
  [ANALIZ[0] - 0.25, ANALIZ[1], ANALIZ[2]],
];
const enManguera = (k: number): V3 => (k < 0.5 ? mix3(MANG[0], MANG[1], k * 2) : mix3(MANG[1], MANG[2], (k - 0.5) * 2));
const RQ: V3 = [0, 2.4, 0.3];

const Laboratorio: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [2.6, 1.5, 4.4], l: [0.1, 1.0, 0], fov: 38 },
      { b: 0.22, p: [1.8, 1.7, 3.0], l: [0.15, 1.45, 0], fov: 38 },
      { b: 0.55, p: [1.5, 1.85, 2.6], l: [0.25, 1.5, 0.1], fov: 38 },
      { b: 0.72, p: [0.4, 2.2, 5.3], l: [0.1, 1.9, 0], fov: 38 },
      { b: 1, p: [0.1, 2.2, 5.6], l: [0.05, 1.9, 0], fov: 38 },
    ],
    b,
  );
  const gases = entre(b, 0.2, 0.3);
  const o2 = flujo(b, 8, 2.2, 1, "o2");
  const co2 = flujo(b, 8, 2.0, 1, "co2");
  const med = entre(b, 0.66, 0.74);
  const aguja = 0.5 + 0.42 * Math.sin((b - 0.74) * 14) * entre(b, 0.74, 0.8);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group rotation={[0, 0.35, 0]}>
          <Ciclista giro={b * 26} brilla={0.2} colorBrillo={K.cian} />
          <Mascarilla p={BOCA} fin={MANG[2]} />
          <Analizador p={ANALIZ} escala={1} luz={gases} />
          <mesh position={[ANALIZ[0], ANALIZ[1] / 2 - 0.1, ANALIZ[2]]}>
            <cylinderGeometry args={[0.025, 0.025, ANALIZ[1] - 0.2, 10]} />
            <meshStandardMaterial color="#8fa6b2" metalness={0.6} />
          </mesh>
          {gases > 0
            ? o2.map(({ i, k }) => (
                <O2Mol
                  key={`o${i}`}
                  p={mix3([-0.35 + rnd(`ox${i}`) * 0.3, 1.95 + rnd(`oy${i}`) * 0.3, 0.75], [BOCA[0], BOCA[1], BOCA[2] + 0.1], k)}
                  escala={0.3}
                  op={gases * (k > 0.8 ? (1 - k) * 5 : Math.min(1, k * 8))}
                  giro={b * 6 + i}
                />
              ))
            : null}
          {gases > 0
            ? co2.map(({ i, k }) => {
                const q = enManguera(k);
                return <CO2Mol key={`c${i}`} p={[q[0], q[1] + 0.05, q[2] + 0.05]} escala={0.36} op={gases * (k > 0.85 ? (1 - k) * 6 : 1)} giro={b * 5 + i} />;
              })
            : null}
        </group>
        {med > 0 ? (
          <group position={RQ} scale={0.62 * med}>
            <MedidorRQ v={aguja} />
          </group>
        ) : null}
        <Piso r={1.2} color={K.cian} />
      </Escena3D>
      <Destello b={b} en={[0.66]} />
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: [-0.2, 1.95, 0.6], t: "O₂ que consumes", a: 0.3, z: 0.66, o: [-60, -110], color: K.cian },
          { p: [0.45, 1.3, 0.55], t: "CO₂ que sueltas", a: 0.42, z: 0.66, o: [40, 140], color: CO2_C },
        ]}
      />
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [RQ[0] - 0.42, RQ[1] - 0.1, 0.3], t: "GRASA", a: 0.72, z: 1.2, color: GRASO, tam: 34, anton: true },
          { p: [RQ[0] + 0.42, RQ[1] - 0.1, 0.3], t: "CARBOHIDRATOS", a: 0.72, z: 1.2, color: CHO_C, tam: 30, anton: true },
        ]}
      />
      <Chip b={b} a={0.03} z={0.25} t="EN EL LABORATORIO" x={540} y={330} color={K.cian} />
      <Dato b={b} a={0.72} z={1.2} t="CO₂ / O₂" sub="¿qué combustible usas?" color={K.cian} y={250} tam={100} />
    </AbsoluteFill>
  );
};

// 3 · Zonas 1–2: casi todo grasa, pero poco gasto total ------------------------------------
const BARRA_X = 1.05;
const ZonasSuaves: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const viaje = b < 0.3;
  const t = lineal(b, 0, 0.3);
  const cam = viaje ? camViaje(t) : camara(CAM_INT.map((c, i) => ({ ...c, b: i === 0 ? 0.3 : 1 })), b);
  const crece = entre(b, 0.55, 0.75);
  const [g, c] = GASTO.suave;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={viaje ? (t > 0.72 ? [10, 34] : undefined) : [7, 22]}>
        {viaje ? (
          tramoViaje(t) === 0 ? (
            <>
              <Humano fase={b * 22} marcha={0.45} musculo={0.8} brillaMuslo={entre(t, 0.1, 0.25)} brilla={0.1} colorBrillo={ZONA_C[0]} />
              <Piso color={ZONA_C[0]} />
            </>
          ) : (
            <Viaje t={t} b={b} />
          )
        ) : (
          <>
            <InteriorCombustible b={b} grasa={0.8} cho={0.12} brillo={0.15} />
            <BarraApilada p={[BARRA_X, -1.0, 0.3]} segs={[{ v: g * crece, color: ZONA_GRASA }, { v: c * crece, color: CHO_C }]} alto={ALTO_BARRA} />
          </>
        )}
      </Escena3D>
      {!viaje ? (
        <>
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: [MITO[0], MITO[1] + 0.9, 0.3], t: "Mitocondria", a: 0.32, z: 1.2, o: [40, -110], color: K.naranja },
              { p: [-1.8, 1.4, 0.6], t: "Grasa", a: 0.36, z: 1.2, o: [20, -150], color: GRASO },
              { p: [GLUCOGENO[0], GLUCOGENO[1] - 0.15, 0.4], t: "Carbohidratos", a: 0.42, z: 1.2, o: [30, 120], color: CHO_C },
            ]}
          />
          <Rotulos cam={cam} b={b} items={[{ p: [BARRA_X, -1.0 + ALTO_BARRA + 0.32, 0.3], t: "Gasto total", a: 0.56, z: 1.2, color: K.tinta, tam: 32 }]} />
        </>
      ) : null}
      <Destello b={b} en={[0.3]} />
      <Dato b={b} a={0.03} z={1.2} t="ZONAS 1–2" sub="muy suaves" color={ZONA_C[0]} y={250} tam={100} />
      <Chip b={b} a={0.72} z={1.2} t="MUCHA GRASA, POCO GASTO" x={540} y={1100} color={GRASO} />
    </AbsoluteFill>
  );
};

// 4 · Zona 3: el máximo de gramos de grasa por minuto (60–70 % del VO2máx) ------------------
const BARRAS4 = { y: -4.8, x1: -0.6, x3: 0.6 };
const CURVA4: V3 = [0, 0.6, 0];
const Zona3: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.3, -3.75, 7.8], l: [0, -4.05, 0], fov: 38 },
      { b: 0.5, p: [-0.1, -3.75, 7.6], l: [0, -4.05, 0], fov: 38 },
      { b: 0.62, p: [0, 0.3, 7.0], l: [0, 0.0, 0], fov: 38 },
      { b: 1, p: [0.15, 0.3, 6.8], l: [0, 0.0, 0], fov: 38 },
    ],
    b,
  );
  const crece = entre(b, 0.08, 0.4);
  const cursor = 0.1 + 0.4 * entre(b, 0.6, 0.8);
  const pico = entre(b, 0.8, 0.88);
  const pp = puntoFat(0.5, 0.5, 2.1, 1.2);
  const [g1, c1] = GASTO.suave;
  const [g3, c3] = GASTO.z3;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <BarraApilada p={[BARRAS4.x1, BARRAS4.y, 0]} segs={[{ v: g1, color: ZONA_GRASA }, { v: c1, color: CHO_C }]} alto={ALTO_BARRA * 0.7} />
        <BarraApilada p={[BARRAS4.x3, BARRAS4.y, 0]} segs={[{ v: mix(g1, g3, crece), color: ZONA_GRASA }, { v: mix(c1, c3, crece), color: CHO_C }]} alto={ALTO_BARRA * 0.7} />
        <group position={CURVA4}>
          <CurvaFatMax prog={1} ancho={2.1} alto={1.2} zonas={entre(b, 0.5, 0.6)} resalta={b > 0.6 ? 3 : 0} brilloPico={pico} cursor={b > 0.58 ? cursor : -1} />
        </group>
        <Polvo b={b} radio={6} color={GRASO} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [BARRAS4.x1, BARRAS4.y + ALTO_BARRA * 0.7 + 0.3, 0.3], t: "ZONAS 1–2", a: 0.04, z: 0.56, color: ZONA_C[0], tam: 38, anton: true },
          { p: [BARRAS4.x3, BARRAS4.y + ALTO_BARRA * 0.7 + 0.3, 0.3], t: "ZONA 3", a: 0.04, z: 0.56, color: K.lima, tam: 38, anton: true },
          ...[1, 2, 3, 4, 5].map((z) => ({ p: [xZona(z, 2.1), CURVA4[1] - 0.82, 0] as V3, t: `Z${z}`, a: 0.56, z: 1.2, color: ZONA_C[z - 1], tam: 34, anton: true })),
        ]}
      />
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: [BARRAS4.x3 + 0.22, BARRAS4.y + 0.08 + g3 / 2, 0.2], t: "Más grasa por minuto", a: 0.4, z: 0.56, o: [-100, -130], color: GRASO },
          { p: [CURVA4[0] + pp[0], CURVA4[1] + pp[1], 0], t: "FatMax", a: 0.84, z: 1.2, o: [120, 30], color: GRASO },
        ]}
      />
      <Destello b={b} en={[0.84]} color={GRASO} />
      <Dato b={b} a={0.22} z={1.2} t="60–70 %" sub="de tu VO₂máx · FatMax" color={K.lima} y={250} tam={110} />
    </AbsoluteFill>
  );
};

// 5 · Pulso: ≈ 80 % de la FC máxima (Swain: 70 % VO2máx ≈ 82 % FCmáx) ------------------------
const PECHO: V3 = [0.05, 1.36, 0.12];
const Pulso: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < 0.32;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [1.8, 1.3, 5.0], l: [0, 1.0, 0], fov: 38 },
          { b: 0.32, p: [0.25, 1.38, 1.0], l: PECHO, fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: 0.32, p: [0, 0.55, 5.4], l: [0, 0.3, 0], fov: 38 },
          { b: 1, p: [0.2, 0.5, 5.8], l: [0, 0.3, 0], fov: 38 },
        ],
        b,
      );
  const pulso = Math.pow(Math.max(0, Math.sin(b * 70)), 8);
  const v = 0.8 * entre(b, 0.45, 0.72);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {fuera ? (
          <>
            <Humano fase={b * 40} marcha={0.75} musculo={0.55} brilla={0.15} colorBrillo={K.lima} />
            <Corazon p={PECHO} escala={0.08} pulso={pulso} brillo={0.6} />
            <Piso color={K.lima} />
          </>
        ) : (
          <>
            <Corazon p={[0, 1.15, 0]} escala={0.42} pulso={pulso} brillo={0.4} />
            <group position={[0, -0.3, 0]} scale={1.05}>
              <MedidorFC v={v} banda={[0.76, 0.86]} on={entre(b, 0.7, 0.8)} />
            </group>
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[0.32]} color="#ffb3b3" />
      {!fuera ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [0.65, -0.48, 0.1], t: "FC máx", a: 0.4, z: 1.2, color: K.rojo, tam: 34, anton: true },
          ]}
        />
      ) : null}
      <Chip b={b} a={0.03} z={0.32} t="SIN LABORATORIO" x={540} y={330} color={K.lima} />
      <Dato b={b} a={0.68} z={1.2} t="≈ 80 %" sub="de tu FC máxima" color={K.rojo} y={250} tam={120} />
    </AbsoluteFill>
  );
};

// 6 · Zonas 4–5: el lactato se dispara, la grasa cae casi a cero; mandan los carbohidratos -----
const LACT_X = 1.85;
const LACT_ALTO = 2.2;
const UMBRAL = 0.4;
const ZonasAltas: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const viaje = b < 0.26;
  const t = lineal(b, 0, 0.26);
  const cam = viaje ? camViaje(t) : camara(CAM_INT.map((c, i) => ({ ...c, b: i === 0 ? 0.26 : 1 })), b);
  const sube = entre(b, 0.3, 0.6);
  const cae = entre(b, 0.45, 0.72);
  const [g3, c3] = GASTO.z3;
  const [ga, ca] = GASTO.alta;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={viaje ? (t > 0.72 ? [10, 34] : undefined) : [7, 22]}>
        {viaje ? (
          <Viaje t={t} b={b} ej="sprint" fase={b * 70} colorBrillo={K.rojo} />
        ) : (
          <>
            <InteriorCombustible b={b} grasa={mix(0.8, 0.05, cae)} cho={mix(0.4, 1, sube)} lactato={0.5 * sube} brillo={0.15 + 0.2 * sube} />
            <BarraApilada p={[0.75, -1.0, 0.3]} segs={[{ v: mix(g3, ga, cae), color: ZONA_GRASA }, { v: mix(c3, ca, cae), color: CHO_C }]} alto={ALTO_BARRA} r={0.2} />
            <group position={[LACT_X, -1.0, 0.3]}>
              <Columna p={[0, 0, 0]} nivel={mix(0.15, 0.95, sube)} color={LACTATO_C} alto={LACT_ALTO} r={0.15} />
              <mesh position={[0, 0.08 + LACT_ALTO * UMBRAL, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.22, 0.016, 8, 40]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[0.26]} />
      {!viaje ? (
        <>
          <Rotulos
            cam={cam}
            b={b}
            items={[
              { p: [LACT_X, -1.0 + LACT_ALTO + 0.3, 0.3], t: "Lactato", a: 0.3, z: 1.2, color: LACTATO_C, tam: 32 },
              { p: [LACT_X - 0.25, -1.0 + 0.08 + LACT_ALTO * UMBRAL, 0.3], t: "4 mmol/L", a: 0.36, z: 1.2, color: K.tinta, tam: 26, ancla: "der" },
              { p: [0.75, -1.0 + ALTO_BARRA + 0.32, 0.3], t: "Gasto", a: 0.3, z: 1.2, color: K.tinta, tam: 32 },
            ]}
          />
          <Etiquetas
            cam={cam}
            b={b}
            items={[
              { p: [GLUCOGENO[0], GLUCOGENO[1] - 0.15, 0.4], t: "Glucógeno", a: 0.3, z: 1.2, o: [30, 120], color: CHO_C },
              { p: [-1.8, 1.4, 0.6], t: "Grasa ≈ 0", a: 0.62, z: 1.2, o: [20, -150], color: GRASO },
            ]}
          />
        </>
      ) : null}
      <Dato b={b} a={0.03} z={1.2} t="ZONAS 4–5" sub="el lactato se dispara" color={K.rojo} y={250} tam={100} />
      <Chip b={b} a={0.74} z={1.2} t="MANDAN LOS CARBOHIDRATOS" x={540} y={1100} color={CHO_C} />
    </AbsoluteFill>
  );
};

// 7 · El FatMax depende de las mitocondrias y el entrenamiento, no de la grasa corporal -------
const FIB7 = [-0.62, 0.62];
const FIB_Y = -0.15;
const CUR_Y = 0.95;
const Mitocondrias: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.3, 0.6, 8.2], l: [0, 0.45, 0], fov: 38 },
      { b: 1, p: [-0.2, 0.55, 7.8], l: [0, 0.45, 0], fov: 38 },
    ],
    b,
  );
  const entrena = entre(b, 0.32, 0.62);
  const n2 = mix(4, 14, entrena);
  const pico2 = mix(0.4, 0.64, entrena);
  const pp1 = puntoFat(0.4, 0.4, 1.0, 0.6);
  const pp2 = puntoFat(pico2, pico2, 1.0, 0.6);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        {FIB7.map((x, i) => (
          <group key={i}>
            <group position={[x, FIB_Y, 0]} scale={0.42}>
              <FibraMitos n={i === 0 ? 4 : n2} brillo={i === 1 ? 0.3 * entrena : 0} />
            </group>
            <group position={[x, CUR_Y, 0]}>
              <CurvaFatMax prog={entre(b, 0.05, 0.25)} pico={i === 0 ? 0.4 : pico2} ancho={1.0} alto={0.6} brilloPico={entre(b, 0.2, 0.3)} />
            </group>
          </group>
        ))}
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [FIB7[0], FIB_Y + 0.6, 0.3], t: "Pocas mitocondrias", a: 0.08, z: 1.2, color: K.naranja, tam: 28 },
          { p: [FIB7[1], FIB_Y + 0.6, 0.3], t: "Muchas mitocondrias", a: 0.4, z: 1.2, color: K.naranja, tam: 28 },
          { p: [FIB7[0] + pp1[0], CUR_Y + pp1[1] + 0.2, 0], t: "FatMax", a: 0.25, z: 1.2, color: GRASO, tam: 28, anton: true },
          { p: [FIB7[1] + pp2[0], CUR_Y + pp2[1] + 0.2, 0], t: "FatMax →", a: 0.25, z: 1.2, color: GRASO, tam: 28, anton: true },
        ]}
      />
      <Chip b={b} a={0.03} z={0.34} t="CAMBIA EN CADA PERSONA" x={540} y={330} color={K.cian} />
      <Dato b={b} a={0.36} z={0.72} t="Tus mitocondrias" sub="y tu entrenamiento" color={K.naranja} y={250} tam={80} />
      <Dato b={b} a={0.72} z={1.2} t="No tu grasa corporal" color={K.rojo} y={270} tam={72} />
    </AbsoluteFill>
  );
};

// 8 · Balanza: el déficit calórico del día pesa más que la zona de entrenamiento ---------------
const Balanza: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.25, 1.5, 7.6], l: [0, 1.15, 0], fov: 38 },
      { b: 1, p: [-0.15, 1.45, 7.2], l: [0, 1.1, 0], fov: 38 },
    ],
    b,
  );
  const izq = entre(b, 0.05, 0.2);
  const der = entre(b, 0.3, 0.45);
  const ang = 0.26 * entre(b, 0.42, 0.6);
  const e = 0.72;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group scale={e}>
          <BalanzaPlatos
            ang={ang}
            izq={izq > 0 ? <Bloque p={[0, 0, 0]} tam={[0.42 * izq, 0.32 * izq, 0.42 * izq]} color={K.lima} /> : null}
            der={der > 0 ? <Bloque p={[0, 0, 0]} tam={[0.8 * der, 0.75 * der, 0.6 * der]} color={K.naranja} /> : null}
          />
        </group>
        <Piso r={1.3} color={K.naranja} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [-0.85 * e * 1.2, 2.0, 0.3], t: "Zona de entreno", a: 0.08, z: 1.2, color: K.lima, tam: 32 },
          { p: [0.85 * e * 1.2, 2.06, 0.3], t: "Déficit calórico", a: 0.32, z: 1.2, color: K.naranja, tam: 34 },
          { p: [0.85 * e * 1.2, 1.88, 0.3], t: "del día", a: 0.32, z: 1.2, color: K.naranja, tam: 30 },
        ]}
      />
      <Dato b={b} a={0.5} z={1.2} t="Lo que más pesa" sub="para bajar de peso" color={K.naranja} y={250} tam={96} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿En qué <span style={{ color: K.lima }}>zona</span> entrenas?</>}
    escribe="Entreno en…"
    ideas={["ZONA 2", "ZONA 3", "A TOPE"]}
  />
);

const T = [
  "¿Quieres quemar más grasa? Entonces, ¿caminas suave o corres a tope? La respuesta te va a sorprender.",
  "Según Francis Holway, hay una intensidad en la que quemas más grasa por minuto. Se llama **FatMax**.",
  "En el laboratorio se mide con una mascarilla: comparan el **oxígeno** que consumes con el **dióxido de carbono** que sueltas, y así saben qué combustible usas.",
  "En las zonas uno y dos, muy suaves, casi toda tu energía sale de la **grasa**, pero gastas **poquito** en total.",
  "En la zona tres, entre el **sesenta y el setenta por ciento** de tu capacidad máxima, quemas la mayor cantidad de **gramos de grasa** por minuto.",
  "Sin laboratorio, guíate por tu pulso: a esa intensidad, el corazón va más o menos al **ochenta por ciento** de su máximo.",
  "Si subes más, a las zonas cuatro y cinco, el lactato se dispara y la quema de grasa cae casi a **cero**: ahí mandan los **carbohidratos**.",
  "Ojo: el FatMax cambia en cada persona, y depende de tus **mitocondrias** y tu entrenamiento, no de cuánta grasa tienes.",
  "Y recuerda: para bajar de peso, lo que más pesa es tu **déficit calórico** del día, no solo la zona en la que entrenas.",
  "¿En qué zona entrenas tú? **Escríbelo en los comentarios**.",
];

const ESCENAS = [Gancho, Holway, Laboratorio, ZonasSuaves, Zona3, Pulso, ZonasAltas, Mitocondrias, Balanza, Final];

export const FATMAX: ShortDef = {
  id: "Short-Fatmax",
  titulo: "¿A qué intensidad quemas más grasa?",
  planos: ESCENAS.map((Escena, i) => ({ id: `fatmax-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
