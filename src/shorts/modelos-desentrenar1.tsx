// Modelos 3D propios del short "¿Cuánto músculo pierdes si dejas el gym 2 semanas?":
// gimnasio con rack, fibra en corte con glucógeno + 3 moléculas de agua por gránulo,
// unidad "1 g glucógeno + 3 g agua" y fibra horizontal con mionúcleos (memoria muscular).
import React from "react";
import * as THREE from "three";
import { mix, V3 } from "../fisio/motor";
import { hexPack, rnd } from "../fisio/modelos/comun";
import { Glucogeno } from "../fisio/modelos/energia";
import { CilindroX } from "../fisio/modelos/musculo";
import { K } from "./marco";
import { AguaMol } from "./modelos";
import { Gota } from "./modelos-agua";
import { F2Barra } from "./modelos-fibras";
import { H_SATELITE } from "./modelos-hipertrofia";
import { Mancuerna } from "./modelos-ventana";

const cl = (v: number) => Math.min(1, Math.max(0, v));

export const NUC_C = "#7a4bff";

// ---- Gimnasio ------------------------------------------------------------------------------

/** Gimnasio: pared, piso de goma, rack con ganchos a y = 1.42 (z = -0.35) y mancuernero al fondo. */
export const GymFondo: React.FC<{ barraEnRack?: boolean }> = ({ barraEnRack = false }) => (
  <group>
    <mesh position={[0, 2.5, -2.4]}>
      <planeGeometry args={[16, 8]} />
      <meshStandardMaterial color="#1d2b36" roughness={0.95} />
    </mesh>
    <mesh position={[0, 2.35, -2.38]}>
      <planeGeometry args={[16, 0.06]} />
      <meshBasicMaterial color={K.lima} transparent opacity={0.7} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 1]}>
      <planeGeometry args={[16, 8]} />
      <meshStandardMaterial color="#16191e" roughness={0.9} />
    </mesh>
    {/* rack */}
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh position={[s * 0.47, 1.15, -0.35]}>
          <boxGeometry args={[0.07, 2.3, 0.07]} />
          <meshStandardMaterial color="#3a4452" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[s * 0.47, 0.02, -0.35]}>
          <boxGeometry args={[0.12, 0.04, 0.7]} />
          <meshStandardMaterial color="#3a4452" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[s * 0.47, 1.38, -0.28]}>
          <boxGeometry args={[0.08, 0.05, 0.12]} />
          <meshStandardMaterial color="#c0392b" />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 2.28, -0.35]}>
      <boxGeometry args={[1.0, 0.06, 0.07]} />
      <meshStandardMaterial color="#3a4452" metalness={0.5} roughness={0.4} />
    </mesh>
    {barraEnRack ? <F2Barra p={[0, 1.43, -0.26]} largo={1.5} /> : null}
    {/* mancuernero al fondo */}
    <mesh position={[-1.9, 0.4, -1.9]}>
      <boxGeometry args={[1.5, 0.06, 0.4]} />
      <meshStandardMaterial color="#3a4452" metalness={0.5} roughness={0.4} />
    </mesh>
    {[-0.5, 0, 0.5].map((x, i) => (
      <Mancuerna key={i} p={[-1.9 + x, 0.5, -1.9]} escala={0.4} giro={Math.PI / 2} color={["#b3222f", "#2f5fb3", "#2a2f36"][i]} />
    ))}
    {/* discos apilados */}
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[1.7, 0.03 + i * 0.06, -1.5]}>
        <cylinderGeometry args={[0.26 - i * 0.03, 0.26 - i * 0.03, 0.05, 32]} />
        <meshStandardMaterial color={i === 1 ? "#c0392b" : "#2a2f36"} />
      </mesh>
    ))}
    <pointLight position={[0.5, 3, 1.5]} color="#ffe2b0" intensity={6} distance={9} />
  </group>
);

// ---- Fibra en corte con reserva de glucógeno + agua ------------------------------------------

const MF = hexPack(0.62, 0.25);
const GRAN: V3[] = Array.from({ length: 15 }).map((_, i) => {
  const a = rnd(`d1ga${i}`) * Math.PI * 2;
  const rr = 0.22 + rnd(`d1gr${i}`) * 0.55;
  return [Math.cos(a) * rr, 0.5 + rnd(`d1gy${i}`) * 0.85, Math.sin(a) * rr];
});

/** Posición del gránulo i (para etiquetas). */
export const posGranulo = (i: number, desinfla: number, alto = 2.6): V3 => {
  const p = GRAN[i];
  const k = mix(1, 0.86, desinfla);
  return [p[0] * k, p[1] - alto / 2 + 0.6, p[2] * k + 0.05];
};

