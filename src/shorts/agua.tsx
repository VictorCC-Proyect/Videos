// Short: ¿Bajaste 2 kg en 3 días? No era grasa
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 1.5.3 (p. 30).
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, Cam, entre, lineal, mix, PlanoDef, useBeat, visible } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Glucogeno } from "../fisio/modelos/energia";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { ANTON, Chip, Dato, Destello, INTER, K, Sello, ShortDef, Titular } from "./marco";
import { AguaMol, Atleta, Bascula, InteriorFibra, Piso, Plato } from "./modelos";
import { Adipocito } from "./modelos-ayuno";
import { Tache } from "./modelos-fructosa";
import { CalendarioSemanas } from "./modelos-principiante";
import { Rotulos } from "./modelos-sueno";
import { Arroz, PanRebanada, Platano } from "./modelos-ventana";
import { AGUA_C, GLUC_C, Gota, GotasSalen, GranulosFibra, PilaPeso } from "./modelos-agua";
import { camViaje, cortesViaje, tramoViaje, Viaje } from "./viaje";

const GRASA_C = K.amarillo;

/** Lectura digital de la bascula (HTML, fija en pantalla). */
const Pantalla: React.FC<{ b: number; a: number; z: number; kg: number; arriba?: string; color?: string; y?: number }> = ({
  b,
  a,
  z,
  kg,
  arriba,
  color = K.lima,
  y = 1010,
}) => {
  const op = visible(b, a, z, 0.06);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: op }}>
      <div
        style={{
          background: "rgba(4,14,17,0.88)",
          border: `4px solid ${color}`,
          borderRadius: 26,
          padding: "8px 34px",
          display: "flex",
          alignItems: "center",
          gap: 26,
          boxShadow: `0 0 40px ${color}44`,
        }}
      >
        {arriba ? <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 40, color: K.tinta }}>{arriba}</div> : null}
        <div style={{ fontFamily: ANTON, fontSize: 92, lineHeight: 1.05, color, fontVariantNumeric: "tabular-nums" }}>{kg.toFixed(1)} kg</div>
      </div>
    </div>
  );
};

/** Camara del atleta completo sobre la bascula. */
const camAtleta = (b: number, a = 0, z = 1, desde = 1): Cam =>
  camara(
    [
      { b: a, p: [2.4 * desde, 1.3, 6.2], l: [0, 0.68, 0], fov: 36 },
      { b: z, p: [-2.0 * desde, 1.2, 5.8], l: [0, 0.7, 0], fov: 36 },
    ],
    b,
  );

const EnBascula: React.FC<{ brilla?: number; color?: string }> = ({ brilla = 0.15, color }) => (
  <>
    <group position={[0, 0.06, 0]}>
      <Atleta ej="parado" brilla={brilla} colorBrillo={color} />
    </group>
    <Bascula />
    <Piso color={K.cian} />
  </>
);

/** Camara dentro de la fibra (mismo encuadre que el final del viaje). */
const camFibra = (b: number, a: number, z: number): Cam =>
  camara(
    [
      { b: a, p: [0, 0.3, 10.5], l: [0, -0.9, 0], fov: 40 },
      { b: z, p: [0.6, 0.2, 9.4], l: [0, -0.9, 0], fov: 40 },
    ],
    b,
  );

// 0 · Gancho: -2 kg en 3 dias -------------------------------------------------------
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const k = lineal(b, 0.08, 0.5);
  const dia = 1 + Math.min(2, Math.floor(k * 2.999));
  const kg = mix(80, 78, entre(b, 0.08, 0.5));
  return (
    <AbsoluteFill>
      <Escena3D cam={camAtleta(b)}>
        <EnBascula />
      </Escena3D>
      <Titular b={b} a={0.02} z={1.2} y={270} tam={124} t={<>¿<span style={{ color: K.lima }}>−2 kg</span> en 3 días?</>} />
      <Pantalla b={b} a={0.04} z={1.2} kg={kg} arriba={`DÍA ${dia}`} />
      <Sello b={b} a={0.6} z={1.2} t="OJO" y={500} color={K.naranja} />
    </AbsoluteFill>
  );
};

