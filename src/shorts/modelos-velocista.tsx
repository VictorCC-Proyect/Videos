// Modelos 3D del short "Velocista vs maratonista": haz de fibras con proporción de tipos,
// ADN con un gen resaltado (ACTN3), cronómetro de progreso e íconos.
import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { hexPack, rnd } from "../fisio/modelos/comun";
import { F2_COL, F2ADN } from "./modelos-fibras";
import { f3Mezcla } from "./modelos-fibras3";
import { K } from "./marco";

const cl = (x: number) => Math.min(1, Math.max(0, x));

// ---- Haz de fibras en corte con proporción de tipos ---------------------------------------

type VTipo = "I" | "IIa" | "IIx";
type VCelda = { x: number; y: number; r: number; tipo: VTipo; giro: number; d: number };

const vCeldas = (R: number, sep: number, lentas: number, iix: number, seed: string): VCelda[] =>
  hexPack(R * 0.9, sep).map(([x, y], i) => {
    const lenta = rnd(`${seed}t${i}`) < lentas;
    const tipo: VTipo = lenta ? "I" : rnd(`${seed}x${i}`) < iix ? "IIx" : "IIa";
    return {
      x: x + (rnd(`${seed}px${i}`) - 0.5) * sep * 0.1,
      y: y + (rnd(`${seed}py${i}`) - 0.5) * sep * 0.1,
      // las rápidas son algo más gruesas
      r: sep * (lenta ? 0.44 : 0.52) * (0.93 + rnd(`${seed}r${i}`) * 0.1),
      tipo,
      giro: rnd(`${seed}g${i}`),
      d: rnd(`${seed}d${i}`),
    };
  });

/** Posición (cara frontal) de la celda de un tipo más cercana a un punto (para etiquetas). */
export const vCelda = (lenta: boolean, cerca: [number, number], R = 1, lentas = 0.5, iix = 0.3, seed = "vh"): V3 => {
  const c = vCeldas(R, R * 0.15, lentas, iix, seed)
    .filter((k) => (k.tipo === "I") === lenta)
    .sort((a, b) => Math.hypot(a.x - cerca[0], a.y - cerca[1]) - Math.hypot(b.x - cerca[0], b.y - cerca[1]))[0];
  return [c.x, c.y, 0.3];
};

/**
 * Haz de fibras musculares en corte (eje en Z, cara hacia +Z) con una fracción de lentas (tipo I,
 * rojas) y, de las rápidas, una fracción IIx (blancas; el resto IIa, rosadas). sale 0..1 = las fibras
 * asoman del corte una a una; resalta = "I" | "II" apaga las del otro tipo.
 */
