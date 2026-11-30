// Short: ¿Cuántas repeticiones son mejores para crecer?
// Fuentes: Schoenfeld et al. 2017 (J Strength Cond Res).
// Con series al fallo, cargas bajas (≤60 % 1RM) y altas (>60 % 1RM) dieron hipertrofia similar;
// la fuerza máxima (1RM) mejoró más con cargas altas. Cerca del fallo se reclutan también las unidades motoras grandes (tipo II).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, camara, entre, lineal, mix, PlanoDef, useBeat, V3 } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Escena3D } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Piso } from "./modelos";
import { F2_COL, F2Medula, F2Unidad } from "./modelos-fibras";
import { CorteHaz } from "./modelos-hipertrofia";
import { Aprox, Check } from "./modelos-mtor";
import { BarraEsfuerzo, HojaRutina } from "./modelos-respuesta";
import { AtletaPesa, curlRep, puntoRegla, Regla, repsHechas } from "./modelos-repeticiones";
import { Barra3D, Rotulos } from "./modelos-sueno";
import { Velocimetro } from "./modelos-calambres";

const PES = K.naranja; // carga pesada, pocas repeticiones
const LIG = K.cian; // carga ligera, muchas repeticiones
const CARGA_P = 0.4;
const CARGA_L = 0.2;
const add = (a: V3, z: V3): V3 => [a[0] + z[0], a[1] + z[1], a[2] + z[2]];

/** Dos atletas (ligero a la izquierda, pesado a la derecha). */
const XL = -0.62;
const XP = 0.62;

// 0 · Gancho: 3, 10 o 30 repeticiones ------------------------------------------------------------
const GRUPOS0 = [
  { x: -0.9, carga: 0.44, n: "3", vel: 2.2, c: PES, a: 0.04 },
  { x: 0, carga: 0.3, n: "10", vel: 4.5, c: K.lima, a: 0.13 },
  { x: 0.9, carga: 0.17, n: "30", vel: 9, c: LIG, a: 0.24 },
];
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.4, 1.4, 9.6], l: [0, 0.66, 0], fov: 38 },
      { b: 1, p: [-0.3, 1.35, 9.2], l: [0, 0.66, 0], fov: 38 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {GRUPOS0.map((g, i) => {
          const on = entre(b, g.a, g.a + 0.08);
          return (
            <group key={i} position={[g.x, 0, 0]} rotation={[0, -g.x * 0.12, 0]}>
              <AtletaPesa k={curlRep(b, 0, g.vel)} carga={g.carga} brilla={0.1 + 0.35 * on} colorBrillo={g.c} />
              <Piso r={0.4} color={g.c} brillo={0.2 + 0.4 * on} />
            </group>
          );
        })}
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={GRUPOS0.map((g) => ({
          p: [g.x, 2.14, 0] as V3,
          t: (
            <>
              {g.n}
              <span style={{ fontSize: 34, color: K.tinta }}> REPS</span>
            </>
          ),
          a: g.a,
          z: 1.1,
          color: g.c,
          tam: 100,
          anton: true,
        }))}
      />
      <Titular b={b} a={0.5} z={1.1} y={230} tam={104} color={K.lima} t={<>¿Cuál te hace<br />crecer más?</>} />
    </AbsoluteFill>
  );
};

