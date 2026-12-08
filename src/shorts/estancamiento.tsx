// Short: ¿Por qué te estancas? Chocar contra el muro
// Fuentes: Holway, Nutrición sin dogmas, Tomo 1, 2.8 (supercompensación, Milón de Crotona), 2.10 (umbrales) y 2.11.5 (descarga).
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, entre, lineal, mix, PlanoDef, useBeat, V3 } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaComentarios } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { InteriorFibra, Pechuga, Plato } from "./modelos";
import { GLUC_C, GRANULOS, GranulosFibra } from "./modelos-agua";
import { Escalera, Luna } from "./modelos-calambres";
import { Cama, FibraMiofibrillas } from "./modelos-hipertrofia";
import { BarraCambio, CalendarioSemanas, LibroHolway } from "./modelos-principiante";
import { AtletaPesa, curlRep } from "./modelos-repeticiones";
import { Rotulos } from "./modelos-sueno";
import { Arroz, Tarjeta3D } from "./modelos-ventana";
import { Tache } from "./modelos-fructosa";
import {
  altoMuro,
  Banda,
  CICLO,
  CONTRA_MURO,
  Curva,
  FASES,
  GraficaSC,
  Milon,
  Muro,
  PLANO,
  puntoGrafica,
  SEM_CARGA,
  SemanasCarga,
  SOBRE,
  xSemana,
} from "./modelos-estancamiento";
import { camViaje, cortesViaje, Viaje } from "./viaje";

const ANCHO = 3.4;
const ALTO = 1.2;
const pG = (f: Curva, u: number): V3 => puntoGrafica(f, u, ANCHO, ALTO);
/** Cámara de frente a la gráfica (centrada un poco abajo). */
const camGraf = (b: number, a: number, z: number, dx = 0.5) =>
  camara(
    [
      { b: a, p: [dx, 0.1, 9.4], l: [0, -0.15, 0], fov: 38 },
      { b: z, p: [-dx, 0.1, 9.0], l: [0, -0.15, 0], fov: 38 },
    ],
    b,
  );

const bandasCiclo = (carga: number, recupera: number, supera: number): Banda[] => [
  { a: FASES.carga[0], z: FASES.carga[1], color: K.rojo, op: carga },
  { a: FASES.recupera[0], z: FASES.recupera[1], color: K.cian, op: recupera },
  { a: FASES.supera[0], z: FASES.supera[1], color: K.lima, op: supera },
];

/** Rótulos de las tres fases bajo/sobre la curva. */
const rotFases = (a: [number, number, number], z: number) => [
  { p: [pG(CICLO, 0.23)[0], -0.95, 0] as V3, t: "CARGA", a: a[0], z, color: K.rojo, tam: 34, anton: true },
  { p: [pG(CICLO, 0.46)[0], 0.32, 0] as V3, t: "RECUPERACIÓN", a: a[1], z, color: K.cian, tam: 30, anton: true },
  { p: [pG(CICLO, 0.72)[0] + 0.1, 0.86, 0] as V3, t: "SUPERCOMPENSACIÓN", a: a[2], z, color: K.lima, tam: 30, anton: true },
];

const rotBase = (a: number, z: number) => ({ p: [-ANCHO / 2 + 0.05, 0.16, 0] as V3, t: "TU NIVEL", a, z, color: K.tinta, tam: 28, ancla: "izq" as const });