// 1 · Viaje al musculo: glucogeno ---------------------------------------------------
const Musculo: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = lineal(b, 0, 0.6);
  const cam = camViaje(t);
  const dentro = tramoViaje(t) === 3;
  const aparece = entre(b, 0.45, 0.7);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={t > 0.72 ? [10, 34] : undefined}>
        <Viaje t={t} b={b} ej="parado" interior={{ pcr: 0 }} />
        {dentro ? <GranulosFibra b={b} carga={aparece} agua={0} /> : null}
      </Escena3D>
      <Destello b={b} en={cortesViaje(0, 0.6)} />
      <Chip b={b} a={0.05} z={0.17} t="MÚSCULO" x={540} y={330} color={K.rojo} />
      <Chip b={b} a={0.18} z={0.3} t="FIBRA MUSCULAR" x={540} y={330} color={K.rosa} />
      {dentro ? (
        <Etiquetas cam={cam} b={b} items={[{ p: [-1.2, 0.3, 1.0], t: "Glucógeno", a: 0.55, z: 1.2, o: [-60, -120], color: GLUC_C }]} />
      ) : null}
      <Dato b={b} a={0.62} z={1.2} t="Glucógeno" sub="= reserva de carbohidratos" color={GLUC_C} y={270} tam={110} />
    </AbsoluteFill>
  );
};

// 2 · Cada gramo de glucogeno arrastra ~3 g de agua -----------------------------------
const Proporcion: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const llega = entre(b, 0.1, 0.42);
  const separa = entre(b, 0.48, 0.62);
  const cam = camara(
    [
      { b: 0, p: [0, 0.2, 7.2], l: [0, -0.6, 0], fov: 40 },
      { b: 0.5, p: [0.25, 0.2, 9.2], l: [0.3, -0.6, 0], fov: 40 },
      { b: 1, p: [0.45, 0.3, 9.6], l: [0.35, -0.6, 0], fov: 40 },
    ],
    b,
  );
  const gx = mix(0, -0.55, separa);
  const gy = -0.1;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[6, 20]}>
        <group rotation={[0, b * 0.6 * (1 - separa), 0]} position={[gx, gy, 0]}>
          <Glucogeno p={[0, 0, 0]} escala={mix(3.6, 2.6, separa)} />
          {/* capa de agua que se pega al granulo */}
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const e = (i % 3) - 1;
            const r = mix(3.2, 0.9, llega) * mix(1, 0.72, separa);
            const q: [number, number, number] = [Math.cos(a) * r, Math.sin(a) * r * 0.8 + e * 0.15, Math.sin(a * 2) * 0.3 + e * 0.3];
            return <AguaMol key={i} p={q} escala={2.4 * mix(1, 0.8, separa)} op={mix(0.3, 1, llega)} />;
          })}
        </group>
        {[0, 1, 2].map((i) => {
          const k = entre(b, 0.55 + i * 0.05, 0.65 + i * 0.05);
          return k > 0 ? <Gota key={i} p={[0.7 + i * 0.45, gy - 0.2 + (1 - k) * 0.6, 0]} escala={1.15 * k} op={k} /> : null;
        })}
        <Polvo b={b} radio={4} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [gx, gy - 1.0, 0], t: "1 g", a: 0.58, z: 1.2, color: GLUC_C, tam: 80, anton: true },
          { p: [1.15, gy - 1.0, 0], t: "3 g", a: 0.66, z: 1.2, color: AGUA_C, tam: 80, anton: true },
          { p: [0.3, gy, 0.5], t: "≈", a: 0.62, z: 1.2, color: K.tinta, tam: 90, anton: true },
        ]}
      />
      <Etiquetas
        cam={cam}
        b={b}
        items={[
          { p: [0, gy + 0.9, 0.3], t: "Agua", a: 0.2, z: 0.48, o: [90, -90], color: AGUA_C },
          { p: [0, gy, 0.3], t: "Glucógeno", a: 0.08, z: 0.48, o: [-80, 150], color: GLUC_C },
        ]}
      />
      <Dato b={b} a={0.5} z={1.2} t="1 g glucógeno ≈ 3 g de agua" color={AGUA_C} y={270} tam={70} />
      <Chip b={b} a={0.72} z={1.2} t="HOLWAY · TOMO 1" x={540} y={470} color={K.lima} />
    </AbsoluteFill>
  );
};

