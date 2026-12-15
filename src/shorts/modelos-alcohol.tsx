// Modelos 3D del short "¿Qué le pasa a tu músculo después de una posada?": tarro de
// cerveza, atleta con vaso, fiesta (papel picado, foquitos, piñata), etanol, ribosomas que
// se apagan, linea de sueno ilustrativa, hormona antidiuretica y vaso de agua.
import React from "react";
import * as THREE from "three";
import { mix, V3 } from "../fisio/motor";
import { Humano } from "../fisio/modelos/cuerpo";
import { rnd, Tubo } from "../fisio/modelos/comun";
import { Enlace, Esfera } from "../fisio/modelos/energia";
import { K } from "./marco";
import { manoHumano } from "./modelos-ventana";

export const ETANOL_C = "#ffb02e";
export const ADH_C = "#b18cff";
export const RIBO_C = "#5fd3c6";
export const AA_COL = [K.cian, K.rosa, K.morado, "#7fb2ff", "#5fd3c6", K.lima];

const cl = (v: number) => Math.min(1, Math.max(0, v));

// ---- Vasos ------------------------------------------------------------------------------

/** Tarro de cerveza (origen en el centro). nivel 0..1; b anima las burbujas. */
export const Tarro: React.FC<{ b?: number; nivel?: number; escala?: number }> = ({ b = 0, nivel = 0.85, escala = 1 }) => {
  const h = 0.16;
  const r = 0.046;
  const liq = Math.max(0.005, h * 0.82 * nivel);
  const top = -h / 2 + liq + 0.004;
  return (
    <group scale={escala}>
      <mesh>
        <cylinderGeometry args={[r, r * 0.92, h, 32, 1, true]} />
        <meshPhysicalMaterial color="#fff6e0" transparent opacity={0.28} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, -h / 2 + 0.006, 0]}>
        <cylinderGeometry args={[r * 0.92, r * 0.92, 0.012, 28]} />
        <meshPhysicalMaterial color="#fff6e0" transparent opacity={0.5} roughness={0.05} />
      </mesh>
      <mesh position={[0, -h / 2 + 0.012 + liq / 2, 0]}>
        <cylinderGeometry args={[r * 0.93, r * 0.86, liq, 28]} />
        <meshPhysicalMaterial color={ETANOL_C} emissive="#d97a10" emissiveIntensity={0.35} transparent opacity={0.9} roughness={0.2} />
      </mesh>
      {/* espuma */}
      <mesh position={[0, top + 0.016, 0]}>
        <cylinderGeometry args={[r * 0.97, r * 0.95, 0.026, 28]} />
        <meshStandardMaterial color="#fffaf0" roughness={0.9} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const rr = i % 2 ? r * 0.55 : r * 0.8;
        return (
          <mesh key={i} position={[Math.cos(a) * rr, top + 0.03 + (i % 3) * 0.004, Math.sin(a) * rr]}>
            <sphereGeometry args={[0.017, 10, 8]} />
            <meshStandardMaterial color="#fffdf6" roughness={0.9} />
          </mesh>
        );
      })}
      {/* burbujas */}
      {Array.from({ length: 7 }).map((_, i) => {
        const f = (b * 1.6 + rnd(`tb${i}`)) % 1;
        return (
          <mesh key={`b${i}`} position={[(rnd(`tx${i}`) - 0.5) * r, -h / 2 + 0.015 + f * (liq - 0.01), (rnd(`tz${i}`) - 0.5) * r]}>
            <sphereGeometry args={[0.004, 6, 4]} />
            <meshBasicMaterial color="#fff3c8" />
          </mesh>
        );
      })}
      {/* asa */}
      <mesh position={[r + 0.012, 0.005, 0]}>
        <torusGeometry args={[0.035, 0.008, 8, 24, Math.PI]} />
        <meshPhysicalMaterial color="#fff6e0" transparent opacity={0.45} roughness={0.05} clearcoat={1} />
      </mesh>
    </group>
  );
};