// 0 · Gancho: misma mancuerna; la curva de progreso sube y choca contra un muro ------------------
const MURO_U = 0.665;
const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const graf = b >= 0.3;
  const k = curlRep(b, 0, 7);
  const prog = 0.63 * lineal(b, 0.32, 0.62);
  const golpe = Math.max(0, 1 - Math.abs(b - 0.62) * 12);
  const empuja = entre(b, 0.62, 1);
  const cam = graf
    ? camara(
        [
          { b: 0.3, p: [-1.6, 0.4, 10.6], l: [-0.1, -0.25, 0], fov: 38 },
          { b: 0.62, p: [-2.2, 0.4, 10.2], l: [0, -0.25, 0], fov: 38 },
          { b: 1, p: [-2.8, 0.4, 9.8], l: [0, -0.2, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: 0, p: [1.2, 1.3, 5.6], l: [0, 0.78, 0], fov: 36 },
          { b: 0.3, p: [-0.6, 1.2, 5.2], l: [0, 0.8, 0], fov: 36 },
        ],
        b,
      );
  const xm = pG(CONTRA_MURO, MURO_U)[0];
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {graf ? (
          <>
            <GraficaSC f={CONTRA_MURO} prog={prog + (b > 0.62 ? 0.008 * Math.sin(b * 120) : 0)} ancho={ANCHO} alto={ALTO} base={0} piso={-0.95} />
            <group position={[xm + 0.12, -0.95 * ALTO - 0.02, 0]} rotation={[0, Math.PI / 2 + 0.45, 0]}>
              <Muro filas={13} cols={5} tiembla={golpe + empuja * 0.3} golpe={golpe + empuja * 0.25} b={b} />
            </group>
          </>
        ) : (
          <AtletaPesa k={k} carga={0.3} brilla={0.15} colorBrillo={K.naranja} />
        )}
      </Escena3D>
      <Destello b={b} en={[0.3, 0.62]} color={K.naranja} />
      <Chip b={b} a={0.04} z={0.3} t="SIEMPRE LA MISMA MANCUERNA" x={540} y={1100} color={K.naranja} />
      {graf ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [-ANCHO / 2 - 0.1, 0.95, 0], t: "PROGRESO", a: 0.33, z: 1.1, color: K.lima, tam: 34, anton: true, ancla: "izq" },
            { p: [0, -0.95 * ALTO - 0.22, 0], t: "SEMANAS →", a: 0.36, z: 1.1, color: K.suave, tam: 30 },
            { p: [xm + 0.2, altoMuro(13) - 0.95 * ALTO + 0.25, 0], t: "MURO", a: 0.4, z: 0.6, color: K.naranja, tam: 50, anton: true },
          ]}
        />
      ) : null}
      <Titular b={b} a={0.6} z={1.1} y={250} tam={104} t={<>¿Llevas semanas <span style={{ color: K.naranja }}>sin progresar</span>?</>} />
    </AbsoluteFill>
  );
};

// 1 · Holway y el ciclo de supercompensación --------------------------------------------------
const Ciclo: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const libro = b < 0.42;
  const prog = lineal(b, 0.46, 0.95);
  const cam = libro
    ? camara(
        [
          { b: 0, p: [0.6, 0.1, 4.6], l: [0, -0.25, 0], fov: 38 },
          { b: 0.42, p: [-0.4, 0.0, 4.1], l: [0, -0.25, 0], fov: 38 },
        ],
        b,
      )
    : camGraf(b, 0.42, 1);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {libro ? (
          <group rotation={[0, 0.35 - b * 0.6, 0]}>
            <LibroHolway abre={0} brillo={entre(b, 0.15, 0.3)} />
          </group>
        ) : (
          <GraficaSC
            f={CICLO}
            prog={prog}
            ancho={ANCHO}
            alto={ALTO}
            bandas={bandasCiclo(entre(prog, 0.15, 0.3), entre(prog, 0.4, 0.55), entre(prog, 0.62, 0.78))}
          />
        )}
        {libro ? <Polvo b={b} radio={4} color="#fff3c4" /> : null}
      </Escena3D>
      <Destello b={b} en={[0.42]} />
      {libro ? <Chip b={b} a={0.03} z={0.42} t="FRANCIS HOLWAY" x={540} y={330} color={K.cian} /> : null}
      {!libro ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            rotBase(0.46, 1.1),
            ...rotFases([0.46 + 0.49 * 0.25, 0.46 + 0.49 * 0.48, 0.46 + 0.49 * 0.7], 1.1),
          ]}
        />
      ) : null}
      <Dato b={b} a={0.46} z={1.1} t="Supercompensación" sub="el ciclo que te hace progresar" color={K.lima} y={250} tam={86} />
    </AbsoluteFill>
  );
};