// 3 · Keto: sin carbohidratos se gasta el glucogeno y se va el agua -----------------------
const Keto: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const corte = 0.42;
  const fuera = b < corte;
  const gasta = entre(b, 0.5, 0.82);
  const sale = entre(b, 0.6, 0.95);
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0, 2.7, 5.4], l: [0, -0.35, 0], fov: 38 },
          { b: corte, p: [0.6, 2.5, 5.0], l: [0, -0.35, 0], fov: 38 },
        ],
        b,
      )
    : camFibra(b, corte, 1);
  const tacha = entre(b, 0.15, 0.25);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={fuera ? undefined : [8, 30]}>
        {fuera ? (
          <group rotation={[0, -0.3 + b * 0.8, 0]}>
            <Plato p={[0, 0, 0]} escala={1.9} />
            <PanRebanada p={[-0.42, 0.04, 0.05]} escala={1.6} giro={0.3} />
            <Arroz p={[0.42, 0.04, 0.1]} escala={1.5} />
            {tacha > 0 ? (
              <>
                <Tache p={[-0.42, 0.35, 0.4]} escala={2.2 * tacha} />
                <Tache p={[0.42, 0.25, 0.5]} escala={2.2 * tacha} />
              </>
            ) : null}
          </group>
        ) : (
          <>
            <InteriorFibra b={b} pcr={0} />
            <GranulosFibra b={b} carga={1 - gasta} agua={1 - sale} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[corte]} />
      <Chip b={b} a={0.05} z={corte} t="KETO · SIN CARBOHIDRATOS" x={540} y={330} color={K.rojo} />
      {!fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [-1.2, 0.3, 1.0], t: "Glucógeno", a: 0.46, z: 0.8, o: [-60, -120], color: GLUC_C },
            { p: [2.6, -0.6, 1.2], t: "Agua sale", a: 0.72, z: 1.2, o: [-30, -150], color: AGUA_C },
          ]}
        />
      ) : null}
      <Dato
        b={b}
        a={0.58}
        z={1.2}
        t={<><span style={{ color: GLUC_C }}>− glucógeno</span> = <span style={{ color: AGUA_C }}>− agua</span></>}
        color={AGUA_C}
        y={270}
        tam={78}
      />
    </AbsoluteFill>
  );
};

// 4 · La bascula baja 1-2 kg: era agua ------------------------------------------------------
const Agua: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const kg = mix(80, 78, entre(b, 0.1, 0.55));
  const cam = camAtleta(b);
  const ad = [0.72, 1.05, 0.35] as [number, number, number];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <EnBascula brilla={0.35} color={K.cian} />
        <GotasSalen k={lineal(b, 0.05, 0.95)} n={14} />
        <Adipocito p={ad} r={0.26} gota={0.75} brillo={0.15 * entre(b, 0.6, 0.75)} />
      </Escena3D>
      <Etiquetas cam={cam} b={b} items={[{ p: ad, t: "Grasa: igual", a: 0.66, z: 1.2, o: [40, -110], color: GRASA_C }]} />
      <Dato b={b} a={0.12} z={0.6} t="−1 a −2 kg" sub="en pocos días" color={K.lima} y={270} tam={120} />
      <Dato
        b={b}
        a={0.6}
        z={1.2}
        t={<>No era grasa:<br />era <span style={{ color: AGUA_C }}>AGUA</span> 💧</>}
        color={AGUA_C}
        y={250}
        tam={104}
      />
      <Pantalla b={b} a={0.04} z={1.2} kg={kg} color={AGUA_C} />
    </AbsoluteFill>
  );
};

