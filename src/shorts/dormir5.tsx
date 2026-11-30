// Short: ¿Qué pasa si duermes 5 horas y entrenas?
// Fuentes: Lamon et al. 2021 (Physiol Rep); Craven et al. 2022 (Sports Med).
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, entre, lineal, mix, mix3, PlanoDef, useBeat, V3 } from "../fisio/motor";
import { Polvo, rnd } from "../fisio/modelos/comun";
import { Esfera, Vaso } from "../fisio/modelos/energia";
import { CilindroX } from "../fisio/modelos/musculo";
import { Cerebro } from "../fisio/capitulos/cap6";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Atleta, Piso } from "./modelos";
import { FibraMiofibrillas, Filamento, H_ACTINA, H_MIOSINA, H_RIBO, Ribosoma } from "./modelos-hipertrofia";
import { CORT } from "./modelos-cortisol";
import { f2Polilinea } from "./modelos-fibras";
import { Luna as LunaC, Sol } from "./modelos-calambres";
import { Mancuerna } from "./modelos-ventana";
import { camViaje, cortesViaje, Viaje } from "./viaje";
import { Balanza, Barra3D, Celular, FASE_COL, FASE_NOMBRE, FASE_Y, GH_C, Hipnograma, Hipofisis, MolGH, RelojNoche, Rotulos } from "./modelos-sueno";
import { BRAZO5, CABEZA5, Dormitorio5, EnCama, GymNoche, Palomita, Zzz } from "./modelos-dormir5";

const NOCHE_F = "#0b1a33";
const TESTO = "#4f8dff";
const ROJO_M = "#ff5f6d";

/** Hora en texto (1.5 -> "1:30"). */
const hhmm = (h: number) => {
  const hh = Math.floor(((h % 24) + 24) % 24);
  const mm = Math.floor((h % 1) * 60);
  return `${hh}:${mm < 10 ? "0" : ""}${mm}`;
};