// 2 · Fase 1, carga: entrenas -> microrroturas -> glucógeno gastado -> por debajo de tu nivel --------
const CORTE2 = 0.38;
const GRAF2 = 0.76;
const Carga: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const t = lineal(b, 0, CORTE2);
  const fase = b < CORTE2 ? 0 : b < GRAF2 ? 1 : 2;
  const k = curlRep(b, 0, 6);
  const dano = entre(b, 0.42, 0.54);
  const gasta = entre(b, 0.54, 0.74);
  const prog = mix(FASES.carga[0], FASES.carga[1], entre(b, GRAF2 + 0.02, 0.97));
  const cam =
    fase === 0
      ? camViaje(t)
      : fase === 1
        ? camara(
            [
              { b: CORTE2, p: [0, 0.3, 10.5], l: [0, -0.9, 0], fov: 40 },
              { b: GRAF2, p: [0.7, 0.1, 9.0], l: [0, -0.7, 0], fov: 40 },
            ],
            b,
          )
        : camGraf(b, GRAF2, 1);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fase === 1 || t > 0.72 ? [8, 30] : undefined}>
        {fase === 0 ? <Viaje t={t} b={b} ej="curl" k={k} colorBrillo={K.rojo} interior={{ pcr: 0 }} /> : null}
        {fase === 1 ? (
          <>
            <InteriorFibra b={b} pcr={0} dano={dano} />
            <GranulosFibra b={b} carga={1 - gasta} agua={1 - gasta} />
            <Polvo b={b} radio={5} />
          </>
        ) : null}
        {fase === 2 ? <GraficaSC f={CICLO} prog={prog} ancho={ANCHO} alto={ALTO} bandas={bandasCiclo(1, 0, 0)} /> : null}
      </Escena3D>
      <Destello b={b} en={[...cortesViaje(0, CORTE2).slice(1), CORTE2, GRAF2]} color={K.rojo} />
      <Chip b={b} a={0.03} z={1.1} t="FASE 1 · CARGA" x={540} y={330} color={K.rojo} />
      {fase === 1 ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [-1.6, 1.2, 0.6], t: "Microrroturas", a: 0.44, z: 0.75, o: [-30, -150], color: K.amarillo },
            { p: GRANULOS[3], t: "Glucógeno gastado", a: 0.6, z: 0.75, o: [40, 140], color: GLUC_C },
          ]}
        />
      ) : null}
      {fase === 2 ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            rotBase(GRAF2, 1.1),
            { p: [pG(CICLO, 0.34)[0], -0.95, 0], t: "POR DEBAJO DE TU NIVEL", a: 0.88, z: 1.1, color: K.rojo, tam: 34, anton: true },
          ]}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// 3 · Fase 2, recuperación: la curva vuelve a la base; descanso + comida; fibra reparada y glucógeno recargado