export const VHaz: React.FC<{
  R?: number;
  lentas: number;
  iix?: number;
  largo?: number;
  sale?: number;
  resalta?: "I" | "II" | null;
  fuerza?: number;
  seed?: string;
}> = ({ R = 1, lentas, iix = 0.3, largo = 1.6, sale = 1, resalta = null, fuerza = 0, seed = "vh" }) => {
  const sep = R * 0.15;
  const celdas = useMemo(() => vCeldas(R, sep, lentas, iix, seed), [R, sep, lentas, iix, seed]);
  return (
    <group>
      {/* perimisio (tejido conectivo) */}
      <mesh position={[0, 0, -largo / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[R, R, largo, 56]} />
        <meshPhysicalMaterial color="#efc9b8" roughness={0.6} clearcoat={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[R * 0.99, 56]} />
        <meshStandardMaterial color="#3b0d14" roughness={0.8} />
      </mesh>
      {celdas.map((c, i) => {
        const s = cl(sale * 1.8 - c.d * 0.8);
        const fr = 0.04 + 0.28 * s * (0.7 + 0.3 * c.d); // cuánto asoma
        const L = largo * 0.6 + fr;
        const col = c.tipo === "I" ? F2_COL.I : c.tipo === "IIa" ? F2_COL.IIa : F2_COL.IIx;
        const esRapida = c.tipo !== "I";
        const fuera = resalta !== null && (resalta === "I") === esRapida;
        const hex = fuera ? f3Mezcla(col, "#2a1416", fuerza * 0.75) : col;
        const glow = !fuera && resalta !== null ? fuerza : 0;
        return (
          <mesh key={i} position={[c.x, c.y, fr - L / 2]} rotation={[Math.PI / 2, c.giro, 0]}>
            <cylinderGeometry args={[c.r, c.r, L, 6]} />
            <meshPhysicalMaterial color={hex} emissive={hex} emissiveIntensity={0.08 + glow * 0.45} roughness={0.4} clearcoat={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- ADN con un gen resaltado ----------------------------------------------------------------

/** Doble hélice vertical (centro en p) con una banda que marca un gen. on 0..1 = gen encendido. */
export const ADNGen: React.FC<{ p: V3; alto?: number; r?: number; giro?: number; gen?: [number, number]; on?: number; color?: string; op?: number }> = ({
  p,
  alto = 3,
  r = 0.36,
  giro = 0,
  gen = [0.15, 0.75],
  on = 0,
  color = K.lima,
  op = 1,
}) => {
  const h = gen[1] - gen[0];
  const cy = (gen[0] + gen[1]) / 2;
  const col = f3Mezcla("#59616a", color, on);
  return (
    <group position={p}>
      <F2ADN p={[0, 0, 0]} alto={alto} r={r} giro={giro} n={Math.round(alto * 9)} brillo={0.25} />
      <mesh position={[0, cy, 0]}>
        <cylinderGeometry args={[r * 1.55, r * 1.55, h, 40, 1, true]} />
        <meshBasicMaterial color={col} transparent opacity={(0.16 + 0.22 * on) * op} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {[gen[0], gen[1]].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r * 1.55, 0.03, 8, 48]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.3 + on * 1.2} transparent={op < 1} opacity={op} />
        </mesh>
      ))}
      {on > 0.05 ? (
        <mesh position={[0, cy, 0]}>
          <sphereGeometry args={[Math.max(r * 1.8, h * 0.75), 24, 16]} />
          <meshBasicMaterial color={color} transparent opacity={0.09 * on * op} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---- Cronómetro con anillo de progreso -------------------------------------------------------

/** Cronómetro de cara a +Z. frac 0..1 = vuelta de la aguja y anillo de progreso. */
export const Cronometro: React.FC<{ p: V3; frac: number; escala?: number; color?: string }> = ({ p, frac, escala = 1, color = K.naranja }) => {
  const f = cl(frac);
  return (
    <group position={p} scale={escala}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.12, 56]} />
        <meshPhysicalMaterial color="#14262b" roughness={0.35} clearcoat={0.8} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.62, 0.06, 16, 56]} />
        <meshPhysicalMaterial color="#e8eef0" metalness={0.6} roughness={0.25} clearcoat={1} />
      </mesh>
      {/* corona y botón */}
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.16, 16]} />
        <meshStandardMaterial color="#e8eef0" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.07, 20]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
      {/* marcas */}
      {Array.from({ length: 20 }).map((_, i) => {
        const a = (i / 20) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0.07]} rotation={[0, 0, -a]}>
            <boxGeometry args={[0.025, i % 2 ? 0.05 : 0.1, 0.01]} />
            <meshBasicMaterial color="#cfe3e0" />
          </mesh>
        );
      })}
      {/* anillo de progreso (desde arriba, en sentido horario) */}
      {f > 0.002 ? (
        <group scale={[-1, 1, 1]} position={[0, 0, 0.08]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.39, 0.05, 10, 64, f * Math.PI * 2]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} />
          </mesh>
        </group>
      ) : null}
      <group rotation={[0, 0, -f * Math.PI * 2]} position={[0, 0, 0.1]}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.035, 0.42, 0.02]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.11]}>
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
};

// ---- Proteína α-actinina-3 (bastón con dos cabezas) --------------------------------------------

/** α-actinina: dímero alargado (dos cabezas en los extremos). */
export const Actinina: React.FC<{ p: V3; escala?: number; giro?: number; op?: number; color?: string }> = ({ p, escala = 1, giro = 0, op = 1, color = K.amarillo }) => (
  <group position={p} scale={escala} rotation={[0.4, giro, giro * 0.6]}>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.025, 0.025, 0.26, 10]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} transparent={op < 1} opacity={op} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.15, 0, 0]}>
        <sphereGeometry args={[0.055, 14, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} transparent={op < 1} opacity={op} />
      </mesh>
    ))}
  </group>
);