// 0 · Gancho: entrena duro de noche... y duerme solo 5 h ------------------------------------------
const CORTE0 = 0.34;
const RELOJ0: V3 = [1.0, 1.55, -1.1];
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const gym = b < CORTE0;
  const k = Math.sin(((b * 7) % 1) * Math.PI);
  const hora = 1 + 5 * lineal(b, 0.4, 0.72);
  const nota = entre(b, 0.76, 0.9);
  const cam = gym
    ? camara(
        [
          { b: 0, p: [0.9, 1.4, 6.6], l: [0.1, 0.75, 0], fov: 38 },
          { b: CORTE0, p: [0.5, 1.2, 5.2], l: [0.1, 0.8, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: CORTE0, p: [1.4, 2.4, 6.6], l: [0.4, 0.75, 0], fov: 38 },
          { b: 0.75, p: [1.1, 2.2, 6.0], l: [0.4, 0.85, 0], fov: 38 },
          { b: 1, p: [0.9, 2.0, 5.2], l: [0.35, 0.8, 0], fov: 38 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={gym ? "#1d2633" : NOCHE_F} luz={gym ? 0.9 : 0.65}>
        {gym ? (
          <>
            <GymNoche />
            <Atleta ej="curl" k={k} brilla={0.35 + 0.5 * k} colorBrillo={K.naranja} />
            <Piso color={K.naranja} />
          </>
        ) : (
          <>
            <Dormitorio5 />
            <EnCama b={b} manta={false} brilla={nota * (0.4 + 0.3 * Math.sin(b * 30) ** 2)} colorBrillo={ROJO_M} musculo={0.8} />
            <group position={[CABEZA5[0] - 0.1, CABEZA5[1] + 0.45, 0.22]} rotation={[0.5, 0.3, 1.2]} scale={1.6}>
              <Celular brillo={0.8 + 0.2 * Math.sin(b * 50)} />
            </group>
            <group position={RELOJ0} scale={0.55}>
              <RelojNoche hora={hora} color={hora >= 5.9 ? K.rojo : "#8fb6ff"} />
            </group>
          </>
        )}
      </Escena3D>
      {gym ? null : (
        <Rotulos
          cam={cam}
          b={b}
          items={[{ p: [RELOJ0[0], RELOJ0[1] - 0.52, RELOJ0[2]], t: hhmm(hora), a: CORTE0 + 0.02, z: 1.1, color: hora >= 5.9 ? K.rojo : "#8fb6ff", tam: 60, anton: true }]}
        />
      )}
      <Destello b={b} en={[CORTE0]} />
      <Titular b={b} a={0.02} z={CORTE0} y={270} tam={124} t="Entrenas duro" color={K.naranja} />
      <Chip b={b} a={0.08} z={CORTE0} t="23:00 · GYM" x={540} y={1100} color={K.naranja} />
      <Dato b={b} a={CORTE0 + 0.01} z={1.1} t="Duermes 1:00 → 6:00" color="#8fb6ff" y={250} tam={86} />
      <Chip b={b} a={0.56} z={1.1} t="SOLO 5 HORAS" x={540} y={1100} color={K.rojo} />
    </AbsoluteFill>
  );
};

// 1 · Mientras duermes: la fibra se repara y crece -------------------------------------------------
const T1_0 = 0.28;
const RIB1: V3[] = [
  [-1.35, 1.0, 0.9],
  [1.4, 0.2, 0.9],
  [-1.25, -0.9, 0.9],
  [1.3, -1.3, 0.6],
];
const Crece: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = lineal(b, 0, 0.42);
  const fibra = b >= 0.42;
  const crece = entre(b, 0.55, 0.95);
  const cam = !fibra
    ? t < T1_0
      ? camara(
          [
            { b: 0, p: [1.0, 2.0, 4.6], l: [0.2, 0.42, 0], fov: 38 },
            { b: 0.55, p: [0.8, 1.5, 2.6], l: [0.3, 0.6, 0.1], fov: 38 },
            { b: 0.8, p: [0.55, 1.1, 1.3], l: BRAZO5, fov: 38 },
            { b: 1, p: [0.4, 0.82, 0.55], l: BRAZO5, fov: 38 },
          ],
          t / T1_0,
        )
      : camViaje(t, [0, 0.3, 11])
    : camara(
        [
          { b: 0.42, p: [0.4, 2.6, 7.6], l: [0, -0.3, 0], fov: 40 },
          { b: 1, p: [-0.9, 2.9, 7.0], l: [0, -0.35, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={NOCHE_F} luz={0.8} niebla={!fibra && t > 0.72 ? [9, 30] : fibra ? [8, 22] : undefined}>
        {!fibra ? (
          t < T1_0 ? (
            <>
              <Dormitorio5 />
              <EnCama b={b} brilla={0.2 + 0.5 * entre(t, 0.1, 0.25)} colorBrillo={K.lima} />
              <Zzz b={b} p={CABEZA5} />
            </>
          ) : (
            <Viaje t={t} b={b} ej="parado" interior={{ pcr: 0, brillo: 0.35 }} />
          )
        ) : (
          <>
            <group position={[0, -0.9, 0]} scale={1.05}>
              <FibraMiofibrillas crece={crece} alto={2.8} brillo={0.3 * crece} />
            </group>
            {RIB1.map((p, i) => (
              <Ribosoma key={i} p={p} color={i % 2 ? H_MIOSINA : H_ACTINA} n={lineal(b, 0.45, 0.9) * 9} avance={b * 8} escala={0.9} giro={0.3 - i * 0.3} />
            ))}
            {Array.from({ length: 12 }).map((_, i) => {
              const a = 0.5 + (i % 6) * 0.07;
              const f = entre(b, a, a + 0.16);
              if (f <= 0 || f >= 1) return null;
              const ini = RIB1[i % 4];
              const fin: V3 = [(rnd(`c1x${i}`) - 0.5) * 1.2, 0.45, (rnd(`c1z${i}`) - 0.5) * 1.2];
              const p = mix3([ini[0], ini[1] + 0.5, ini[2]], fin, f);
              return <Filamento key={i} p={[p[0], p[1] + Math.sin(f * Math.PI) * 0.6, p[2]]} tipo={i % 2 ? "miosina" : "actina"} escala={1.2} giro={f * 3 + i} />;
            })}
            {Array.from({ length: 16 }).map((_, i) => {
              const f = (b * 0.8 + i / 16) % 1;
              const r = RIB1[i % 4];
              return <Esfera key={`aa${i}`} p={mix3([r[0] * 2.6, r[1] + (rnd(`a1y${i}`) - 0.5) * 2, 1.6], [r[0], r[1] + 0.1, r[2]], f)} r={0.06} color={[K.lima, K.cian, K.naranja, K.rosa][i % 4]} brillo={0.4} op={1 - f * 0.5} />;
            })}
            <Polvo b={b} radio={5} color="#9fb8ff" />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[...cortesViaje(0, 0.42), 0.42]} />
      {fibra ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: RIB1[0], t: "Ribosoma", a: 0.46, z: 1.1, o: [30, -120], color: H_RIBO },
            { p: [1.15, -1.3, 0.8], t: "Fibra: más miofibrillas", a: 0.62, z: 1.1, o: [-40, 110], color: K.lima },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.03} z={1.1} t={<>El músculo crece<br />cuando DUERMES 😴</>} color={K.lima} y={250} tam={88} />
      <Chip b={b} a={0.5} z={1.1} t="SÍNTESIS DE PROTEÍNA" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 2 · Sueno profundo -> hipofisis -> pulso de GH ----------------------------------------------------
const CORTE2 = 0.36;
const HIPO: V3 = [0, -0.86, 0.36];
const RUTA_GH: V3[] = [HIPO, [0.15, -1.25, 0.72], [0.15, -4.25, 0.72], [0, -4.75, 0.6]];
const HA2 = 12;
const HH2 = 1.3;
const HX = -1.3;
const HY = -1.0;
const Hormona: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < CORTE2;
  const m = 4 + 96 * lineal(b, 0.02, 0.3);
  const libera = entre(b, 0.42, 0.56);
  const llega = entre(b, 0.72, 0.92);
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.5, -0.8, 9.4], l: [0.15, -1.35, 0], fov: 40 },
          { b: CORTE2, p: [-0.1, -0.9, 8.8], l: [0.15, -1.35, 0], fov: 40 },
        ],
        b,
      )
    : camara(
        [
          { b: CORTE2, p: [6.4, -0.2, 3.8], l: [0, -0.7, 0.3], fov: 38 },
          { b: 0.6, p: [6.2, -1.2, 3.8], l: [0, -1.6, 0.3], fov: 38 },
          { b: 1, p: [6.8, -3.8, 4.2], l: [0, -4.5, 0.4], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={fuera ? NOCHE_F : "#141a3a"} luz={0.85}>
        {fuera ? (
          <>
            <group position={[HA2 / 2 + HX, HY, 0]}>
              <Hipnograma hasta={m} ancho={HA2} alto={HH2} resalta={m > 30 ? 2 : -1} fase={m > 30 ? "P" : null} />
            </group>
            <group position={[1.2, 0.75, -0.5]} scale={0.5}>
              <LunaC />
            </group>
            <Polvo b={b} radio={6} color="#9fb8ff" />
          </>
        ) : (
          <>
            <Cerebro op={1} />
            <group position={HIPO}>
              <Hipofisis brillo={libera + 0.3 * Math.sin(b * 30) ** 2 * libera} escala={1.1} />
            </group>
            <Vaso desde={[0, -1.25, 0.5]} hasta={[0, -4.4, 0.5]} t={b * 1.2} radio={0.16} />
            <group position={[0, -4.95, 0.5]} rotation={[0, Math.PI / 2, 0]}>
              <CilindroX radio={0.5} largo={3} x={1.5} color="#c03a46" estriado={6} emisivo={0.6 * llega} />
            </group>
            {Array.from({ length: 18 }).map((_, i) => {
              const a = 0.44 + i * 0.018;
              const f = entre(b, a, a + 0.3);
              if (f <= 0) return null;
              const p = f2Polilinea(RUTA_GH, Math.min(1, f));
              const fin: V3 = [(rnd(`g5x${i}`) - 0.5) * 0.5, -4.85 + (rnd(`g5y${i}`) - 0.5) * 0.3, 0.5 + (rnd(`g5z${i}`) - 0.5) * 2.4];
              const q = f >= 1 ? fin : f > 0.88 ? mix3(p as V3, fin, (f - 0.88) / 0.12) : (p as V3);
              return <MolGH key={i} p={[q[0] + Math.sin(i * 3 + b * 9) * 0.06, q[1], q[2]]} escala={1.5} giro={b * 6 + i} />;
            })}
            <Polvo b={b} radio={5} color="#9fb8ff" />
          </>
        )}
      </Escena3D>
      {fuera ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            ...(Object.keys(FASE_Y) as (keyof typeof FASE_Y)[]).map((f) => ({
              p: [HX, HY + (FASE_Y[f] / 3) * HH2 + 0.16, 0] as V3,
              t: FASE_NOMBRE[f],
              a: 0.02,
              z: 1.1,
              color: FASE_COL[f],
              ancla: "izq" as const,
              tam: f === "P" && m > 30 ? 40 : 28,
            })),
            { p: [HX + (50 / 480) * HA2, HY - 0.28, 0.2] as V3, t: "1.ª hora", a: 0.2, z: 1.1, color: FASE_COL.P, tam: 34 },
          ]}
        />
      ) : (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: HIPO, t: "Hipófisis", a: CORTE2 + 0.02, z: 0.7, o: [70, 110], color: GH_C },
            { p: [0, -2.6, 0.5], t: "GH a la sangre", a: 0.55, z: 1.1, o: [-60, -80], color: GH_C },
            { p: [0, -4.9, 1.6], t: "Músculo", a: 0.78, z: 1.1, o: [-60, 90], color: K.lima },
          ]}
        />
      )}
      <Destello b={b} en={[CORTE2]} />
      <Dato b={b} a={0.02} z={CORTE2 + 0.08} t="Sueño profundo" sub="el primero llega al inicio de la noche" color={FASE_COL.P} y={250} tam={96} />
      <Dato b={b} a={CORTE2 + 0.1} z={1.1} t="Pulso de GH" sub="hormona del crecimiento · el mayor del día" color={GH_C} y={250} tam={96} />
    </AbsoluteFill>
  );
};

