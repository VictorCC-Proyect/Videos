// Modelos 3D del short "¿Phelps nació con el cuerpo perfecto para nadar?":
// nadador estilizado (sin rasgos faciales) con proporciones parametrizables (estatura, envergadura,
// largo de piernas, tamaño de pie) y poses (de pie, brazos en cruz, crol), alberca con superficie
// de agua animada, salpicaduras, burbujas, aleta (metáfora), guías de medida y podio genérico.
import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { rnd } from "../fisio/modelos/comun";
import { C } from "../fisio/tema";
import { K } from "./marco";

const TAU = Math.PI * 2;
const cl = (v: number) => Math.min(1, Math.max(0, v));

// ---- Nadador ---------------------------------------------------------------------------

export type Proporciones = {
  est?: number; // estatura (m)
  env?: number; // envergadura (m), punta a punta de los dedos
  piernas?: number; // altura de la cadera / estatura
  pie?: number; // factor del largo del pie (1 = promedio)
};

export type PoseNad = {
  hombroD?: [number, number, number];
  hombroI?: [number, number, number];
  codoD?: number;
  codoI?: number;
  caderaD?: [number, number, number];
  caderaI?: [number, number, number];
  rodillaD?: number;
  rodillaI?: number;
  tobillo?: number; // flexion plantar (positivo = punta hacia abajo)
};

export const PROM: Required<Proporciones> = { est: 1.93, env: 1.93, piernas: 0.52, pie: 1 };
export const NADADOR: Required<Proporciones> = { est: 1.93, env: 2.01, piernas: 0.475, pie: 1.25 };

/** Medidas en metros (pies en y = 0, de frente a +Z). */
export const nadMedidas = (p: Proporciones = {}) => {
  const q = { ...PROM, ...p };
  const pieH = 0.07;
  const cadera = q.est * q.piernas;
  const muslo = (cadera - pieH) * 0.52;
  const pierna = (cadera - pieH) * 0.48;
  const hombroY = q.est - 0.29;
  const torso = hombroY - cadera;
  const ancho = 0.2;
  const brazoL = q.env / 2 - ancho;
  return {
    ...q,
    pieH,
    cadera,
    muslo,
    pierna,
    hombroY,
    torso,
    ancho,
    brazoL,
    brazo: brazoL * 0.42,
    antebrazo: brazoL * 0.33,
    mano: brazoL * 0.25,
    pieL: 0.26 * q.pie,
    cabezaY: q.est - 0.125,
  };
};

export const POSE_PARADO: PoseNad = { hombroD: [0, 0, 0.12], hombroI: [0, 0, 0.12], codoD: -0.12, codoI: -0.12, caderaD: [0, 0, 0.03], caderaI: [0, 0, 0.03] };

/** Brazos en cruz (k 0..1) para medir la envergadura. */
export const poseCruz = (k: number): PoseNad => ({
  hombroD: [0, 0, 0.12 + (Math.PI / 2 - 0.12) * k],
  hombroI: [0, 0, 0.12 + (Math.PI / 2 - 0.12) * k],
  codoD: -0.12 * (1 - k),
  codoI: -0.12 * (1 - k),
  caderaD: [0, 0, 0.03 + 0.05 * k],
  caderaI: [0, 0, 0.03 + 0.05 * k],
});

