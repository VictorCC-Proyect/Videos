// Modelos 3D del short "¿Qué fibras usa cada deporte?".
// Código de color obligatorio: ROJO = fibras lentas (tipo I), BLANCO = fibras rápidas (tipo II).
import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { hexPack, rnd } from "../fisio/modelos/comun";
import { f3Mezcla } from "./modelos-fibras3";

/** Rojo de las fibras lentas (3D) y rojo legible para textos. */
export const FD_ROJO = "#c01f30";
export const FD_ROJO_TXT = "#ff5c6c";
/** Blanco de las fibras rápidas. */
export const FD_BLANCO = "#f6f2ef";
/** Tono rosado "más resistente" que toman las rápidas con entrenamiento de resistencia. */
export const FD_ROSA = "#f3a6b4";
const MITO = "#ff9a3c";

const cl = (x: number) => Math.min(1, Math.max(0, x));

type Celda = { x: number; y: number; r: number; lenta: boolean; giro: number; d: number };

const celdas = (R: number, lentas: number, seed: string): Celda[] => {
  const sep = R * 0.13;
  return hexPack(R * 0.9, sep).map(([x, y], i) => {
    const lenta = rnd(`${seed}t${i}`) < lentas;
    return {
      x: x + (rnd(`${seed}px${i}`) - 0.5) * sep * 0.1,
      y: y + (rnd(`${seed}py${i}`) - 0.5) * sep * 0.1,
      r: sep * (lenta ? 0.45 : 0.52) * (0.93 + rnd(`${seed}r${i}`) * 0.1),
      lenta,
      giro: rnd(`${seed}g${i}`),
      d: rnd(`${seed}d${i}`),
    };
  });
};

/** Cara frontal de la celda (lenta o rápida) más cercana a un punto del corte (para etiquetas). */
export const fdCelda = (lenta: boolean, cerca: [number, number], R = 1, lentas = 0.5, seed = "fd"): V3 => {
  const c = celdas(R, lentas, seed)
    .filter((k) => k.lenta === lenta)
    .sort((a, b) => Math.hypot(a.x - cerca[0], a.y - cerca[1]) - Math.hypot(b.x - cerca[0], b.y - cerca[1]))[0];
  return [c.x, c.y, 0.3];
};

/**
 * Corte transversal de un músculo (eje en Z, cara hacia +Z): fibras lentas ROJAS y rápidas BLANCAS.
 * lentas = fracción de rojas; sale 0..1 = las fibras asoman del corte; actI / actII = brillo de cada tipo
 * (trabajando); apagaII 0..1 = las blancas se apagan (fatiga); rosa 0..1 = las blancas toman un tono
 * rosado (más resistentes); mito 0..1 = mitocondrias (puntos naranjas) en las rojas.
 */
export const FdCorte: React.FC<{
  R?: number;
  lentas: number;
  largo?: number;
  sale?: number;
  actI?: number;
  actII?: number;
  apagaII?: number;
  rosa?: number;
  mito?: number;
  seed?: string;
}> = ({ R = 1, lentas, largo = 1.4, sale = 1, actI = 0, actII = 0, apagaII = 0, rosa = 0, mito = 0, seed = "fd" }) => {
  const cs = useMemo(() => celdas(R, lentas, seed), [R, lentas, seed]);
  return (
    <group>
      {/* perimisio */}
      <mesh position={[0, 0, -largo / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[R, R, largo, 56]} />
        <meshPhysicalMaterial color="#efc9b8" roughness={0.6} clearcoat={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[R * 0.99, 56]} />
        <meshStandardMaterial color="#2a0a10" roughness={0.8} />
      </mesh>
      {cs.map((c, i) => {
        const s = cl(sale * 1.8 - c.d * 0.8);
        const fr = 0.03 + 0.16 * R * s * (0.7 + 0.3 * c.d);
        const L = largo * 0.6 + fr;
        let hex = FD_ROJO;
        let glow = actI;
        if (!c.lenta) {
          hex = f3Mezcla(f3Mezcla(FD_BLANCO, FD_ROSA, rosa), "#3a2d2f", apagaII * 0.8);
          glow = actII * (1 - apagaII);
        }
        const nMito = c.lenta && mito > 0.02 ? 3 : 0;
        return (
          <group key={i} position={[c.x, c.y, 0]}>
            <mesh position={[0, 0, fr - L / 2]} rotation={[Math.PI / 2, c.giro, 0]}>
              <cylinderGeometry args={[c.r, c.r, L, 6]} />
              <meshPhysicalMaterial color={hex} emissive={hex} emissiveIntensity={0.08 + glow * 0.55} roughness={0.4} clearcoat={0.5} />
            </mesh>
            {Array.from({ length: nMito }).map((_, k) => {
              const a = (k / nMito) * Math.PI * 2 + c.giro * 6;
              const d = c.r * 0.48;
              return (
                <mesh key={k} position={[Math.cos(a) * d, Math.sin(a) * d, fr + 0.012]} rotation={[0, 0, a + 1.2]} scale={[1.7 * mito, mito, 0.6 * mito]}>
                  <sphereGeometry args={[c.r * 0.2, 10, 8]} />
                  <meshStandardMaterial color={MITO} emissive={MITO} emissiveIntensity={0.55} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/** Plataforma redonda con aro de dos colores (mitad roja, mitad blanca) o de uno solo. */
export const FdPiso: React.FC<{ r?: number; a?: string; z?: string; brillo?: number }> = ({ r = 0.5, a = FD_ROJO_TXT, z, brillo = 0.7 }) => (
  <group position={[0, -0.005, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[r, 64]} />
      <meshStandardMaterial color="#0d2a2f" roughness={0.8} />
    </mesh>
    {(z ? [a, z] : [a]).map((col, i, arr) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[r * 0.93, r, 64, 1, (i * Math.PI * 2) / arr.length + Math.PI / 2, (Math.PI * 2) / arr.length]} />
        <meshBasicMaterial color={col} transparent opacity={brillo} side={THREE.DoubleSide} />
      </mesh>
    ))}
  </group>
);

/** Onda de fuerza (anillo que se expande de cara a +Z); t 0..1. */
export const FdOnda: React.FC<{ p: V3; t: number; r?: number; color?: string }> = ({ p, t, r = 1, color = "#ffffff" }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <mesh position={p} scale={0.6 + 0.9 * t}>
      <ringGeometry args={[r, r * 1.06, 64]} />
      <meshBasicMaterial color={color} transparent opacity={(1 - t) * 0.9} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};