// 3 · Una noche sin dormir: sintesis -18 % (Lamon 2021) ---------------------------------------------
const CORTE3 = 0.3;
const RIB3: V3 = [-0.75, 1.0, 0.3];
const Sintesis: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < CORTE3;
  const baja = entre(b, 0.5, 0.72);
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [1.6, 2.2, 5.8], l: [0.2, 0.55, 0], fov: 38 },
          { b: CORTE3, p: [1.2, 1.9, 4.4], l: [0.4, 0.6, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: CORTE3, p: [0.4, 1.6, 9.0], l: [0, 0.6, 0], fov: 38 },
          { b: 1, p: [-0.6, 1.5, 8.6], l: [0, 0.6, 0], fov: 38 },
        ],
        b,
      );
  const valor = mix(1, 0.82, baja);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={NOCHE_F} luz={fuera ? 0.6 : 0.9}>
        {fuera ? (
          <>
            <Dormitorio5 />
            <EnCama b={b * 0.3} manta={false} />
            <group position={[CABEZA5[0] - 0.1, CABEZA5[1] + 0.45, 0.22]} rotation={[0.5, 0.3, 1.2]} scale={1.6}>
              <Celular brillo={0.8 + 0.2 * Math.sin(b * 50)} />
            </group>
            <group position={RELOJ0} scale={0.5}>
              <RelojNoche hora={3 + 2 * b} color={K.rojo} />
            </group>
          </>
        ) : (
          <>
            <group position={[0.75, 0, 0]} scale={1.15}>
              <Barra3D valor={valor} color={K.lima} r={0.3} />
            </group>
            <Ribosoma p={RIB3} color={K.lima} n={mix(10, 6, baja) * lineal(b, CORTE3, 0.9)} avance={b * mix(8, 4, baja)} escala={1.3} />
            {Array.from({ length: 10 }).map((_, i) => {
              const f = (b * 1.2 + i / 10) % 1;
              const vis = i < mix(10, 8.2, baja);
              return vis ? <Esfera key={i} p={mix3([-2.6, 0.2 + (rnd(`s3${i}`) - 0.5) * 1.6, 0.6], [RIB3[0], RIB3[1], RIB3[2]], f)} r={0.07} color={[K.lima, K.cian, K.naranja, K.rosa][i % 4]} brillo={0.4} op={1 - f * 0.4} /> : null;
            })}
            <Piso color={K.lima} r={1.9} brillo={0.2} />
          </>
        )}
      </Escena3D>
      {fuera ? null : (
        <>
          <Rotulos
            cam={cam}
            b={b}
            items={[
              { p: [0.3, 0.08 + 1.4 * 1.15 * valor, 0.3] as V3, ancla: "der" as const, t: baja > 0.05 ? `−${Math.round(18 * baja)} %` : "100 %", a: CORTE3 + 0.02, z: 1.1, color: K.lima, tam: 64, anton: true },
              { p: [0.75, -0.3, 0.4] as V3, t: "Síntesis de proteína", a: CORTE3 + 0.02, z: 1.1, color: K.lima, tam: 32 },
            ]}
          />
          <Etiquetas cam={cam} b={b} items={[{ p: RIB3, t: "Ribosoma más lento", a: 0.6, z: 1.1, o: [60, -170], color: H_RIBO }]} />
        </>
      )}
      <Destello b={b} en={[CORTE3]} />
      <Titular b={b} a={0.02} z={CORTE3} y={270} tam={110} t="1 noche sin dormir" color={K.amarillo} />
      <Dato b={b} a={CORTE3 + 0.01} z={1.1} t="Síntesis −18 %" sub="Lamon et al. 2021" color={K.lima} y={250} tam={100} />
    </AbsoluteFill>
  );
};