/** Crol: brazada continua (fase en radianes) + patada de 6 tiempos. */
export const poseCrol = (fase: number, patada = 1): PoseNad => {
  const brazo = (f: number) => {
    const u = ((f % TAU) + TAU) % TAU; // 0 = arriba de la cabeza (entrada)
    const a = -Math.PI + u;
    const recobro = u > Math.PI ? Math.sin(u - Math.PI) : 0;
    return { a, codo: -0.25 - 1.1 * recobro, abre: 0.12 + 0.25 * recobro };
  };
  const d = brazo(fase);
  const i = brazo(fase + Math.PI);
  const k = (s: number) => Math.sin(fase * 3 + s) * 0.32 * patada;
  const r = (s: number) => Math.max(0, Math.sin(fase * 3 + s + 0.9)) * 0.45 * patada;
  return {
    hombroD: [d.a, 0, d.abre],
    hombroI: [i.a, 0, i.abre],
    codoD: d.codo,
    codoI: i.codo,
    caderaD: [k(0), 0, 0.04],
    caderaI: [k(Math.PI), 0, 0.04],
    rodillaD: r(0),
    rodillaI: r(Math.PI),
    tobillo: 1.2 + 0.25 * Math.sin(fase * 3 + 0.5),
  };
};

type Mat = { musculo: number; brilla: number; colorBrillo: string; tono: string };

const Piel: React.FC<Mat & { op?: number; brillaExtra?: number }> = ({ musculo, brilla, colorBrillo, tono, op = 0.8, brillaExtra = 0 }) => (
  <meshPhysicalMaterial
    color={tono}
    emissive={colorBrillo}
    emissiveIntensity={(brilla + brillaExtra) * 0.7}
    transparent
    opacity={musculo * op}
    roughness={0.45}
    clearcoat={0.4}
    depthWrite={false}
  />
);

const Seg: React.FC<
  Mat & { largo: number; r: number; hueso: number; rot?: [number, number, number]; pos?: V3; extra?: number; children?: React.ReactNode }
> = ({ largo, r, hueso, rot = [0, 0, 0], pos = [0, 0, 0], extra = 0, children, ...m }) => (
  <group position={pos} rotation={rot}>
    <mesh position={[0, -largo / 2, 0]}>
      <cylinderGeometry args={[hueso, hueso * 0.9, largo * 0.92, 10]} />
      <meshStandardMaterial color={C.hueso} roughness={0.55} />
    </mesh>
    <mesh position={[0, -largo * 0.04, 0]}>
      <sphereGeometry args={[hueso * 1.6, 14, 10]} />
      <meshStandardMaterial color={C.hueso} roughness={0.55} />
    </mesh>
    <mesh position={[0, -largo / 2, 0]} scale={[1, 1, 0.9]}>
      <capsuleGeometry args={[r, Math.max(0.01, largo - r * 1.4), 8, 18]} />
      <Piel {...m} brillaExtra={extra} />
    </mesh>
    <group position={[0, -largo, 0]}>{children}</group>
  </group>
);

/**
 * Nadador estilizado (mismo look que CuerpoSoma: hueso blanco dentro de músculo rojo translúcido),
 * cabeza lisa con gorra, sin rasgos faciales. Proporciones en metros. De frente a +Z, pies en y = 0.
 * resalta: brillo extra en "torso" | "piernas" | "brazos" | "pies".
 */
export const Nadador: React.FC<
  Proporciones & {
    pose?: PoseNad;
    musculo?: number;
    brilla?: number;
    colorBrillo?: string;
    tono?: string;
    gorra?: string | null;
    aleta?: number;
    resalta?: { torso?: number; piernas?: number; brazos?: number; pies?: number };
  }