const CAMA3: V3 = [-0.5, -0.7, -0.3];
const PLATO3: V3 = [0.6, -0.35, 0.5];
const Recuperacion: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fase = b < 0.27 ? 0 : b < 0.5 ? 1 : 2;
  const prog = mix(FASES.recupera[0], FASES.recupera[1], entre(b, 0.02, 0.25));
  const repara = entre(b, 0.53, 0.72);
  const recarga = entre(b, 0.7, 0.94);
  const cam =
    fase === 0
      ? camGraf(b, 0, 0.27)
      : fase === 1
        ? camara(
            [
              { b: 0.27, p: [0.4, 1.6, 5.8], l: [0.1, -0.35, 0], fov: 38 },
              { b: 0.5, p: [-0.4, 1.4, 5.5], l: [0.1, -0.35, 0], fov: 38 },
            ],
            b,
          )
        : camara(
            [
              { b: 0.5, p: [0.7, 0.1, 9.0], l: [0, -0.7, 0], fov: 40 },
              { b: 1, p: [-0.5, 0.2, 9.4], l: [0, -0.8, 0], fov: 40 },
            ],
            b,
          );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2} niebla={fase === 2 ? [8, 30] : undefined}>
        {fase === 0 ? <GraficaSC f={CICLO} prog={prog} ancho={ANCHO} alto={ALTO} bandas={bandasCiclo(0.35, 1, 0)} /> : null}
        {fase === 1 ? (
          <>
            <group position={CAMA3} scale={0.6}>
              <Cama />
            </group>
            <group position={[CAMA3[0] - 0.1, 0.75, -0.6]} scale={0.6}>
              <Luna />
            </group>
            <group position={PLATO3} rotation={[0, -0.3 + b * 0.6, 0]}>
              <Plato p={[0, 0, 0]} escala={1.2} />
              <Pechuga p={[-0.15, 0.08, 0.05]} escala={1.0} />
              <Arroz p={[0.25, 0.04, 0.05]} escala={1.0} />
            </group>
          </>
        ) : null}
        {fase === 2 ? (
          <>
            <InteriorFibra b={b} pcr={0} dano={1 - repara} brillo={0.25 * repara} />
            <GranulosFibra b={b} carga={recarga} agua={recarga} />
            <Polvo b={b} radio={5} color={K.cian} />
          </>
        ) : null}
      </Escena3D>
      <Destello b={b} en={[0.27, 0.5]} color={K.cian} />
      <Chip b={b} a={0.03} z={1.1} t="FASE 2 · RECUPERACIÓN" x={540} y={330} color={K.cian} />
      {fase === 0 ? <Rotulos cam={cam} b={b} items={[rotBase(0, 0.27), { p: [pG(CICLO, 0.58)[0], 0.4, 0], t: "VUELVES A TU NIVEL", a: 0.14, z: 0.27, color: K.cian, tam: 34, anton: true }]} /> : null}
      {fase === 1 ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [CAMA3[0], 0.25, 0], t: "DESCANSO", a: 0.29, z: 0.5, color: "#8fb6ff", tam: 52, anton: true },
            { p: [PLATO3[0], 0.25, PLATO3[2]], t: "COMIDA", a: 0.33, z: 0.5, color: K.lima, tam: 52, anton: true },
          ]}
        />
      ) : null}
      {fase === 2 ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [-1.6, 1.2, 0.6], t: "Fibras reparadas", a: 0.6, z: 1.1, o: [-30, -150], color: K.cian },
            { p: GRANULOS[3], t: "Glucógeno recargado", a: 0.8, z: 1.1, o: [40, 140], color: GLUC_C },
          ]}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// 4 · Fase 3, supercompensación: la curva sobrepasa la base; la fibra queda más gruesa ---------------
const Supercompensacion: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const graf = b < 0.52;
  const prog = mix(FASES.supera[0], FASES.supera[1], entre(b, 0.1, 0.42));
  const extra = entre(b, 0.36, 0.48);
  const crece = entre(b, 0.58, 0.9);
  const cam = graf
    ? camGraf(b, 0, 0.52)
    : camara(
        [
          { b: 0.52, p: [0, 5.2, 8.4], l: [0, -0.7, 0], fov: 38 },
          { b: 1, p: [1.6, 4.8, 8.2], l: [0, -0.7, 0], fov: 38 },
        ],
        b,
      );
  const pico = pG(CICLO, FASES.supera[1]);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {graf ? (
          <>
            <GraficaSC f={CICLO} prog={prog} ancho={ANCHO} alto={ALTO} bandas={bandasCiclo(0.3, 0.3, 1)} />
            <group position={[pico[0] + 0.22, 0, 0.05]}>
              <BarraCambio valor={pico[1] * extra} color={K.lima} ancho={0.12} />
            </group>
          </>
        ) : (
          <group rotation={[0, b * 0.8, 0]}>
            <FibraMiofibrillas crece={crece} brillo={0.3 * crece} />
            {/* tamaño anterior (referencia) */}
            <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.8, 0.018, 8, 64]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.8 * crece} />
            </mesh>
          </group>
        )}
        {!graf ? <Polvo b={b} radio={4} color={K.lima} /> : null}
      </Escena3D>
      <Destello b={b} en={[0.52]} color={K.lima} />
      <Chip b={b} a={0.03} z={1.1} t="FASE 3 · SUPERCOMPENSACIÓN" x={540} y={graf ? 330 : 1100} color={K.lima} />
      {graf ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            rotBase(0, 0.52),
            { p: [pico[0] - 0.1, pico[1] + 0.4, 0], t: "+ NIVEL", a: 0.4, z: 0.52, color: K.lima, tam: 44, anton: true },
          ]}
        />
      ) : (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: [0.8, 1.32, 0], t: "Antes", a: 0.66, z: 1.1, o: [60, -120], color: K.tinta },
            { p: [-1.0, 0.4, 0.4], t: "Fibra más gruesa", a: 0.74, z: 1.1, o: [-20, 200], color: K.lima },
          ]}
        />
      )}
      <Dato b={b} a={0.6} z={1.1} t="Más fuerte que antes" sub="si hay tiempo y comida suficiente" color={K.lima} y={250} tam={78} />
    </AbsoluteFill>
  );
};