// 1 · Metaanálisis: pesado/pocas vs ligero/muchas ---------------------------------------------------
const HOJAS: V3[] = [
  [-1.3, 2.4, -0.6],
  [1.4, 2.2, -0.4],
  [-1.1, 0.4, 0.5],
  [1.2, 0.5, 0.4],
  [0, -0.2, 0.8],
];
const Metaanalisis: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const junta = entre(b, 0.04, 0.24);
  const hojas = 1 - entre(b, 0.3, 0.38);
  const grupos = entre(b, 0.3, 0.4);
  const cam = camara(
    [
      { b: 0, p: [0.2, 1.4, 9.4], l: [0, 0.82, 0], fov: 38 },
      { b: 0.35, p: [0, 1.35, 9.2], l: [0, 0.82, 0], fov: 38 },
      { b: 1, p: [-0.4, 1.3, 8.9], l: [0, 0.82, 0], fov: 38 },
    ],
    b,
  );
  const C: V3 = [0, 1.05, 0.6];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {hojas > 0.01
          ? HOJAS.map((h, i) => {
              const p = add(h, [(C[0] - h[0]) * junta, (C[1] + i * 0.03 - h[1]) * junta, (C[2] - i * 0.02 - h[2]) * junta]);
              return (
                <group key={i} position={p} rotation={[0, 0, (1 - junta) * (i - 2) * 0.3 + (i - 2) * 0.05]} scale={0.7 * hojas}>
                  <HojaRutina color={i % 2 ? PES : LIG} marca={1} />
                </group>
              );
            })
          : null}
        {grupos > 0 ? (
          <>
            <group position={[XL, 0, 0]} scale={grupos}>
              <AtletaPesa k={curlRep(b, 0.36, 18)} carga={CARGA_L} brilla={0.25} colorBrillo={LIG} />
              <Piso r={0.45} color={LIG} brillo={0.35} />
            </group>
            <group position={[XP, 0, 0]} scale={grupos}>
              <AtletaPesa k={curlRep(b, 0.36, 6)} carga={CARGA_P} brilla={0.25} colorBrillo={PES} />
              <Piso r={0.45} color={PES} brillo={0.35} />
            </group>
          </>
        ) : null}
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [0, 0.48, 0.6], t: "varios estudios → un análisis", a: 0.08, z: 0.34, color: K.tinta, tam: 34 },
          { p: [XP, 2.5, 0], t: "PESADA", a: 0.38, z: 1.1, color: PES, tam: 50, anton: true },
          { p: [XP, 2.3, 0], t: "pocas reps", a: 0.4, z: 1.1, color: K.tinta, tam: 30 },
          { p: [XP, 2.14, 0], t: "> 60 % 1RM", a: 0.42, z: 1.1, color: K.suave, tam: 28 },
          { p: [XL, 2.5, 0], t: "LIGERA", a: 0.6, z: 1.1, color: LIG, tam: 50, anton: true },
          { p: [XL, 2.3, 0], t: "muchas reps", a: 0.62, z: 1.1, color: K.tinta, tam: 30 },
          { p: [XL, 2.14, 0], t: "≤ 60 % 1RM", a: 0.64, z: 1.1, color: K.suave, tam: 28 },
        ]}
      />
      <Dato b={b} a={0.02} z={1.1} t="METAANÁLISIS" sub="Brad Schoenfeld y col." color={K.lima} y={240} tam={100} />
      <Chip b={b} a={0.12} z={1.1} t="SCHOENFELD ET AL. 2017" x={540} y={1100} color={K.suave} />
    </AbsoluteFill>
  );
};

// 2 · Hasta el fallo en ambos grupos ---------------------------------------------------------------
const A2 = 0.08;
const SERIES = [
  { x: XL, carga: CARGA_L, vel: 19, n: 12, c: LIG },
  { x: XP, carga: CARGA_P, vel: 7, n: 4, c: PES },
];
const Fallo: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cam = camara(
    [
      { b: 0, p: [0.3, 1.4, 9.4], l: [0, 0.82, 0], fov: 38 },
      { b: 1, p: [-0.3, 1.35, 8.9], l: [0, 0.82, 0], fov: 38 },
    ],
    b,
  );
  const estado = SERIES.map((s) => {
    const fin = A2 + s.n / s.vel;
    const fallo = b >= fin;
    const k = fallo ? 0.42 + 0.04 * Math.sin(b * 140) : curlRep(b, A2, s.vel);
    const nivel = fallo ? 1 : Math.min(1, ((b - A2) * s.vel) / s.n) * 0.92;
    return { ...s, fin, fallo, k, nivel, reps: repsHechas(b, A2, s.vel, s.n) };
  });
  const tFallo = Math.max(...estado.map((e) => e.fin));
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {estado.map((s, i) => (
          <group key={i}>
            <group position={[s.x, 0, 0]}>
              <AtletaPesa k={s.k} carga={s.carga} brilla={s.fallo ? 0.6 : 0.15 + 0.3 * s.nivel} colorBrillo={s.fallo ? K.rojo : s.c} />
              <Piso r={0.45} color={s.fallo ? K.rojo : s.c} brillo={0.35} />
            </group>
            <group position={[s.x - 0.04, 2.14, 0]}>
              <BarraEsfuerzo nivel={s.nivel} ancho={0.72} />
            </group>
          </group>
        ))}
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={estado.map((s) => ({
          p: [s.x, 2.4, 0] as V3,
          t: s.fallo ? `${s.reps} · FALLO` : `${s.reps} REPS`,
          a: A2,
          z: 1.1,
          color: s.fallo ? K.rojo : s.c,
          tam: 46,
          anton: true,
        }))}
      />
      <Dato b={b} a={0.02} z={1.1} t="HASTA EL FALLO" sub="en los dos grupos" color={K.rojo} y={240} tam={100} />
      <Chip b={b} a={tFallo} z={1.1} t="AL FALLO O CERCA" x={540} y={1100} color={K.rojo} />
    </AbsoluteFill>
  );
};