// 4 · Cortisol +21 %, testosterona -24 %: la fibra pierde piezas -----------------------------------
const CORTE4 = 0.5;
const HORM: { x: number; color: string; nombre: string; v: number; a: number; txt: string }[] = [
  { x: -0.85, color: CORT, nombre: "Cortisol", v: 1.21, a: 0.06, txt: "+21 %" },
  { x: 0.85, color: TESTO, nombre: "Testosterona", v: 0.76, a: 0.26, txt: "−24 %" },
];
const FIB4: V3 = [0.8, -0.9, 0];
const Catabolico: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const barras = b < CORTE4;
  const rompe = entre(b, 0.56, 0.95);
  const inclina = entre(b, 0.55, 0.8);
  const cam = barras
    ? camara(
        [
          { b: 0, p: [0.4, 1.6, 10.4], l: [0, 0.75, 0], fov: 38 },
          { b: CORTE4, p: [-0.4, 1.6, 10.0], l: [0, 0.75, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: CORTE4, p: [0.2, 1.9, 7.6], l: [0, -0.1, 0], fov: 40 },
          { b: 1, p: [-0.5, 2.0, 7.0], l: [0, -0.1, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={barras ? NOCHE_F : "#2a1420"} luz={0.9} niebla={barras ? undefined : [9, 24]}>
        {barras ? (
          <>
            {HORM.map((o) => (
              <group key={o.nombre} position={[o.x, 0, 0]} scale={1.1}>
                <Barra3D valor={mix(1, o.v, entre(b, o.a, o.a + 0.12))} color={o.color} r={0.28} />
              </group>
            ))}
            <Piso color={K.cian} r={1.9} brillo={0.2} />
          </>
        ) : (
          <>
            <group position={[-0.85, -1.2, 0]} scale={0.62}>
              <Balanza inclina={mix(0, 1, inclina)} sintesis={mix(7, 4, inclina)} degrada={mix(7, 11, inclina)} />
            </group>
            <group position={FIB4} scale={[0.75 * mix(1, 0.88, rompe), 0.75, 0.75 * mix(1, 0.88, rompe)]}>
              <FibraMiofibrillas brillo={0.6 * rompe * (0.6 + 0.4 * Math.sin(b * 30))} />
            </group>
            <mesh position={FIB4}>
              <sphereGeometry args={[1.0, 24, 16]} />
              <meshBasicMaterial color={K.rojo} transparent opacity={0.1 * rompe} depthWrite={false} />
            </mesh>
            {/* piezas (actina/miosina) que salen de la fibra: degradacion */}
            {Array.from({ length: 12 }).map((_, i) => {
              const a = 0.56 + (i % 6) * 0.06;
              const f = entre(b, a, a + 0.25);
              if (f <= 0) return null;
              const ang = (i / 12) * Math.PI * 2;
              const ini: V3 = [FIB4[0] + Math.cos(ang) * 0.3, FIB4[1] + 0.7, Math.sin(ang) * 0.3];
              const fin: V3 = [FIB4[0] + Math.cos(ang) * 1.6, FIB4[1] + 1.3 + rnd(`f4${i}`) * 1.4, Math.sin(ang) * 1.6];
              const p = mix3(ini, fin, f);
              return <Filamento key={i} p={p} tipo={i % 2 ? "miosina" : "actina"} escala={1.1} giro={f * 4 + i} op={1 - f * 0.6} />;
            })}
            {Array.from({ length: 16 }).map((_, i) => {
              const f = entre(b, 0.62 + (i % 8) * 0.03, 0.9 + (i % 8) * 0.01);
              if (f <= 0) return null;
              const ang = i * 2.4;
              return <Esfera key={`r${i}`} p={[FIB4[0] + Math.cos(ang) * (0.4 + f * 1.4), FIB4[1] + 0.9 + f * 1.6 * rnd(`r4${i}`), Math.sin(ang) * (0.4 + f * 1.4)]} r={0.05} color={[K.lima, K.cian, K.naranja, K.rosa][i % 4]} brillo={0.4} op={1 - f * 0.5} />;
            })}
            <Polvo b={b} radio={5} color="#ffb0b8" />
          </>
        )}
      </Escena3D>
      {barras ? (
        <Rotulos
          cam={cam}
          b={b}
          items={HORM.flatMap((o) => [
            { p: [o.x, -0.3, 0.3] as V3, t: o.nombre, a: 0.02, z: 1.1, color: o.color, tam: 34 },
            { p: [o.x, 0.08 + 1.54 * o.v + 0.35, 0] as V3, t: o.txt, a: o.a + 0.1, z: 1.1, color: o.color, tam: 62, anton: true },
          ])}
        />
      ) : (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [FIB4[0], FIB4[1] + 1.6, 0.3], t: "La fibra pierde piezas", a: 0.68, z: 1.1, o: [-60, -150], color: "#ff9aa2" },
          ]}
        />
      )}
      <Destello b={b} en={[CORTE4]} />
      <Dato b={b} a={0.02} z={CORTE4} t="Cortisol ↑ · Testosterona ↓" sub="Lamon et al. 2021" color={CORT} y={250} tam={70} />
      <Chip b={b} a={0.6} z={1.1} t="DEGRADACIÓN ↑" x={540} y={1100} color={K.rojo} />
      <Dato b={b} a={CORTE4 + 0.01} z={1.1} t="Rompe músculo" sub="en vez de construirlo" color={K.rojo} y={250} tam={100} />
    </AbsoluteFill>
  );
};