> = ({ pose = POSE_PARADO, musculo = 0.85, brilla = 0, colorBrillo = C.musculoClaro, tono = C.musculo, gorra = K.cian, aleta = 0, resalta = {}, ...prop }) => {
  const m = nadMedidas(prop);
  const mat: Mat = { musculo, brilla, colorBrillo, tono };
  const rt = resalta.torso ?? 0;
  const rp = resalta.piernas ?? 0;
  const rb = resalta.brazos ?? 0;
  const rf = resalta.pies ?? 0;
  const yPecho = m.cadera + m.torso * 0.66;
  const yVientre = m.cadera + m.torso * 0.28;
  return (
    <group>
      {/* cabeza lisa + gorra */}
      <mesh position={[0, m.cabezaY, 0]}>
        <sphereGeometry args={[0.095, 24, 18]} />
        <meshStandardMaterial color={C.hueso} roughness={0.5} />
      </mesh>
      <mesh position={[0, m.cabezaY, 0.005]} scale={[1, 1.12, 1.06]}>
        <sphereGeometry args={[0.112, 28, 20]} />
        <Piel {...mat} op={0.75} />
      </mesh>
      {gorra ? (
        <mesh position={[0, m.cabezaY + 0.012, -0.004]} scale={[1.04, 1.12, 1.1]} rotation={[-0.35, 0, 0]}>
          <sphereGeometry args={[0.114, 28, 16, 0, TAU, 0, Math.PI * 0.52]} />
          <meshPhysicalMaterial color={gorra} roughness={0.25} clearcoat={0.9} />
        </mesh>
      ) : null}
      {/* cuello */}
      <mesh position={[0, m.hombroY + 0.07, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 0.13, 14]} />
        <Piel {...mat} />
      </mesh>
      {/* columna, costillas y pelvis */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={i} position={[0, m.cadera + 0.04 + (i * (m.torso - 0.06)) / 13, -0.035]}>
          <cylinderGeometry args={[0.021, 0.021, 0.028, 10]} />
          <meshStandardMaterial color={C.hueso} />
        </mesh>
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0, m.hombroY - 0.07 - i * m.torso * 0.075, 0]} rotation={[Math.PI / 2 + 0.25, 0, 0]} scale={[1.05, 0.75, 1]}>
          <torusGeometry args={[0.12 - Math.abs(i - 3) * 0.006, 0.008, 6, 26]} />
          <meshStandardMaterial color={C.hueso} />
        </mesh>
      ))}
      <mesh position={[0, m.cadera + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]}>
        <torusGeometry args={[0.1, 0.03, 10, 24]} />
        <meshStandardMaterial color={C.hueso} />
      </mesh>
      {/* torax en V y abdomen */}
      <mesh position={[0, yPecho, 0]} scale={[0.215, m.torso * 0.42, 0.125]}>
        <sphereGeometry args={[1, 32, 24]} />
        <Piel {...mat} op={0.75} brillaExtra={rt} />
      </mesh>
      <mesh position={[0, yVientre, 0]} scale={[0.14, m.torso * 0.32, 0.1]}>
        <sphereGeometry args={[1, 32, 24]} />
        <Piel {...mat} op={0.75} brillaExtra={rt} />
      </mesh>
      <mesh position={[0, m.cadera - 0.01, -0.005]} scale={[0.155, 0.1, 0.105]}>
        <sphereGeometry args={[1, 24, 18]} />
        <Piel {...mat} op={0.8} />
      </mesh>
      {/* brazos */}
      {([1, -1] as const).map((lado) => {
        const h = (lado > 0 ? pose.hombroD : pose.hombroI) ?? [0, 0, 0.12];
        const codo = (lado > 0 ? pose.codoD : pose.codoI) ?? -0.12;
        return (
          <group key={lado} position={[lado * m.ancho, m.hombroY - 0.02, 0]}>
            <mesh scale={[1, 0.9, 0.85]}>
              <sphereGeometry args={[0.062, 18, 14]} />
              <Piel {...mat} op={0.85} brillaExtra={rb} />
            </mesh>
            <Seg {...mat} extra={rb} largo={m.brazo} r={0.047} hueso={0.013} rot={[h[0], h[1], lado * h[2]]}>
              <Seg {...mat} extra={rb} largo={m.antebrazo} r={0.037} hueso={0.011} rot={[codo, 0, 0]}>
                <mesh position={[0, -m.mano / 2, 0]} scale={[0.9, m.mano / 0.09, 0.4]}>
                  <sphereGeometry args={[0.045, 16, 12]} />
                  <Piel {...mat} op={1} brillaExtra={rb} />
                </mesh>
              </Seg>
            </Seg>
          </group>
        );
      })}
      {/* piernas */}
      {([1, -1] as const).map((lado) => {
        const c = (lado > 0 ? pose.caderaD : pose.caderaI) ?? [0, 0, 0.03];
        const ro = (lado > 0 ? pose.rodillaD : pose.rodillaI) ?? 0;
        const tob = pose.tobillo ?? 0;
        return (
          <group key={lado} position={[lado * 0.095, m.cadera, 0]}>
            <Seg {...mat} extra={rp} largo={m.muslo} r={0.074} hueso={0.017} rot={[c[0], c[1], lado * c[2]]}>
              <Seg {...mat} extra={rp} largo={m.pierna} r={0.053} hueso={0.014} rot={[ro, 0, 0]}>
                <group rotation={[tob, 0, 0]}>
                  <mesh position={[0, -0.03, m.pieL * 0.32]} scale={[0.05, 0.035, m.pieL / 2]}>
                    <sphereGeometry args={[1, 20, 14]} />
                    <Piel {...mat} op={1} brillaExtra={rf} />
                  </mesh>
                  <mesh position={[0, -0.03, m.pieL * 0.32]} scale={[0.018, 0.015, m.pieL * 0.42]}>
                    <sphereGeometry args={[1, 12, 10]} />
                    <meshStandardMaterial color={C.hueso} />
                  </mesh>
                  {aleta > 0.01 ? (
                    <group position={[0, -0.02, 0]}>
                      <Aleta largo={m.pieL * 1.9} op={0.55 * aleta} />
                    </group>
                  ) : null}
                </group>
              </Seg>
            </Seg>
          </group>
        );
      })}
    </group>
  );
};