// 5 · Misma carga siempre: sin reto, la curva ya no baja ni sube ---------------------------------
const MismaCarga: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const graf = b >= 0.42;
  const k = curlRep(b, 0, 7);
  const prog = lineal(b, 0.44, 0.9);
  const cam = graf
    ? camGraf(b, 0.42, 1)
    : camara(
        [
          { b: 0, p: [0.2, 1.3, 6.4], l: [0.45, 0.7, 0], fov: 38 },
          { b: 0.42, p: [-0.3, 1.2, 6.0], l: [0.45, 0.72, 0], fov: 38 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {graf ? (
          <>
            <GraficaSC f={PLANO} prog={prog} ancho={ANCHO} alto={ALTO} color={K.suave} />
            <Tache p={[pG(PLANO, 0.5)[0], 0.55, 0.1]} escala={1.6 * entre(b, 0.9, 0.96)} />
          </>
        ) : (
          <>
            <AtletaPesa k={k} carga={0.3} brilla={0.1} colorBrillo={K.suave} />
            <group position={[1.15, 1.15, -0.2]} scale={0.95}>
              <CalendarioSemanas semanas={4} marca={lineal(b, 0.04, 0.4)} color={K.suave} />
            </group>
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[0.42]} />
      <Chip b={b} a={0.05} z={0.42} t="MISMA CARGA, SEMANA TRAS SEMANA" x={540} y={1100} color={K.suave} />
      {graf ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            rotBase(0.44, 1.1),
            { p: [0, -0.6, 0], t: "NO BAJA · NO SUBE", a: 0.6, z: 1.1, color: K.suave, tam: 44, anton: true },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.66} z={1.1} t="Sin reto, no hay cambio" sub="no se rompe el equilibrio" color={K.naranja} y={250} tam={84} />
    </AbsoluteFill>
  );
};

// 6 · Milón de Crotona: el ternero crece hasta buey -> carga progresiva ---------------------------
const Milon6: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const crece = entre(b, 0.22, 0.78);
  const cam = camara(
    [
      { b: 0, p: [0.9, 1.5, 6.0], l: [0.35, 1.05, 0], fov: 38 },
      { b: 0.6, p: [-0.4, 1.4, 6.4], l: [0.35, 1.05, 0], fov: 38 },
      { b: 1, p: [-1.0, 1.4, 6.8], l: [0.35, 1.0, 0], fov: 38 },
    ],
    b,
  );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <Milon crece={crece} fuerza={crece} />
        <group position={[1.35, 0, 0.2]} scale={1.2}>
          <Escalera crece={entre(b, 0.25, 0.8)} />
        </group>
        <mesh position={[0, -0.03, 0]}>
          <cylinderGeometry args={[0.9, 0.95, 0.06, 40]} />
          <meshStandardMaterial color="#e8e0cc" roughness={0.7} />
        </mesh>
      </Escena3D>
      <Chip b={b} a={0.03} z={0.62} t="MILÓN DE CROTONA" x={540} y={330} color={K.amarillo} />
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [0.95, 1.75, 0], t: "TERNERO", a: 0.12, z: 0.4, color: K.amarillo, tam: 46, anton: true },
          { p: [1.05, 2.05, 0], t: "BUEY", a: 0.66, z: 1.1, color: K.amarillo, tam: 56, anton: true },
          { p: [1.35, -0.18, 0.2], t: "CARGA ↑", a: 0.4, z: 1.1, color: K.naranja, tam: 38, anton: true },
        ]}
      />
      <Dato b={b} a={0.66} z={1.1} t="Sobrecarga progresiva" sub="la carga crece contigo" color={K.amarillo} y={250} tam={84} />
    </AbsoluteFill>
  );
};