// 3 · Mismo crecimiento: dos cortes del músculo que crecen igual ------------------------------------
const C_ESC = 0.45;
const CL: V3 = [-0.64, 0.95, 0];
const CP: V3 = [0.64, 0.95, 0];
const MismoCrece: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < 0.2;
  const crece = entre(b, 0.32, 0.72);
  const g = mix(1, 1.28, crece);
  const R0 = (0.8 + 0.2 * 0.75) * C_ESC;
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.2, 1.4, 10.2], l: [0, 0.75, 0], fov: 38 },
          { b: 0.2, p: [0.15, 1.4, 3.0], l: [0, 1.15, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: 0.2, p: [0.3, 1.1, 7.2], l: [0, 0.72, 0], fov: 38 },
          { b: 1, p: [-0.3, 1.05, 6.9], l: [0, 0.72, 0], fov: 38 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {fuera ? (
          <>
            <group position={[XL, 0, 0]}>
              <AtletaPesa k={curlRep(b, 0, 16)} carga={CARGA_L} brilla={0.2 + 2 * b} colorBrillo={LIG} />
              <Piso r={0.45} color={LIG} />
            </group>
            <group position={[XP, 0, 0]}>
              <AtletaPesa k={curlRep(b, 0, 7)} carga={CARGA_P} brilla={0.2 + 2 * b} colorBrillo={PES} />
              <Piso r={0.45} color={PES} />
            </group>
          </>
        ) : (
          <>
            {[
              { c: CL, s: "cl", r: 0.14 },
              { c: CP, s: "cp", r: -0.14 },
            ].map((x) => (
              <group key={x.s} position={x.c} rotation={[-0.2, x.r, 0]} scale={C_ESC}>
                <CorteHaz grosor={[g, g, g]} tipos={0.7} act={[0.3 * crece, 0.3 * crece, 0.3 * crece]} seed="rep" />
              </group>
            ))}
            {crece > 0.6 ? <Aprox p={[0, 0.95, 0.4]} escala={0.9 * entre(b, 0.66, 0.74)} color={K.lima} /> : null}
            <Polvo b={b} radio={4} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[0.2]} />
      {!fuera ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [CL[0], CL[1] + R0 * 1.28 + 0.16, 0], t: "LIGERA", a: 0.22, z: 1.1, color: LIG, tam: 48, anton: true },
            { p: [CP[0], CP[1] + R0 * 1.28 + 0.16, 0], t: "PESADA", a: 0.22, z: 1.1, color: PES, tam: 48, anton: true },
            { p: [CL[0], CL[1] - R0 * g - 0.14, 0.2], t: crece > 0.02 ? `+${Math.round(28 * crece)} %` : "corte del músculo", a: 0.22, z: 1.1, color: K.lima, tam: 40, anton: crece > 0.02 },
            { p: [CP[0], CP[1] - R0 * g - 0.14, 0.2], t: crece > 0.02 ? `+${Math.round(28 * crece)} %` : "corte del músculo", a: 0.22, z: 1.1, color: K.lima, tam: 40, anton: crece > 0.02 },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.5} z={1.1} t="MISMO CRECIMIENTO" sub="área del músculo · pocas o muchas reps" color={K.lima} y={240} tam={96} />
    </AbsoluteFill>
  );
};

// 4 · El esfuerzo recluta todas las fibras: I → IIa → IIx -----------------------------------------
const ORDEN = [
  { x: -1.15, c: F2_COL.I, tam: 0.11, n: 2, th: 0.16, t: "Lentas (I)", lbl: "#ff6b7a" },
  { x: 0, c: F2_COL.IIa, tam: 0.18, n: 3, th: 0.48, t: "Rápidas (IIa)", lbl: F2_COL.IIa },
  { x: 1.2, c: F2_COL.IIx, tam: 0.26, n: 3, th: 0.72, t: "Rápidas (IIx)", lbl: F2_COL.IIx },
];
const camUnidades = (b: number): Cam =>
  camara(
    [
      { b: 0.14, p: [0, 0.6, 13.4], l: [0, 0.2, 0], fov: 40 },
      { b: 1, p: [0.8, 0.7, 12.8], l: [0, 0.2, 0], fov: 40 },
    ],
    b,
  );