// 5 · 400 g de glucogeno + 1200 g de agua = 1.6 kg ---------------------------------------------
const Atleta400: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const g = entre(b, 0.15, 0.45);
  const w = entre(b, 0.55, 0.85);
  const cam = camara(
    [
      { b: 0, p: [0.7, 1.2, 7.6], l: [0.05, 0.75, 0], fov: 36 },
      { b: 1, p: [-0.5, 1.1, 7.2], l: [0.05, 0.75, 0], fov: 36 },
    ],
    b,
  );
  const px = 0.62;
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <group position={[-0.55, 0, 0]} rotation={[0, 0.2, 0]}>
          <Atleta ej="flex" k={0.6 + 0.4 * Math.sin(b * 6)} brilla={0.3 + 0.4 * g} colorBrillo={GLUC_C} />
        </group>
        <group position={[px, 0, 0]}>
          <PilaPeso gluc={0.4 * g} agua={1.2 * w} ancho={0.5} />
        </group>
        <Piso color={K.cian} r={1.6} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [px, 0.2, 0.3], t: "400 g", a: 0.3, z: 1.2, color: "#ffffff", tam: 40, anton: true },
          { p: [px, 0.41 + 0.6 * w, 0.3], t: "+1200 g", a: 0.62, z: 1.2, color: "#ffffff", tam: 44, anton: true },
        ]}
      />
      <Chip b={b} a={0.03} z={0.6} t="ATLETA CON GLUCÓGENO LLENO" x={540} y={330} color={GLUC_C} />
      <Dato b={b} a={0.78} z={1.2} t="= 1.6 kg" sub="400 g glucógeno + 1200 g agua" color={K.lima} y={250} tam={120} />
    </AbsoluteFill>
  );
};

// 6 · Vuelven los carbohidratos: vuelve el peso ------------------------------------------------
const Regresa: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const c1 = 0.28;
  const c2 = 0.58;
  const fase = b < c1 ? 0 : b < c2 ? 1 : 2;
  const llena = entre(b, c1 + 0.03, c2 - 0.08);
  const entra = entre(b, c1 + 0.08, c2 - 0.02);
  const cam =
    fase === 0
      ? camara(
          [
            { b: 0, p: [0, 2.7, 5.4], l: [0, -0.35, 0], fov: 38 },
            { b: c1, p: [-0.6, 2.5, 5.0], l: [0, -0.35, 0], fov: 38 },
          ],
          b,
        )
      : fase === 1
        ? camFibra(b, c1, c2)
        : camAtleta(b, c2, 1, -1);
  const kg = mix(78, 80, entre(b, c2 + 0.03, 0.85));
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={fase === 1 ? [8, 30] : undefined}>
        {fase === 0 ? (
          <group rotation={[0, 0.3 - b * 0.9, 0]}>
            <Plato p={[0, 0, 0]} escala={1.9} />
            <PanRebanada p={[-0.45, 0.04, 0.0]} escala={1.5} giro={0.3} />
            <Arroz p={[0.4, 0.04, -0.15]} escala={1.4} />
            <Platano p={[0.05, 0.08, 0.45]} escala={1.5} giro={0.2} />
          </group>
        ) : fase === 1 ? (
          <>
            <InteriorFibra b={b} pcr={0} />
            <GranulosFibra b={b} carga={llena} agua={entra} />
          </>
        ) : (
          <EnBascula />
        )}
      </Escena3D>
      <Destello b={b} en={[c1, c2]} />
      <Chip b={b} a={0.03} z={c1} t="VUELVES A COMER CARBOHIDRATOS" x={540} y={330} color={K.lima} />
      {fase === 1 ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [-1.2, 0.3, 1.0], t: "Glucógeno", a: c1 + 0.04, z: c2, o: [-60, -120], color: GLUC_C },
            { p: [1.4, -1.6, 1.0], t: "+ agua", a: c1 + 0.1, z: c2, o: [60, 120], color: AGUA_C },
          ]}
        />
      ) : null}
      {fase === 1 ? <Dato b={b} a={c1 + 0.02} z={c2} t="Vuelven glucógeno y agua" color={AGUA_C} y={270} tam={76} /> : null}
      <Pantalla b={b} a={c2} z={1.2} kg={kg} color={K.naranja} y={975} />
      <Dato b={b} a={c2 + 0.04} z={1.2} t="+2 kg en días" sub="glucógeno + agua" color={K.naranja} y={270} tam={100} />
      <Chip b={b} a={0.72} z={1.2} t="NO ES GRASA" x={540} y={1150} color={K.cian} />
    </AbsoluteFill>
  );
};