// 7 · El otro extremo: cargas sin recuperarse -> la curva baja en escalera ------------------------
const Sobreentreno: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const graf = b >= 0.3;
  const k = curlRep(b, 0, 10);
  const prog = lineal(b, 0.32, 0.82);
  const cam = graf
    ? camara(
        [
          { b: 0.3, p: [0.5, -0.2, 9.4], l: [0, -0.45, 0], fov: 38 },
          { b: 1, p: [-0.5, -0.2, 9.0], l: [0, -0.45, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: 0, p: [0.9, 1.3, 5.4], l: [0, 0.8, 0], fov: 36 },
          { b: 0.3, p: [-0.5, 1.2, 5.0], l: [0, 0.82, 0], fov: 36 },
        ],
        b,
      );
  const pulso = 0.5 + 0.5 * Math.sin(b * 40);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        {graf ? (
          <GraficaSC f={SOBRE} prog={prog} ancho={ANCHO} alto={0.95} piso={-1.45} color={K.rojo} />
        ) : (
          <AtletaPesa k={k} carga={0.42} brilla={0.4 + 0.4 * pulso} colorBrillo={K.rojo} />
        )}
      </Escena3D>
      <Destello b={b} en={[0.3]} color={K.rojo} />
      <Chip b={b} a={0.04} z={0.3} t="SIEMPRE AL MÁXIMO" x={540} y={1100} color={K.rojo} />
      {graf ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [-ANCHO / 2 + 0.05, 0.16, 0], t: "TU NIVEL", a: 0.32, z: 1.1, color: K.tinta, tam: 28, ancla: "izq" },
            { p: [0.6, 0.35, 0], t: "SIN TIEMPO PARA RECUPERARTE", a: 0.5, z: 1.1, color: K.rojo, tam: 32, anton: true },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.34} z={1.1} t="Sobreentrenamiento" sub="cargas demasiado seguidas" color={K.rojo} y={250} tam={84} />
      <Chip b={b} a={0.78} z={1.1} t="FATIGA" x={330} y={1100} color={K.naranja} />
      <Chip b={b} a={0.84} z={1.1} t="LESIONES" x={750} y={1100} color={K.rojo} />
    </AbsoluteFill>
  );
};