// 5 · En el gym rindes menos: -7 % (Craven 2022) ------------------------------------------------------
const CORTE5 = 0.34;
const REND: { x: number; color: string; nombre: string; a: number }[] = [
  { x: -1.2, color: K.naranja, nombre: "Fuerza", a: 0.55 },
  { x: 0, color: K.amarillo, nombre: "Potencia", a: 0.66 },
  { x: 1.2, color: K.cian, nombre: "Resistencia", a: 0.77 },
];
const Rinde: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const gym = b < CORTE5;
  const k = Math.sin(((b * 4.5) % 1) * Math.PI) * mix(1, 0.6, entre(b, 0.1, 0.3));
  const cam = gym
    ? camara(
        [
          { b: 0, p: [0.9, 1.3, 6.2], l: [0.1, 0.72, 0], fov: 38 },
          { b: CORTE5, p: [0.4, 1.2, 5.0], l: [0.1, 0.8, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: CORTE5, p: [0.4, 1.9, 9.8], l: [0, 0.35, 0], fov: 38 },
          { b: 1, p: [-0.5, 1.8, 9.2], l: [0, 0.35, 0], fov: 38 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={gym ? "#1d2633" : NOCHE_F} luz={gym ? 0.85 : 0.9}>
        {gym ? (
          <>
            <GymNoche luz={0.7} />
            <Atleta ej="curl" k={k} musculo={0.75} brilla={0.25} colorBrillo="#8c939e" />
            <Piso color={K.rojo} />
          </>
        ) : (
          <>
            {REND.map((o) => (
              <group key={o.nombre} position={[o.x, 0, 0]}>
                <Barra3D valor={mix(1, 0.93, entre(b, o.a, o.a + 0.1))} color={o.color} r={0.26} />
              </group>
            ))}
            <Piso color={K.rojo} r={2.1} brillo={0.2} />
          </>
        )}
      </Escena3D>
      {gym ? null : (
        <Rotulos
          cam={cam}
          b={b}
          items={REND.flatMap((o) => [
            { p: [o.x, -0.3, 0.3] as V3, t: o.nombre, a: CORTE5 + 0.02, z: 1.1, color: o.color, tam: 32 },
            { p: [o.x, 0.08 + 1.4 * 0.93 + 0.32, 0] as V3, t: "↓", a: o.a + 0.06, z: 1.1, color: o.color, tam: 60, anton: true },
          ])}
        />
      )}
      <Destello b={b} en={[CORTE5]} />
      <Titular b={b} a={0.02} z={CORTE5} y={270} tam={120} t="Rindes menos" color={K.rojo} />
      <Chip b={b} a={0.08} z={CORTE5} t="DORMISTE ≤ 6 H" x={540} y={1100} color={K.rojo} />
      <Dato b={b} a={CORTE5 + 0.01} z={1.1} t="−7 % de rendimiento" sub="promedio · Craven et al. 2022" color={K.rojo} y={250} tam={88} />
    </AbsoluteFill>
  );
};

// 6 · 7-9 h; y si dormiste poco, entrena en la manana ------------------------------------------------
const CORTE6 = 0.5;
const Consejo: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const noche = b < CORTE6;
  const hora = 23 + 8 * lineal(b, 0.06, 0.38);
  const ok = entre(b, 0.36, 0.44);
  const k = Math.sin(((b * 4) % 1) * Math.PI);
  const sube = entre(b, CORTE6, 0.7);
  const cam = noche
    ? camara(
        [
          { b: 0, p: [0, 0.2, 7.0], l: [0, -0.55, 0], fov: 40 },
          { b: CORTE6, p: [0.4, 0.1, 6.4], l: [0, -0.55, 0], fov: 40 },
        ],
        b,
      )
    : camara(
        [
          { b: CORTE6, p: [1.0, 1.4, 6.8], l: [0.1, 0.8, 0], fov: 38 },
          { b: 1, p: [0.4, 1.3, 6.0], l: [0.1, 0.85, 0], fov: 38 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={noche ? NOCHE_F : "#4a6f9c"} luz={noche ? 0.85 : 1.2}>
        {noche ? (
          <>
            <group position={[0, 0.1, 0]} scale={1.5}>
              <RelojNoche hora={hora} color={ok > 0 ? K.lima : "#8fb6ff"} />
            </group>
            <group position={[0.95, 0.85, 0.3]} scale={ok * 1.2}>
              <Palomita />
            </group>
            <group position={[-1.1, 1.2, -0.5]} scale={0.5}>
              <LunaC />
            </group>
            <Polvo b={b} radio={5} color="#9fb8ff" />
          </>
        ) : (
          <>
            <mesh position={[0, 2, -2.2]}>
              <planeGeometry args={[16, 8]} />
              <meshStandardMaterial color="#7fb3e6" roughness={1} />
            </mesh>
            <group position={[-1.3, mix(0.6, 2.1, sube), -1.9]} scale={0.75}>
              <Sol giro={b * 2} />
            </group>
            <Atleta ej="curl" k={k} brilla={0.3 + 0.5 * k} colorBrillo={K.lima} />
            <Piso color={K.lima} />
            <Mancuerna p={[1.0, 0.12, 0.5]} escala={0.6} />
            <directionalLight position={[-3, 3, 2]} color="#ffe2a8" intensity={1.6 * sube} />
          </>
        )}
      </Escena3D>
      {noche ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[{ p: [0, -1.05, 0], t: hhmm(hora), a: 0.04, z: 1.1, color: ok > 0 ? K.lima : "#8fb6ff", tam: 64, anton: true }]}
        />
      ) : null}
      <Destello b={b} en={[CORTE6]} color="#ffe9a8" />
      <Dato b={b} a={0.03} z={CORTE6} t="7–9 horas" sub="lo ideal" color={K.lima} y={250} tam={110} />
      <Chip b={b} a={0.4} z={CORTE6} t="✓ SUEÑO COMPLETO" x={540} y={1100} color={K.lima} />
      <Titular b={b} a={CORTE6 + 0.01} z={1.1} y={270} tam={110} t="Entrena en la mañana" color={K.amarillo} />
      <Chip b={b} a={0.66} z={1.1} t="SI DORMISTE POCO: ENTRENA EN LA MAÑANA" x={540} y={1100} color={K.amarillo} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿Cuántas <span style={{ color: K.lima }}>horas</span> duermes?</>}
    escribe="Duermo…"
    ideas={["MENOS DE 6", "6 A 7", "8 O MÁS"]}
  />
);

const T = [
  "Entrenas duro, pero duermes cinco horas… y tu músculo lo nota.",
  "Mientras duermes es cuando tu músculo se **repara** y **crece**: ahí continúa la síntesis de proteína que activaste al entrenar.",
  "En el sueño profundo sale el pulso más grande del día de **hormona del crecimiento**.",
  "Con una sola noche sin dormir, la síntesis de proteína bajó un **dieciocho por ciento**.",
  "Además subió el **cortisol** y bajó la **testosterona**: un ambiente que rompe músculo en vez de construirlo.",
  "Y en el gym rindes menos: dormir poco bajó el rendimiento en promedio un **siete por ciento**, en fuerza, potencia y resistencia.",
  "Lo ideal es dormir de **siete a nueve horas**. Y si un día no puedes, entrena por la **mañana**: ahí el efecto es menor.",
  "¿Cuántas horas duermes tú? **Escríbelo en los comentarios**.",
];

const ESCENAS = [Gancho, Crece, Hormona, Sintesis, Catabolico, Rinde, Consejo, Final];

export const DORMIR5: ShortDef = {
  id: "Short-Dormir5",
  titulo: "¿Qué pasa si duermes 5 horas y entrenas?",
  planos: ESCENAS.map((Escena, i) => ({ id: `dormir5-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