/**
 * Fibra vertical abierta por arriba con sus miofibrillas (siempre las mismas).
 * vacia 0..1: cada gránulo de glucógeno se gasta (se encoge) y sus 3 moléculas de agua salen con él.
 * desinfla 0..1: la membrana se reduce un poco. resalta 0..1: las miofibrillas brillan (siguen ahí).
 */
export const FibraReserva: React.FC<{ b: number; vacia: number; desinfla: number; resalta?: number; alto?: number }> = ({ b, vacia, desinfla, resalta = 0, alto = 2.6 }) => {
  const R = mix(1.0, 0.86, desinfla);
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[R, R, alto, 64, 1, true]} />
        <meshPhysicalMaterial color="#f39aa0" emissive="#f39aa0" emissiveIntensity={0.12} transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} roughness={0.4} />
      </mesh>
      <mesh position={[0, alto / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R, 0.025, 10, 64]} />
        <meshStandardMaterial color="#ffc2c6" emissive="#ff8f9a" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, -alto / 2 + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[R, 64]} />
        <meshStandardMaterial color="#4a0f17" side={THREE.DoubleSide} />
      </mesh>
      <group rotation={[0, 0, Math.PI / 2]}>
        {MF.map(([x, z], i) => (
          <CilindroX key={i} radio={0.1} largo={alto * 0.98} x={alto / 2 - 0.01} y={-x} z={z} color="#c03a46" estriado={9} tapa={resalta > 0.05 ? K.lima : "#e0707a"} emisivo={resalta * 0.4} />
        ))}
      </group>
      {GRAN.map((p, i) => {
        const u = cl((vacia - rnd(`d1gv${i}`) * 0.55) / 0.45);
        const q = posGranulo(i, desinfla, alto);
        q[1] += Math.sin(b * 3 + i) * 0.03;
        return (
          <group key={i}>
            {u < 0.97 ? <Glucogeno p={q} escala={mix(0.6, 0.15, u)} op={mix(1, 0.3, u)} /> : null}
            {[0, 1, 2].map((j) => {
              if (u >= 1) return null;
              const a = Math.atan2(p[2], p[0]) + (j - 1) * 2.1 + b * 2;
              const cerca: V3 = [q[0] + Math.cos(a) * 0.17, q[1] + (j - 1) * 0.06, q[2] + Math.sin(a) * 0.17];
              const a2 = Math.atan2(p[2], p[0]) + (j - 1) * 0.5;
              const lejos: V3 = [Math.cos(a2) * 2.7, q[1] + 0.3 + rnd(`d1gl${i}${j}`) * 0.6, Math.sin(a2) * 2.7];
              return <AguaMol key={j} p={[mix(cerca[0], lejos[0], u), mix(cerca[1], lejos[1], u), mix(cerca[2], lejos[2], u)]} escala={0.75} op={1 - u * u} />;
            })}
          </group>
        );
      })}
    </group>
  );
};

// ---- Unidad: 1 g de glucógeno + 3 g de agua (metáfora en peso) --------------------------------

/** Posición de la gota j alrededor del gránulo (local). */
export const posGotaUnidad = (j: number, flota = 0): V3 => [(j - 1) * 0.8, -0.95 + flota, 0.1];

/** Gránulo grande al centro y 3 gotas (cada una = 1 g de agua) en arco debajo. gotas[j] 0..1 = aparece. */
export const UnidadGlucogeno: React.FC<{ b: number; gotas: number[]; brilla?: number }> = ({ b, gotas, brilla = 0 }) => (
  <group>
    <group rotation={[0.3, b * 1.2, 0]}>
      <Glucogeno p={[0, 0.25, 0]} escala={2.6} />
    </group>
    <mesh position={[0, 0.25, 0]}>
      <sphereGeometry args={[0.72, 24, 16]} />
      <meshBasicMaterial color="#8f6bff" transparent opacity={0.12 + 0.12 * brilla} depthWrite={false} />
    </mesh>
    {gotas.map((g, j) => {
      if (g <= 0.01) return null;
      const s = Math.min(1, g);
      const p = posGotaUnidad(j, Math.sin(b * 6 + j) * 0.03);
      return <Gota key={j} p={p} escala={1.35 * s} brillo={0.4 + 0.3 * brilla} />;
    })}
  </group>
);

// ---- Fibra horizontal con mionúcleos ----------------------------------------------------------

export type Nucleo = { x: number; a: number };