// 8 · Qué cambiar: carga poco a poco, dormir y comer, semana de descarga (3:1) ---------------------
const ST_A: V3 = [-4.2, 0, 0];
const ST_B: V3 = [0, 0, 0];
const ST_C: V3 = [4.2, 0, 0];
const QueCambiar: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const enfoca = (s: V3): V3 => [s[0], s[1] - 0.75, 0];
  const cam = camara(
    [
      { b: 0, p: [ST_A[0] + 0.3, 0.3, 9.2], l: enfoca(ST_A), fov: 38 },
      { b: 0.27, p: [ST_A[0] - 0.2, 0.3, 9.0], l: enfoca(ST_A), fov: 38 },
      { b: 0.33, p: [ST_B[0] + 0.3, 0.3, 9.2], l: enfoca(ST_B), fov: 38 },
      { b: 0.47, p: [ST_B[0] - 0.2, 0.3, 9.0], l: enfoca(ST_B), fov: 38 },
      { b: 0.53, p: [ST_C[0] + 0.3, 0.3, 9.8], l: enfoca(ST_C), fov: 38 },
      { b: 1, p: [ST_C[0] - 0.3, 0.3, 9.6], l: enfoca(ST_C), fov: 38 },
    ],
    b,
  );
  const desc = entre(b, 0.78, 0.9);
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo={K.fondo2}>
        <group position={ST_A}>
          <Tarjeta3D ancho={2.4} alto={2.6} color={K.naranja} brillo={0.4 + 0.4 * entre(b, 0.02, 0.12)} />
          <group position={[0, -0.95, 0.1]} scale={1.7}>
            <Escalera crece={entre(b, 0.04, 0.26)} />
          </group>
        </group>
        <group position={ST_B}>
          <Tarjeta3D ancho={2.4} alto={2.6} color={K.cian} brillo={0.4 + 0.4 * entre(b, 0.33, 0.42)} />
          <group position={[-0.25, -1.0, 0.2]} scale={0.55} rotation={[0.25, 0.3, 0]}>
            <Cama />
          </group>
          <group position={[0.65, -0.55, 0.45]} rotation={[0.5, 0, 0]}>
            <Plato p={[0, 0, 0]} escala={0.8} />
            <Pechuga p={[-0.1, 0.06, 0.03]} escala={0.7} />
            <Arroz p={[0.16, 0.03, 0.03]} escala={0.7} />
          </group>
        </group>
        <group position={ST_C}>
          <Tarjeta3D ancho={2.8} alto={2.6} color={K.lima} brillo={0.4 + 0.4 * entre(b, 0.53, 0.62)} />
          <group position={[0, -1.0, 0.15]} scale={1.05}>
            <SemanasCarga aparece={entre(b, 0.55, 0.85)} resalta={desc * (0.6 + 0.4 * Math.sin(b * 30))} />
          </group>
        </group>
      </Escena3D>
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [ST_A[0], 0.85, 0.1], t: <>SUBE LA CARGA<br />POCO A POCO</>, a: 0.03, z: 1.1, color: K.naranja, tam: 50, anton: true },
          { p: [ST_B[0], 0.85, 0.1], t: <>DUERME<br />Y COME</>, a: 0.33, z: 1.1, color: K.cian, tam: 58, anton: true },
          ...[0, 1, 2, 3].map((i) => ({
            p: [ST_C[0] + xSemana(i) * 1.05, -1.25, 0.2] as V3,
            t: `SEM ${i + 1}`,
            a: 0.56 + i * 0.075,
            z: 1.1,
            color: i === 3 ? K.cian : K.tinta,
            tam: 26,
          })),
          { p: [ST_C[0] + xSemana(3) * 1.05, -1.0 + SEM_CARGA[3] * 1.05 + 0.2, 0.2], t: "DESCARGA", a: 0.8, z: 1.1, color: K.cian, tam: 38, anton: true },
        ]}
      />
      <Chip b={b} a={0.6} z={1.1} t="MENOS PESO" x={540} y={480} color={K.cian} />
      <Dato b={b} a={0.56} z={1.1} t="3 : 1  o  4 : 1" sub="semanas de carga : semana de descarga" color={K.lima} y={250} tam={92} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaComentarios
    textos={textos}
    pregunta={<>¿Cuánto llevas <span style={{ color: K.lima }}>estancado</span>?</>}
    escribe="Llevo…"
    ideas={["UNAS SEMANAS", "MESES", "NO ME ESTANCO"]}
  />
);

const T = [
  "¿Llevas semanas sin progresar? Como si chocaras contra un **muro**. Vamos a ver qué pasa en tu cuerpo.",
  "Tu cuerpo funciona con un ciclo que Francis Holway explica muy bien: la **supercompensación**.",
  "Primero viene la **carga**: entrenas, se rompen fibras, se gasta el glucógeno, y quedas por debajo de tu nivel.",
  "Luego, la **recuperación**: con descanso y comida, reparas las fibras y recargas el glucógeno.",
  "Y si le das el tiempo justo, viene la **supercompensación**: tu cuerpo no solo se recupera, sube por encima de donde estaba.",
  "El problema: si tu entrenamiento siempre es igual, deja de ser un reto. Ya no rompe el equilibrio, y tu cuerpo **no tiene por qué cambiar**.",
  "Es la historia de **Milón de Crotona**: cargaba un ternero cada día, y como el animal crecía, la carga también. Así se hizo cada vez más fuerte.",
  "Pero cuidado con el otro extremo: si entrenas siempre al máximo sin recuperarte, también te estancas, y llegan la fatiga y las lesiones.",
  "Qué cambiar: sube la carga **poco a poco**, duerme y come suficiente, y cada tres o cuatro semanas programa una semana de **descarga**, con menos peso.",
  "Y recuerda: ningún suplemento compensa un entrenamiento que no te reta. ¿Cuánto llevas estancado? **Escríbelo en los comentarios**.",
];

const ESCENAS = [Gancho, Ciclo, Carga, Recuperacion, Supercompensacion, MismaCarga, Milon6, Sobreentreno, QueCambiar, Final];

export const ESTANCAMIENTO: ShortDef = {
  id: "Short-Estancamiento",
  titulo: "¿Por qué te estancas? Chocar contra el muro",
  planos: ESCENAS.map((Escena, i) => ({ id: `estancamiento-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