const Esfuerzo: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < 0.14;
  const rep = Math.min(10, Math.max(1, Math.floor(mix(1, 10.99, lineal(b, 0.14, 0.8)))));
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.5, 1.25, 5.4], l: [0, 0.9, 0], fov: 38 },
          { b: 0.14, p: [0.5, 1.4, 3.4], l: [0.12, 1.1, 0], fov: 38 },
        ],
        b,
      )
    : camUnidades(b);
  const nivel = lineal(b, 0.14, 0.8);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fuera ? undefined : [8, 24]}>
        {fuera ? (
          <>
            <AtletaPesa k={curlRep(b, 0, 14)} carga={0.3} brilla={0.25 + 2 * b} colorBrillo={K.amarillo} />
            <Piso />
          </>
        ) : (
          <>
            <F2Medula p={[0, 1.6, 0]} largo={4.6} r={0.42} brillo={nivel} />
            {ORDEN.map((u, i) => {
              const on = entre(b, u.th, u.th + 0.05);
              return (
                <F2Unidad
                  key={i}
                  p={[u.x, 1.55, 0]}
                  color={u.c}
                  tam={u.tam}
                  n={u.n}
                  sep={0.3}
                  ax={1.25}
                  act={on * 0.9}
                  pulso={on > 0.5 ? (b * 6 + i * 0.33) % 1 : -1}
                  rf={0.12}
                  alto={1.8}
                  seed={`o${i}`}
                />
              );
            })}
            <Polvo b={b} radio={6} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[0.14]} />
      {!fuera ? (
        <>
          <Rotulos
            cam={cam}
            b={b}
            items={[
              ...ORDEN.map((u) => ({ p: [u.x, -0.2, 0.3] as V3, t: u.t, a: u.th, z: 1.1, color: u.lbl, tam: 32, anton: true })),
              { p: [0, 2.4, 0], t: `REPETICIÓN ${rep}`, a: 0.15, z: 1.1, color: rep >= 8 ? K.amarillo : K.tinta, tam: 48, anton: true },
            ]}
          />
        </>
      ) : null}
      <Dato b={b} a={0.03} z={1.1} t={<>No es el número:<br />es el ESFUERZO 🔥</>} color={K.amarillo} y={225} tam={84} />
      <Chip b={b} a={0.7} z={1.1} t="ÚLTIMAS REPS: TODAS LAS FIBRAS" x={540} y={1100} color={K.amarillo} />
    </AbsoluteFill>
  );
};

// 5 · Fuerza máxima: el grupo pesado gana más 1RM ---------------------------------------------------
const Fuerza: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const sube = entre(b, 0.3, 0.7);
  const cam = camara(
    [
      { b: 0, p: [0.3, 1.4, 9.4], l: [0, 0.82, 0], fov: 38 },
      { b: 1, p: [-0.3, 1.35, 8.9], l: [0, 0.82, 0], fov: 38 },
    ],
    b,
  );
  const items = [
    { x: XL, carga: CARGA_L, vel: 14, c: LIG, v: mix(0.15, 0.5, sube), alto: mix(0.4, 0.62, sube) },
    { x: XP, carga: CARGA_P, vel: 5, c: PES, v: mix(0.15, 0.92, sube), alto: mix(0.4, 1.0, sube) },
  ];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {items.map((s, i) => (
          <group key={i}>
            <group position={[s.x, 0, 0]}>
              <AtletaPesa k={curlRep(b, 0, s.vel)} carga={s.carga} brilla={0.15 + (i ? 0.45 * sube : 0.1)} colorBrillo={s.c} />
              <Piso r={0.45} color={s.c} brillo={0.3 + (i ? 0.3 * sube : 0)} />
            </group>
            <group position={[s.x + (i ? 0.48 : -0.48), 0, 0.15]} scale={0.5}>
              <Barra3D valor={s.alto} color={s.c} alto={1.4} r={0.18} />
            </group>
            <group position={[s.x, 2.22, 0]} scale={0.46}>
              <Velocimetro v={s.v} />
            </group>
          </group>
        ))}
        {sube > 0.9 ? <Check p={[XP + 0.48, 1.05, 0.2]} escala={0.6 * entre(b, 0.72, 0.8)} color={PES} /> : null}
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [XL, 2.08, 0], t: "LIGERA", a: 0.04, z: 1.1, color: LIG, tam: 34, anton: true },
          { p: [XP, 2.08, 0], t: "PESADA", a: 0.04, z: 1.1, color: PES, tam: 34, anton: true },
          { p: [XL - 0.48, 1.1, 0.15], t: "1RM", a: 0.3, z: 1.1, color: K.tinta, tam: 32, anton: true },
          { p: [XP + 0.48, 1.1, 0.15], t: "1RM", a: 0.3, z: 1.1, color: K.tinta, tam: 32, anton: true },
        ]}
      />
      <Dato b={b} a={0.03} z={1.1} t="FUERZA MÁXIMA" sub="tu 1RM: el peso para 1 repetición" color={PES} y={240} tam={100} />
      <Chip b={b} a={0.6} z={1.1} t="FUERZA MÁXIMA = PESADO" x={540} y={1100} color={PES} />
    </AbsoluteFill>
  );
};