/** Puntos de referencia en coordenadas del nadador de pie (para etiquetas). */
export const nadPuntos = (p: Proporciones = {}) => {
  const m = nadMedidas(p);
  return {
    m,
    cabeza: [0, m.est, 0] as V3,
    pecho: [0, m.cadera + m.torso * 0.66, 0.12] as V3,
    cadera: [0.12, m.cadera, 0.05] as V3,
    rodilla: [0.1, m.pieH + m.pierna, 0.05] as V3,
    pie: [0.095, 0.03, m.pieL * 0.6] as V3,
    puntaD: [m.env / 2, m.hombroY - 0.02, 0] as V3,
    puntaI: [-m.env / 2, m.hombroY - 0.02, 0] as V3,
  };
};

/**
 * Nadador en posición horizontal (boca abajo) avanzando hacia +Z. Centro del cuerpo en el origen.
 * rolido = giro sobre el eje largo.
 */
export const NadadorCrol: React.FC<React.ComponentProps<typeof Nadador> & { fase: number; patada?: number; rolido?: number }> = ({
  fase,
  patada = 1,
  rolido = 0.45,
  ...r
}) => {
  const m = nadMedidas(r);
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <group rotation={[0, Math.sin(fase) * rolido, 0]}>
        <group position={[0, -m.est * 0.55, 0]}>
          <Nadador {...r} pose={poseCrol(fase, patada)} />
        </group>
      </group>
    </group>
  );
};

// ---- Alberca --------------------------------------------------------------------------

const texCache: Record<string, THREE.CanvasTexture> = {};
const azulejo = () => {
  if (texCache.az) return texCache.az;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#8fdcef";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#5fbfd8";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 32, 0);
    ctx.lineTo(i * 32, 256);
    ctx.moveTo(0, i * 32);
    ctx.lineTo(256, i * 32);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.az = t;
  return t;
};