// 7 · Perder grasa: deficit sostenido durante semanas -----------------------------------------------
const Grasa: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const sem = lineal(b, 0.1, 0.95);
  const cam = camara(
    [
      { b: 0, p: [0, 0.1, 9.0], l: [0, -0.3, 0], fov: 40 },
      { b: 1, p: [0.5, 0.0, 8.6], l: [0, -0.3, 0], fov: 40 },
    ],
    b,
  );
  const gota = mix(0.82, 0.6, sem);
  const celdas: [number, number, number][] = [
    [-0.92, -0.35, 0],
    [0, -0.25, 0.1],
    [0.92, -0.35, 0],
    [-0.46, 0.25, -0.6],
    [0.46, 0.25, -0.6],
  ];
  const nSem = 1 + Math.min(5, Math.floor(sem * 5.999));
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[6, 20]}>
        {celdas.map((p, i) => (
          <Adipocito key={i} p={p} r={0.46 * mix(1, 0.88, sem)} gota={gota} brillo={0.05} />
        ))}
        <group position={[0, 1.15, -0.8]} scale={0.8}>
          <CalendarioSemanas semanas={6} marca={sem} color={K.lima} />
        </group>
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Rotulos cam={cam} b={b} items={[{ p: [0.55, 1.15, -0.8], t: `SEMANA ${nSem}`, a: 0.1, z: 1.2, color: K.lima, tam: 44, ancla: "izq", anton: true }]} />
      <Etiquetas cam={cam} b={b} items={[{ p: [-0.92, -0.35, 0.4], t: "Grasa (adipocito)", a: 0.04, z: 1.2, o: [60, 160], color: GRASA_C }]} />
      <Titular b={b} a={0.02} z={1.2} y={270} tam={110} t={<>Grasa real: <span style={{ color: K.naranja }}>lento</span></>} />
      <Chip b={b} a={0.45} z={1.2} t="DÉFICIT CALÓRICO · SEMANAS" x={540} y={1150} color={K.lima} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>Mándaselo a quien está en <span style={{ color: K.lima }}>keto</span></>}
    escribe="@"
    ideas={["@ MI AMIGO KETO", "YO LO VIVÍ", "NO SABÍA"]}
  />
);

const T = [
  "¿Bajaste dos kilos en tres días? Te tengo una mala noticia…",
  "Tu músculo guarda **glucógeno**: la reserva de carbohidratos que usas para entrenar.",
  "Pero el glucógeno no se guarda solo: cada gramo arrastra unos **tres gramos de agua**. Lo explica Francis Holway en su libro.",
  "Si dejas los carbohidratos, como en la dieta keto, tu cuerpo gasta ese glucógeno, y con él se va el **agua**.",
  "Por eso, en pocos días, la báscula puede bajar de **uno a dos kilos**. No era grasa: era **agua**.",
  "Y al revés: un atleta que carga cuatrocientos gramos de glucógeno guarda además **un kilo y doscientos gramos** de agua.",
  "Por eso, cuando vuelves a comer carbohidratos, ese peso regresa igual de rápido. No es que hayas engordado.",
  "Perder grasa de verdad es más lento: depende de un **déficit calórico** sostenido durante semanas.",
  "**Mándaselo** a quien está en dieta keto y cree que ya bajó dos kilos de grasa.",
];

const ESCENAS = [Gancho, Musculo, Proporcion, Keto, Agua, Atleta400, Regresa, Grasa, Final];

export const AGUA: ShortDef = {
  id: "Short-Agua",
  titulo: "¿Bajaste 2 kg en 3 días? No era grasa",
  planos: ESCENAS.map((Escena, i) => ({ id: `agua-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