// 6 · Consejo: varios rangos (6–30) y terminar a 1–2 reps del fallo ---------------------------------
const REGLA: V3 = [0, 0.2, 0.3];
const MARCAS = [6, 10, 15, 20, 25, 30];
const Consejo: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const banda = entre(b, 0.12, 0.42);
  const tCursor = lineal(b, 0.2, 0.55);
  const cursor = 6 + 24 * (0.5 - 0.5 * Math.cos(tCursor * Math.PI * 3));
  const nivel = mix(0, 0.78, entre(b, 0.58, 0.82));
  const carga = mix(0.4, 0.17, (cursor - 6) / 24);
  const cam = camara(
    [
      { b: 0, p: [0.2, 1.3, 9.3], l: [0, 0.62, 0], fov: 38 },
      { b: 1, p: [-0.2, 1.25, 8.9], l: [0, 0.62, 0], fov: 38 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group position={[-0.78, 0.5, -0.3]} scale={0.78}>
          <AtletaPesa k={curlRep(b, 0, 10)} carga={carga} brilla={0.2 + 0.4 * entre(b, 0.6, 0.8)} colorBrillo={K.lima} />
          <Piso r={0.5} brillo={0.3} />
        </group>
        <group position={REGLA}>
          <Regla marcas={MARCAS} banda={banda} cursor={b > 0.2 && b < 0.58 ? cursor : null} />
        </group>
        <group position={[0.4, 1.3, 0.2]} scale={1.5}>
          <BarraEsfuerzo nivel={nivel} ancho={0.85} />
        </group>
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          ...MARCAS.map((v) => ({ p: puntoRegla(REGLA, v, -0.2), t: String(v), a: 0.1, z: 1.1, color: K.tinta, tam: 34, anton: true })),
          { p: [1.13, 1.62, 0.2], t: "FALLO", a: 0.58, z: 1.1, color: K.rojo, tam: 34, anton: true },
          { p: [0.4, 1.02, 0.2], t: "ESFUERZO", a: 0.58, z: 1.1, color: K.tinta, tam: 30, anton: true },
        ]}
      />
      <Dato b={b} a={0.03} z={0.56} t="DE 6 A 30 REPS" sub="usa varios rangos" color={K.lima} y={240} tam={100} />
      <Dato b={b} a={0.58} z={1.1} t="PARA A 1–2 DEL FALLO" sub="en cada serie" color={K.amarillo} y={240} tam={92} />
      <Chip b={b} a={0.78} z={1.1} t="1–2 REPS ANTES DEL FALLO" x={540} y={480} color={K.amarillo} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿Cuántas <span style={{ color: K.lima }}>repeticiones</span> haces?</>}
    escribe="Hago…"
    ideas={["3 A 6", "8 A 12", "15 O MÁS"]}
  />
);

const T = [
  "¿Tres, diez o treinta repeticiones? ¿Cuál te hace crecer más?",
  "Un metaanálisis de Brad Schoenfeld comparó cargas **pesadas**, con pocas repeticiones, contra cargas **ligeras**, con muchas.",
  "La condición: todas las series se hacían hasta el **fallo**, o hasta quedar muy cerca de él.",
  "¿El resultado? El músculo creció **igual** con pocas o con muchas repeticiones.",
  "La clave es el **esfuerzo**: en las últimas repeticiones se reclutan todas tus fibras, también las rápidas.",
  "Pero si buscas **fuerza máxima**, sí conviene entrenar pesado, con pocas repeticiones: ahí ganas más.",
  "Lo práctico: usa varios rangos, de seis a treinta repeticiones, y termina cada serie a una o dos del fallo.",
  "¿Cuántas repeticiones haces normalmente? **Escríbelo en los comentarios**.",
];

const ESCENAS = [Gancho, Metaanalisis, Fallo, MismoCrece, Esfuerzo, Fuerza, Consejo, Final];

export const REPETICIONES: ShortDef = {
  id: "Short-Repeticiones",
  titulo: "¿Cuántas repeticiones son mejores para crecer?",
  planos: ESCENAS.map((Escena, i) => ({ id: `repeticiones-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