/** Superficie de agua ondulada (plano XZ en y = 0). t en segundos. */
export const Agua: React.FC<{ ancho: number; largo: number; t: number; op?: number; color?: string; z0?: number }> = ({
  ancho,
  largo,
  t,
  op = 0.55,
  color = "#38c4e6",
  z0 = 0,
}) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(ancho, largo, 48, 96), [ancho, largo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, 0.025 * Math.sin(x * 2.3 + t * 2.1) + 0.02 * Math.sin(y * 1.7 - t * 1.6) + 0.012 * Math.sin((x + y) * 4.1 + t * 3.3));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, z0]}>
      <meshPhysicalMaterial color={color} transparent opacity={op} roughness={0.08} metalness={0.1} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

/** Corchera (línea de carril flotante) a lo largo de Z en x. */
export const Corchera: React.FC<{ x: number; largo: number; y?: number; colores?: [string, string] }> = ({ x, largo, y = 0.02, colores = [K.amarillo, "#2f6bff"] }) => {
  const n = Math.round(largo / 0.125);
  return (
    <group position={[x, y, 0]}>
      {Array.from({ length: n }).map((_, i) => (
        <mesh key={i} position={[0, 0, -largo / 2 + i * 0.125 + 0.0625]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.1, 12]} />
          <meshStandardMaterial color={Math.floor(i / 4) % 2 ? colores[1] : colores[0]} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Alberca a lo largo de Z: agua en y = 0, borde (deck) en y = 0.3, fondo en y = -prof.
 * Carriles de 2.5 m con corcheras y líneas negras en el fondo. Borde de salida en z = +largo/2.
 */
export const Alberca: React.FC<{ t: number; carriles?: number; largo?: number; prof?: number; opAgua?: number }> = ({
  t,
  carriles = 3,
  largo = 16,
  prof = 2,
  opAgua = 0.55,
}) => {
  const ancho = carriles * 2.5;
  const tex = useMemo(() => {
    const a = azulejo().clone();
    a.repeat.set(ancho / 2, largo / 2);
    a.needsUpdate = true;
    return a;
  }, [ancho, largo]);
  const texPared = useMemo(() => {
    const a = azulejo().clone();
    a.repeat.set(largo / 2, prof / 2);
    a.needsUpdate = true;
    return a;
  }, [largo, prof]);
  return (
    <group>
      {/* fondo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -prof, 0]}>
        <planeGeometry args={[ancho, largo]} />
        <meshStandardMaterial map={tex} color="#bfefff" roughness={0.6} />
      </mesh>
      {Array.from({ length: carriles }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-ancho / 2 + 1.25 + i * 2.5, -prof + 0.005, 0]}>
          <planeGeometry args={[0.25, largo - 2]} />
          <meshStandardMaterial color="#0d2f4a" roughness={0.7} />
        </mesh>
      ))}
      {/* paredes laterales */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[(s * ancho) / 2, -prof / 2 + 0.15, 0]} rotation={[0, -s * (Math.PI / 2), 0]}>
          <planeGeometry args={[largo, prof + 0.3]} />
          <meshStandardMaterial map={texPared} color="#bfefff" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* pared del fondo (lejos) y pared de salida */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, -prof / 2 + 0.15, (s * largo) / 2]}>
          <planeGeometry args={[ancho, prof + 0.3]} />
          <meshStandardMaterial map={tex} color="#bfefff" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* borde (deck) */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * (ancho / 2 + 1.5), 0.15, 0]}>
          <boxGeometry args={[3, 0.3, largo + 6]} />
          <meshStandardMaterial color="#e6eef0" roughness={0.7} />
        </mesh>
      ))}
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, 0.15, s * (largo / 2 + 1.5)]}>
          <boxGeometry args={[ancho, 0.3, 3]} />
          <meshStandardMaterial color="#e6eef0" roughness={0.7} />
        </mesh>
      ))}
      {Array.from({ length: carriles - 1 }).map((_, i) => (
        <Corchera key={i} x={-ancho / 2 + 2.5 * (i + 1)} largo={largo} />
      ))}
      <Agua ancho={ancho} largo={largo} t={t} op={opAgua} />
    </group>
  );
};