/** Vaso de agua (origen en el centro). */
export const VasoChico: React.FC<{ nivel?: number; escala?: number; brillo?: number }> = ({ nivel = 0.85, escala = 1, brillo = 0.2 }) => {
  const h = 0.15;
  const r = 0.042;
  const liq = Math.max(0.005, h * 0.85 * nivel);
  return (
    <group scale={escala}>
      <mesh>
        <cylinderGeometry args={[r, r * 0.85, h, 32, 1, true]} />
        <meshPhysicalMaterial color="#e6faff" transparent opacity={0.25} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, -h / 2 + 0.006 + liq / 2, 0]}>
        <cylinderGeometry args={[r * 0.95, r * 0.86, liq, 28]} />
        <meshPhysicalMaterial color={K.cian} emissive={K.cian} emissiveIntensity={brillo} transparent opacity={0.55} roughness={0.05} clearcoat={1} depthWrite={false} />
      </mesh>
      <mesh position={[0, -h / 2 + 0.003, 0]}>
        <cylinderGeometry args={[r * 0.86, r * 0.86, 0.008, 28]} />
        <meshPhysicalMaterial color="#e6faff" transparent opacity={0.6} roughness={0.05} />
      </mesh>
    </group>
  );
};

type Rot3 = [number, number, number];

/** Atleta parado con un vaso en la mano derecha (cerveza o agua). sube 0..1 levanta el vaso. */
export const AtletaVaso: React.FC<{
  tipo: "cerveza" | "agua";
  b: number;
  sube?: number;
  brilla?: number;
  colorBrillo?: string;
  musculo?: number;
}> = ({ tipo, b, sube = 0, brilla = 0, colorBrillo, musculo = 0.8 }) => {
  const hombro: Rot3 = [mix(-0.35, -0.9, sube), 0, mix(0.14, 0.24, sube)];
  const codo = mix(-1.25, -1.45, sube);
  const mano = manoHumano(hombro, codo, 1);
  const vaiven = Math.sin(b * 6) * 0.01;
  return (
    <group>
      <Humano
        musculo={musculo}
        brilla={brilla}
        colorBrillo={colorBrillo}
        pose={{ hombroD: hombro, codoD: codo, hombroI: [0, 0, -0.14], codoI: -0.2, caderaD: [0, 0, 0.05], caderaI: [0, 0, -0.05], rodillaD: 0, rodillaI: 0 }}
      />
      <group position={[mano[0] - 0.01, mano[1] + 0.05 + vaiven, mano[2] + 0.02]}>
        {tipo === "cerveza" ? <Tarro b={b} /> : <VasoChico />}
      </group>
    </group>
  );
};

// ---- Fiesta (posada) --------------------------------------------------------------------

const PAPEL = [K.rosa, K.amarillo, K.cian, K.lima, K.naranja, K.morado];