/** Mionúcleos propios de la fibra (x a lo largo, a = ángulo alrededor del eje; pi/2 = de frente). */
export const NUC_BASE: Nucleo[] = [
  { x: -1.1, a: 1.95 },
  { x: -0.4, a: 1.2 },
  { x: 0.45, a: 1.8 },
  { x: 1.1, a: 1.3 },
  { x: 0.05, a: 3.7 },
  { x: -0.8, a: 4.4 },
  { x: 0.9, a: 4.0 },
];
/** Núcleos nuevos (llegan desde células satélite al entrenar). */
export const NUC_NUEVOS: Nucleo[] = [
  { x: -0.72, a: 1.45 },
  { x: 0.05, a: 1.75 },
  { x: 0.8, a: 2.1 },
];

/** Posición de un núcleo en la periferia de la fibra de radio R. f = 0 fuera (satélite), 1 dentro. */
export const posNucleo = (n: Nucleo, R: number, f = 1): V3 => {
  const r = mix(R * 1.13, R * 0.86, f);
  return [n.x, Math.cos(n.a) * r, Math.sin(n.a) * r];
};

const Elipsoide: React.FC<{ n: Nucleo; R: number; color: string; brillo: number; esc?: number; op?: number }> = ({ n, R, color, brillo, esc = 1, op = 1 }) => (
  <group position={posNucleo(n, R)} rotation={[n.a - Math.PI / 2, 0, 0]}>
    <mesh scale={[0.24 * esc, 0.11 * esc, 0.065 * esc]}>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.75 + brillo * 1.1} transparent={op < 1} opacity={op} />
    </mesh>
    {brillo > 0.02 ? (
      <mesh scale={[0.36 * esc, 0.2 * esc, 0.14 * esc]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshBasicMaterial color={color} transparent opacity={0.28 * brillo * op} depthWrite={false} />
      </mesh>
    ) : null}
  </group>
);

/**
 * Fibra horizontal (eje X) translúcida con miofibrillas y mionúcleos morados.
 * R = radio (tamaño). nuevos[i] 0..1 = la célula satélite i se funde y su núcleo queda dentro (-1 = no existe).
 * brillo 0..1 = los núcleos brillan.
 */
export const FibraMemoria: React.FC<{ R: number; largo?: number; nuevos?: number[]; brillo?: number; brilloNuevos?: number }> = ({
  R,
  largo = 5,
  nuevos = [-1, -1, -1],
  brillo = 0,
  brilloNuevos,
}) => (
  <group>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[R, R, largo, 64, 1, true]} />
      <meshPhysicalMaterial color="#d24a58" emissive="#d24a58" emissiveIntensity={0.1} transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} roughness={0.4} clearcoat={0.4} />
    </mesh>
    {Array.from({ length: 24 }).map((_, i) => (
      <mesh key={`e${i}`} position={[-largo / 2 + (i + 0.5) * (largo / 24), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[R * 1.002, 0.008, 6, 48]} />
        <meshStandardMaterial color="#000000" transparent opacity={0.2} depthWrite={false} />
      </mesh>
    ))}
    {hexPack(R * 0.6, R * 0.32).map(([y, z], i) => (
      <mesh key={`m${i}`} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[R * 0.12, R * 0.12, largo * 0.99, 14]} />
        <meshStandardMaterial color="#9a2632" transparent opacity={0.6} />
      </mesh>
    ))}
    {NUC_BASE.map((n, i) => (
      <Elipsoide key={`n${i}`} n={n} R={R} color={NUC_C} brillo={brillo} />
    ))}
    {NUC_NUEVOS.map((n, i) => {
      const f = nuevos[i] ?? -1;
      if (f < 0) return null;
      const p = posNucleo(n, R, f);
      const bn = brilloNuevos ?? brillo;
      return (
        <group key={`s${i}`}>
          {f < 0.95 ? (
            <group position={p} rotation={[n.a - Math.PI / 2, 0, 0]}>
              <mesh scale={[0.34 * (1 + f * 0.3), 0.24, 0.14 * (1 - f * 0.6)]}>
                <sphereGeometry args={[1, 28, 20]} />
                <meshPhysicalMaterial color={H_SATELITE} emissive={H_SATELITE} emissiveIntensity={0.5} transparent opacity={0.8 * (1 - f)} depthWrite={false} roughness={0.35} clearcoat={0.6} />
              </mesh>
            </group>
          ) : null}
          <group position={[p[0] - posNucleo(n, R)[0], p[1] - posNucleo(n, R)[1], p[2] - posNucleo(n, R)[2]]}>
            <Elipsoide n={n} R={R} color={NUC_C} brillo={Math.max(bn, Math.sin(cl(f) * Math.PI) * 0.9)} esc={mix(0.8, 1, cl(f))} />
          </group>
        </group>
      );
    })}
  </group>
);