/** Banco de salida genérico (sin marcas), con la plataforma en y = alto. */
export const Banco: React.FC<{ p: V3; alto?: number }> = ({ p, alto = 0.72 }) => (
  <group position={p}>
    <mesh position={[0, alto / 2, 0]}>
      <boxGeometry args={[0.3, alto, 0.3]} />
      <meshStandardMaterial color="#c9d3dc" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh position={[0, alto, -0.05]} rotation={[-0.15, 0, 0]}>
      <boxGeometry args={[0.6, 0.05, 0.7]} />
      <meshStandardMaterial color="#eef3f5" roughness={0.5} />
    </mesh>
  </group>
);

// ---- Agua en movimiento ---------------------------------------------------------------

/** Salpicadura cíclica: gotas en parábola desde p. t en segundos. */
export const Salpicadura: React.FC<{ p: V3; t: number; n?: number; fuerza?: number; seed?: string; periodo?: number }> = ({
  p,
  t,
  n = 14,
  fuerza = 1,
  seed = "s",
  periodo = 0.55,
}) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => {
      const off = rnd(`${seed}o${i}`) * periodo;
      const u = (((t + off) % periodo) + periodo) % periodo / periodo;
      const a = rnd(`${seed}a${i}`) * TAU;
      const v = (0.25 + rnd(`${seed}v${i}`) * 0.35) * fuerza;
      const x = Math.cos(a) * v * u;
      const z = Math.sin(a) * v * u * 0.6;
      const y = (1.2 * v * u - 1.6 * u * u * v) * 1.2;
      const r = 0.018 + rnd(`${seed}r${i}`) * 0.02;
      return (
        <mesh key={i} position={[x, Math.max(0, y), z]}>
          <sphereGeometry args={[r * (1 - u * 0.5), 10, 8]} />
          <meshPhysicalMaterial color="#e9fbff" emissive="#9fe9ff" emissiveIntensity={0.4} transparent opacity={0.85 * (1 - u)} roughness={0.05} clearcoat={1} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** Burbujas que suben desde una zona (bajo el agua). */
export const Burbujas: React.FC<{ p: V3; t: number; n?: number; alto?: number; radio?: number; seed?: string }> = ({ p, t, n = 24, alto = 1.2, radio = 0.3, seed = "b" }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => {
      const vel = 0.25 + rnd(`${seed}v${i}`) * 0.3;
      const u = ((t * vel + rnd(`${seed}o${i}`)) % 1 + 1) % 1;
      const x = (rnd(`${seed}x${i}`) - 0.5) * radio * 2 + Math.sin(t * 3 + i) * 0.03;
      const z = (rnd(`${seed}z${i}`) - 0.5) * radio * 2;
      const r = 0.012 + rnd(`${seed}r${i}`) * 0.025;
      return (
        <mesh key={i} position={[x, u * alto, z]}>
          <sphereGeometry args={[r, 10, 8]} />
          <meshPhysicalMaterial color="#e9fbff" transparent opacity={0.55 * Math.sin(u * Math.PI)} roughness={0.05} clearcoat={1} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** Aleta translúcida (metáfora del pie): origen en el tobillo, se extiende hacia +Z. */
export const Aleta: React.FC<{ largo?: number; op?: number; color?: string }> = ({ largo = 0.55, op = 0.5, color = K.cian }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.06, 0);
    s.lineTo(0.06, 0);
    s.lineTo(0.16, largo);
    s.quadraticCurveTo(0.08, largo * 0.88, 0, largo * 0.95);
    s.quadraticCurveTo(-0.08, largo * 0.88, -0.16, largo);
    s.lineTo(-0.06, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
  }, [largo]);
  return (
    <mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]}>
      <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.5} transparent opacity={op} roughness={0.2} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

// ---- Medidas y podio ------------------------------------------------------------------

/** Línea guía horizontal (eje X) de x0 a x1 a la altura y. */
export const Guia: React.FC<{ y: number; x0: number; x1: number; z?: number; color?: string; op?: number; grosor?: number }> = ({
  y,
  x0,
  x1,
  z = 0,
  color = K.lima,
  op = 1,
  grosor = 0.012,
}) => {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 0.08));
  const paso = (x1 - x0) / n;
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => (
        <mesh key={i} position={[x0 + paso * (i + 0.5), y, z]}>
          <boxGeometry args={[Math.abs(paso) * 0.6, grosor, grosor]} />
          <meshBasicMaterial color={color} transparent opacity={op} />
        </mesh>
      ))}
    </group>
  );
};