/** Tira de papel picado entre x0 y x1 a la altura y (cuelga en catenaria). */
const Tira: React.FC<{ b: number; y: number; z: number; x0: number; x1: number; seed: string }> = ({ b, y, z, x0, x1, seed }) => {
  const n = 12;
  const pts: V3[] = Array.from({ length: 9 }).map((_, i) => {
    const u = i / 8;
    return [mix(x0, x1, u), y - Math.sin(u * Math.PI) * 0.3, z];
  });
  return (
    <group>
      <Tubo puntos={pts} radio={0.008} color="#e8e2d0" />
      {Array.from({ length: n }).map((_, i) => {
        const u = (i + 0.5) / n;
        const c = PAPEL[(i + Math.floor(rnd(seed) * 6)) % PAPEL.length];
        const ang = Math.sin(b * 5 + i * 1.3 + rnd(`${seed}${i}`) * 4) * 0.25;
        return (
          <group key={i} position={[mix(x0, x1, u), y - Math.sin(u * Math.PI) * 0.3, z]} rotation={[ang, 0, 0]}>
            <mesh position={[0, -0.13, 0]}>
              <planeGeometry args={[0.2, 0.24]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.35} side={THREE.DoubleSide} roughness={0.8} />
            </mesh>
            {/* calados del papel picado */}
            {[
              [-0.05, -0.09],
              [0.05, -0.09],
              [0, -0.15],
              [-0.05, -0.2],
              [0.05, -0.2],
            ].map(([x, yy], j) => (
              <mesh key={j} position={[x, yy, 0.002]}>
                <circleGeometry args={[0.022, j === 2 ? 4 : 10]} />
                <meshBasicMaterial color="#1a0d24" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** Pinata de estrella de 7 picos colgando. */
export const Pinata: React.FC<{ p: V3; b: number; escala?: number }> = ({ p, b, escala = 1 }) => (
  <group position={p}>
    <Tubo puntos={[[0, 1.4, 0], [0, 0.32 * escala, 0]]} radio={0.006} color="#e8e2d0" />
    <group scale={escala} rotation={[0.2, b * 0.8, Math.sin(b * 3) * 0.08]}>
      <mesh>
        <sphereGeometry args={[0.24, 32, 24]} />
        <meshStandardMaterial color="#ff4fa0" emissive="#ff4fa0" emissiveIntensity={0.25} roughness={0.7} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => {
        const a = (i / 7) * Math.PI * 2;
        const c = PAPEL[i % PAPEL.length];
        const d: V3 = [Math.sin(a), Math.cos(a) * 0.85, Math.cos(a * 2) * 0.35];
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize());
        const e = new THREE.Euler().setFromQuaternion(q);
        return (
          <group key={i} rotation={[e.x, e.y, e.z]}>
            <mesh position={[0, 0.38, 0]}>
              <coneGeometry args={[0.1, 0.36, 20]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.3} roughness={0.7} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.015, 0.6, 0]} rotation={[0, 0, s * 0.2]}>
                <boxGeometry args={[0.012, 0.16, 0.004]} />
                <meshStandardMaterial color={PAPEL[(i + 2) % PAPEL.length]} emissive={PAPEL[(i + 2) % PAPEL.length]} emissiveIntensity={0.4} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  </group>
);

/** Fondo de posada: pared, piso, papel picado, foquitos de colores y pinata. */
export const Fiesta: React.FC<{ b: number }> = ({ b }) => (
  <group>
    <mesh position={[0, 2, -2.4]}>
      <planeGeometry args={[16, 8]} />
      <meshStandardMaterial color="#2a1238" roughness={0.95} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0.6]}>
      <planeGeometry args={[16, 7]} />
      <meshStandardMaterial color="#1a1420" roughness={0.9} />
    </mesh>
    <Tira b={b} y={2.75} z={-1.4} x0={-2.6} x1={2.6} seed="t1" />
    <Tira b={b + 0.3} y={2.45} z={-0.7} x0={-2.2} x1={2.2} seed="t2" />
    <Tira b={b + 0.6} y={2.9} z={-2.1} x0={-3.2} x1={3.2} seed="t3" />
    {/* foquitos */}
    {Array.from({ length: 22 }).map((_, i) => {
      const u = i / 21;
      const c = PAPEL[i % PAPEL.length];
      const on = 0.55 + 0.45 * Math.sin(b * 9 + i * 1.7);
      return (
        <group key={i} position={[mix(-3, 3, u), 2.15 - Math.sin(u * Math.PI) * 0.35 + Math.sin(u * 30) * 0.03, -1.9]}>
          <mesh>
            <sphereGeometry args={[0.045, 12, 10]} />
            <meshBasicMaterial color={c} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshBasicMaterial color={c} transparent opacity={0.22 * on} depthWrite={false} />
          </mesh>
        </group>
      );
    })}
    <Pinata p={[1.05, 2.05, -1.2]} b={b} escala={0.8} />
    <pointLight position={[-1.6, 2.2, 0.6]} color={K.rosa} intensity={6} distance={6} />
    <pointLight position={[1.8, 2.0, 0.4]} color={K.cian} intensity={5} distance={6} />
    <pointLight position={[0, 1.2, 1.6]} color="#ffcf8a" intensity={5} distance={5} />
  </group>
);

// ---- Moleculas ------------------------------------------------------------------------------

/** Etanol (CH3-CH2-OH) esquematico: carbonos ambar, oxigeno rojo, hidrogenos blancos, halo ambar. */
export const Etanol: React.FC<{ p: V3; escala?: number; giro?: number; op?: number }> = ({ p, escala = 1, giro = 0, op = 1 }) => {
  if (op <= 0.01) return null;
  const C1: V3 = [-0.14, 0, 0];
  const C2: V3 = [0.1, 0.07, 0];
  const O: V3 = [0.3, -0.06, 0];
  const H: [V3, V3][] = [
    [C1, [-0.24, 0.1, 0.06]],
    [C1, [-0.2, -0.1, 0.07]],
    [C1, [-0.17, 0.0, -0.13]],
    [C2, [0.1, 0.19, 0.06]],
    [C2, [0.12, 0.09, -0.14]],
    [O, [0.42, 0.0, 0.03]],
  ];
  return (
    <group position={p} scale={escala} rotation={[0.3, giro, 0.2]}>
      <Enlace a={C1} b={C2} r={0.025} color="#ffe2a8" op={op} />
      <Enlace a={C2} b={O} r={0.025} color="#ffe2a8" op={op} />
      {H.map(([a, h], i) => (
        <React.Fragment key={i}>
          <Enlace a={a} b={h} r={0.015} color="#ffe2a8" op={op} />
          <Esfera p={h} r={0.045} color="#fff3dc" brillo={0.3} op={op} />
        </React.Fragment>
      ))}
      <Esfera p={C1} r={0.08} color={ETANOL_C} brillo={0.6} op={op} />
      <Esfera p={C2} r={0.08} color={ETANOL_C} brillo={0.6} op={op} />
      <Esfera p={O} r={0.075} color="#ff5a3c" brillo={0.5} op={op} />
      <mesh position={[0.06, 0.02, 0]}>
        <sphereGeometry args={[0.34, 16, 12]} />
        <meshBasicMaterial color={ETANOL_C} transparent opacity={0.12 * op} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Aminoacido (cuenta de color con halo). */
export const Amino: React.FC<{ p: V3; i: number; r?: number; op?: number }> = ({ p, i, r = 0.06, op = 1 }) => (
  <group position={p}>
    <Esfera p={[0, 0, 0]} r={r} color={AA_COL[i % AA_COL.length]} brillo={0.5} op={op} />
    <mesh>
      <sphereGeometry args={[r * 1.7, 10, 8]} />
      <meshBasicMaterial color={AA_COL[i % AA_COL.length]} transparent opacity={0.14 * op} depthWrite={false} />
    </mesh>
  </group>
);

/** Hormona antidiuretica (vasopresina): peptido de 9 aminoacidos, anillo de 6 + cola de 3. */
export const MolADH: React.FC<{ p: V3; escala?: number; giro?: number; op?: number }> = ({ p, escala = 1, giro = 0, op = 1 }) => {
  if (op <= 0.01) return null;
  const pts: V3[] = [
    ...Array.from({ length: 6 }).map((_, i): V3 => [Math.cos((i / 6) * Math.PI * 2) * 0.1, Math.sin((i / 6) * Math.PI * 2) * 0.1, 0]),
    [0.17, -0.06, 0.02],
    [0.25, -0.01, 0.04],
    [0.33, -0.06, 0.02],
  ];
  return (
    <group position={p} scale={escala} rotation={[0.4, giro, 0.3]}>
      {pts.slice(0, -1).map((q, i) => (i === 5 ? null : <Enlace key={i} a={q} b={pts[i + 1]} r={0.014} color="#e3d6ff" op={op} />))}
      <Enlace a={pts[5]} b={pts[0]} r={0.014} color="#e3d6ff" op={op} />
      <Enlace a={pts[0]} b={pts[6]} r={0.014} color="#e3d6ff" op={op} />
      {pts.map((q, i) => (
        <Esfera key={i} p={q} r={0.035} color={ADH_C} brillo={0.7} op={op} />
      ))}
      <mesh>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshBasicMaterial color={ADH_C} transparent opacity={0.12 * op} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ---- Fabrica de proteina en la fibra -----------------------------------------------------

/** Ribosoma sobre el ARNm; on 0..1 (apagado = gris); n = cuentas de la cadena que fabrica (hacia arriba). */
export const RiboAlc: React.FC<{ p: V3; on: number; n: number; escala?: number }> = ({ p, on, n, escala = 1 }) => {
  const col = new THREE.Color("#55605f").lerp(new THREE.Color(RIBO_C), on);
  const col2 = new THREE.Color("#6d7473").lerp(new THREE.Color("#a9eee6"), on);
  return (
    <group position={p} scale={escala}>
      <mesh position={[0, 0.13, 0]} scale={[1.25, 0.85, 1]}>
        <sphereGeometry args={[0.3, 32, 24]} />
        <meshPhysicalMaterial color={col} emissive={col} emissiveIntensity={0.05 + 0.3 * on} roughness={0.5} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -0.22, 0]} scale={[1.3, 0.62, 1]}>
        <sphereGeometry args={[0.22, 32, 20]} />
        <meshPhysicalMaterial color={col2} emissive={col} emissiveIntensity={0.05 + 0.2 * on} roughness={0.5} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.5, 16, 12]} />
        <meshBasicMaterial color={RIBO_C} transparent opacity={0.1 * on} depthWrite={false} />
      </mesh>
      {Array.from({ length: Math.round(n) }).map((_, i) => {
        const a = i * 0.8;
        const q: V3 = [Math.sin(a) * 0.08 * Math.min(1, i / 3), 0.42 + i * 0.075, Math.cos(a) * 0.08 * Math.min(1, i / 3)];
        return <Esfera key={i} p={q} r={0.045} color={AA_COL[i % AA_COL.length]} brillo={0.5} />;
      })}
    </group>
  );
};

/** Cadena de proteina terminada (helice de cuentas). */
export const Cadena: React.FC<{ p: V3; n?: number; escala?: number; giro?: number; op?: number }> = ({ p, n = 10, escala = 1, giro = 0, op = 1 }) => (
  <group position={p} scale={escala} rotation={[0, giro, 0.4]}>
    {Array.from({ length: n }).map((_, i) => {
      const a = i * 0.9;
      return <Esfera key={i} p={[Math.cos(a) * 0.09, (i - n / 2) * 0.06, Math.sin(a) * 0.09]} r={0.045} color={AA_COL[i % AA_COL.length]} brillo={0.5} op={op} />;
    })}
  </group>
);

/** Fibra muscular horizontal (eje X) con miofibrillas y una zona danada en x=0. repara 0..1. */
export const FibraDano: React.FC<{ b: number; R?: number; largo?: number; repara: number }> = ({ b, R = 0.75, largo = 7, repara }) => {
  const mf: [number, number][] = [
    [0.38, 0.25],
    [-0.05, 0.42],
    [-0.42, 0.18],
    [0.2, -0.1],
    [-0.28, -0.2],
    [0.45, -0.32],
  ];
  const hueco = 0.7 * (1 - repara);
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[R, R, largo, 64, 1, true]} />
        <meshPhysicalMaterial color="#e06873" emissive="#e06873" emissiveIntensity={0.12} transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} roughness={0.4} />
      </mesh>
      {mf.map(([y, z], i) => {
        const roto = i < 3;
        const seg = (x0: number, x1: number, k: string, col = "#c03a46", em = 0) =>
          x1 - x0 > 0.01 ? (
            <mesh key={k} position={[(x0 + x1) / 2, y * R, z * R]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.13, 0.13, x1 - x0, 16]} />
              <meshPhysicalMaterial color={col} emissive={col} emissiveIntensity={em} roughness={0.45} clearcoat={0.4} />
            </mesh>
          ) : null;
        if (!roto) return seg(-largo / 2, largo / 2, `s${i}`);
        const g = hueco * (0.6 + rnd(`fd${i}`) * 0.6);
        return (
          <React.Fragment key={i}>
            {seg(-largo / 2, -g / 2, `a${i}`)}
            {seg(g / 2, largo / 2, `b${i}`)}
            {repara > 0.02 ? seg(-0.36 * (0.6 + rnd(`fd${i}`) * 0.6) * repara, 0.36 * (0.6 + rnd(`fd${i}`) * 0.6) * repara, `n${i}`, K.lima, 0.35) : null}
          </React.Fragment>
        );
      })}
      {/* estrias */}
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh key={`e${i}`} position={[-largo / 2 + (i + 0.5) * (largo / 24), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[R * 1.002, 0.007, 6, 48]} />
          <meshStandardMaterial color="#000000" transparent opacity={0.18} depthWrite={false} />
        </mesh>
      ))}
      {/* brillo del dano */}
      <mesh position={[0, 0.25, 0.3]}>
        <sphereGeometry args={[0.45, 20, 14]} />
        <meshBasicMaterial color={K.rojo} transparent opacity={(0.18 + 0.08 * Math.sin(b * 20)) * (1 - repara)} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ---- Linea de sueno ilustrativa -------------------------------------------------------------

/** Profundidad del sueno (0 = despierto, 1 = profundo) a lo largo de la noche u 0..1. Ilustrativa. */
export const profSueno = (u: number, alterada: number) => {
  const ciclo = 0.5 - 0.5 * Math.cos(u * Math.PI * 2 * 4.5);
  const env = mix(0.95, 0.55, u);
  let y = 0.08 + ciclo * env * 0.9;
  if (u < 0.03) y *= u / 0.03;
  if (u > 0.5 && alterada > 0) {
    const desp = [0.56, 0.63, 0.7, 0.77, 0.84, 0.9, 0.95].reduce((a, c, i) => Math.max(a, Math.max(0, 1 - Math.abs(u - c) / (0.012 + 0.006 * (i % 2)))), 0);
    const aplana = mix(y, 0.15 + 0.2 * ciclo, 0.6);
    y = mix(y, aplana * (1 - desp), alterada);
  }
  return y;
};

/** Linea 3D de la noche (x = tiempo, y = arriba despierto). hasta 0..1 dibujado. */
export const LineaSueno: React.FC<{ hasta: number; alterada: number; ancho?: number; alto?: number; fantasma?: number }> = ({
  hasta,
  alterada,
  ancho = 2.6,
  alto = 0.9,
  fantasma = 0,
}) => {
  const N = 140;
  const P = (u: number, alt: number): V3 => [-ancho / 2 + u * ancho, -profSueno(u, alt) * alto, 0];
  const n1 = Math.max(2, Math.round(Math.min(hasta, 0.5) * N));
  const pts1 = Array.from({ length: n1 + 1 }).map((_, i) => P((i / n1) * Math.min(hasta, 0.5), alterada));
  const n2 = Math.round(Math.max(0, hasta - 0.5) * N);
  const pts2 = n2 >= 2 ? Array.from({ length: n2 + 1 }).map((_, i) => P(0.5 + (i / n2) * (hasta - 0.5), alterada)) : [];
  const ptsF = Array.from({ length: 71 }).map((_, i) => P(0.5 + (i / 70) * 0.5, 0));
  return (
    <group>
      {/* carriles: despierto arriba, profundo abajo */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[ancho, 0.008, 0.008]} />
        <meshBasicMaterial color={K.amarillo} transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, -alto, -0.02]}>
        <boxGeometry args={[ancho, 0.008, 0.008]} />
        <meshBasicMaterial color="#3b6bff" transparent opacity={0.45} />
      </mesh>
      {/* mitad de la noche */}
      <mesh position={[0, -alto / 2, -0.02]}>
        <boxGeometry args={[0.01, alto + 0.25, 0.01]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
      </mesh>
      {fantasma > 0.01 ? <Tubo puntos={ptsF} radio={0.011} color="#dfe8ff" emisivo={0.4} opacidad={0.8 * fantasma} segmentos={200} /> : null}
      <Tubo puntos={pts1} radio={0.016} color={K.cian} emisivo={0.6} segmentos={200} />
      {pts2.length ? <Tubo puntos={pts2} radio={0.018} color={new THREE.Color(K.cian).lerp(new THREE.Color(K.rojo), alterada).getStyle()} emisivo={0.7} segmentos={220} /> : null}
    </group>
  );
};

// ---- Cerebro -> rinones -----------------------------------------------------------------------

/** Gotas de agua que bajan por los ureteres de Rinones (en su origen) y salen. k 0..1 intensidad. */
export const OrinaSale: React.FC<{ b: number; k: number }> = ({ b, k }) => (
  <>
    {[-1, 1].map((l) =>
      Array.from({ length: 9 }).map((_, i) => {
        if (i / 9 > k) return null;
        const f = (b * 2.4 + i / 9 + (l > 0 ? 0.05 : 0)) % 1;
        const ruta: V3[] = [
          [l * 0.4, -0.05, 0.15],
          [l * 0.2, -0.6, 0.2],
          [l * 0.16, -1.6, 0.2],
          [l * 0.1, -2.2, 0.25],
        ];
        const s = f * 3;
        const j = Math.min(2, Math.floor(s));
        const q: V3 = [mix(ruta[j][0], ruta[j + 1][0], s - j), mix(ruta[j][1], ruta[j + 1][1], s - j), mix(ruta[j][2], ruta[j + 1][2], s - j)];
        return (
          <mesh key={`${l}${i}`} position={q} scale={[1, 1.4, 1]}>
            <sphereGeometry args={[0.06, 14, 10]} />
            <meshPhysicalMaterial color={K.cian} emissive={K.cian} emissiveIntensity={0.6} transparent opacity={0.9 * Math.min(1, Math.sin(f * Math.PI) * 3) * cl(k * 2)} roughness={0.05} clearcoat={1} />
          </mesh>
        );
      }),
    )}
  </>
);