/** Barra de segmento (cota vertical) de y0 a y1 en x. */
export const Cota: React.FC<{ x: number; y0: number; y1: number; z?: number; color: string; op?: number; r?: number }> = ({ x, y0, y1, z = 0, color, op = 1, r = 0.022 }) => {
  const h = Math.max(0.001, y1 - y0);
  return (
    <group position={[x, (y0 + y1) / 2, z]}>
      <mesh>
        <cylinderGeometry args={[r, r, h, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} transparent={op < 1} opacity={op} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, (s * h) / 2, 0]}>
          <boxGeometry args={[0.12, 0.012, 0.012]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} transparent={op < 1} opacity={op} />
        </mesh>
      ))}
    </group>
  );
};

/** Podio genérico (sin logotipos): 1.º al centro. Devuelve la altura del escalón central en ALTO_PODIO. */
export const ALTO_PODIO = 0.6;
export const Podio: React.FC<{ sube?: number }> = ({ sube = 1 }) => {
  const esc: { x: number; h: number; c: string }[] = [
    { x: -0.75, h: 0.42, c: "#c9d3dc" },
    { x: 0, h: ALTO_PODIO, c: K.amarillo },
    { x: 0.75, h: 0.3, c: "#d08a4e" },
  ];
  return (
    <group>
      {esc.map((e, i) => {
        const h = Math.max(0.01, e.h * cl(sube));
        return (
          <group key={i} position={[e.x, 0, 0]}>
            <mesh position={[0, h / 2, 0]}>
              <boxGeometry args={[0.72, h, 0.6]} />
              <meshPhysicalMaterial color="#eef3f5" roughness={0.4} clearcoat={0.5} />
            </mesh>
            <mesh position={[0, h - 0.02, 0.302]}>
              <boxGeometry args={[0.72, 0.04, 0.005]} />
              <meshStandardMaterial color={e.c} emissive={e.c} emissiveIntensity={0.5} />
            </mesh>
            {Array.from({ length: 3 - (i === 1 ? 2 : i === 0 ? 1 : 0) }).map((_, j) => (
              <mesh key={j} position={[(j - (2 - (i === 1 ? 2 : i === 0 ? 1 : 0)) / 2) * 0.1, h * 0.5, 0.303]}>
                <boxGeometry args={[0.04, 0.16, 0.005]} />
                <meshStandardMaterial color="#0c2328" />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** Medalla genérica (disco dorado con listón), colgando del cuello: origen = punto del cuello. */
export const Medalla: React.FC<{ escala?: number; brillo?: number }> = ({ escala = 1, brillo = 0.6 }) => (
  <group scale={escala}>
    {[1, -1].map((s) => (
      <mesh key={s} position={[s * 0.05, -0.1, 0.1]} rotation={[0.25, 0, s * 0.35]}>
        <boxGeometry args={[0.03, 0.24, 0.005]} />
        <meshStandardMaterial color={K.cian} />
      </mesh>
    ))}
    <mesh position={[0, -0.23, 0.14]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
      <cylinderGeometry args={[0.055, 0.055, 0.012, 28]} />
      <meshStandardMaterial color={K.amarillo} emissive={K.amarillo} emissiveIntensity={brillo} metalness={0.7} roughness={0.25} />
    </mesh>
  </group>
);
