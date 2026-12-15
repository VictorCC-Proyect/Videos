// Modelos propios del short "¿Qué se pierde primero: la fuerza o el cardio?".
import React from "react";
import { mix, V3 } from "../fisio/motor";
import { rnd } from "../fisio/modelos/comun";
import { K } from "./marco";
import { Check } from "./modelos-mtor";

export const SANGRE_C = "#e3263a";
export const PLASMA_C = "#f2c46b";

/** Globulo rojo: disco bicóncavo (toro + centro hundido). Mira a +Z; giro en radianes. */
export const GlobuloRojo: React.FC<{ p: V3; r?: number; op?: number; giro?: number; brillo?: number }> = ({ p, r = 0.1, op = 1, giro = 0, brillo = 0.3 }) => (
  <group position={p} rotation={[giro * 0.7, giro, 0]} scale={r}>
    <mesh>
      <torusGeometry args={[0.72, 0.32, 14, 28]} />
      <meshPhysicalMaterial color={SANGRE_C} emissive={SANGRE_C} emissiveIntensity={brillo} roughness={0.35} clearcoat={0.6} transparent={op < 1} opacity={op} />
    </mesh>
    <mesh scale={[1, 1, 0.35]}>
      <sphereGeometry args={[0.75, 20, 14]} />
      <meshPhysicalMaterial color="#b3172a" emissive={SANGRE_C} emissiveIntensity={brillo * 0.6} roughness={0.4} transparent={op < 1} opacity={op} />
    </mesh>
  </group>
);

/** Bocanadas de aire que salen de la boca (de cara a +Z). ritmo = respiraciones por beat, fuerza 0..1. */
export const Aliento: React.FC<{ p: V3; b: number; ritmo: number; fuerza?: number }> = ({ p, b, ritmo, fuerza = 1 }) => (
  <group position={p}>
    {Array.from({ length: 4 }).map((_, i) => {
      const f = (b * ritmo + i / 4) % 1;
      const op = Math.min(1, f * 6) * (1 - f) * 0.5 * fuerza;
      if (op < 0.02) return null;
      return (
        <mesh key={i} position={[(rnd(`al${i}`) - 0.5) * 0.04, -0.02 - f * 0.05, 0.05 + f * 0.35]} scale={0.03 + f * 0.09}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshBasicMaterial color="#dff6ff" transparent opacity={op} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** Gotas de sudor que caen (de cara a +Z). */
export const Sudor: React.FC<{ p: V3; b: number; k: number }> = ({ p, b, k }) =>
  k > 0.02 ? (
    <group position={p}>
      {Array.from({ length: 5 }).map((_, i) => {
        const f = (b * 2.2 + rnd(`su${i}`)) % 1;
        return (
          <mesh key={i} position={[(rnd(`sx${i}`) - 0.5) * 0.3, -f * 0.5, 0.08 + rnd(`sz${i}`) * 0.05]} scale={[0.018, 0.026, 0.018]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshPhysicalMaterial color="#bfefff" emissive={K.cian} emissiveIntensity={0.4} transparent opacity={k * (1 - f) * 0.9} />
          </mesh>
        );
      })}
    </group>
  ) : null;

/**
 * Calendario de vacaciones (de cara a +Z): semanas × 7 dias. Los dias de `sesiones` (indices)
 * se encienden en orden segun marca 0..1 con una palomita.
 */
export const CalendarioVacaciones: React.FC<{ semanas: number; sesiones: number[]; marca: number; color?: string; cab?: string }> = ({
  semanas,
  sesiones,
  marca,
  color = K.lima,
  cab = K.cian,
}) => {
  const c = 0.3;
  const w = 7 * c + 0.16;
  const h = semanas * c + 0.16;
  return (
    <group>
      <mesh position={[0, -0.06, -0.04]}>
        <boxGeometry args={[w, h + 0.36, 0.05]} />
        <meshStandardMaterial color="#f4f7f2" roughness={0.6} />
      </mesh>
      <mesh position={[0, h / 2 + 0.04, -0.005]}>
        <boxGeometry args={[w, 0.22, 0.04]} />
        <meshStandardMaterial color={cab} emissive={cab} emissiveIntensity={0.35} />
      </mesh>
      {Array.from({ length: semanas * 7 }).map((_, i) => {
        const orden = sesiones.indexOf(i);
        const on = orden >= 0 ? Math.min(1, Math.max(0, marca * sesiones.length - orden) * 2) : 0;
        const x = -w / 2 + 0.08 + c / 2 + (i % 7) * c;
        const y = h / 2 - 0.08 - c / 2 - Math.floor(i / 7) * c - 0.06;
        return (
          <group key={i} position={[x, y, 0]}>
            <mesh position={[0, 0, on * 0.04]} scale={1 + on * 0.08}>
              <boxGeometry args={[c * 0.84, c * 0.84, 0.03]} />
              <meshStandardMaterial
                color={on > 0.5 ? color : orden >= 0 ? "#cfe8b0" : "#d5dcdf"}
                emissive={on > 0.5 ? color : "#000"}
                emissiveIntensity={on > 0.5 ? 0.5 : 0}
              />
            </mesh>
            {on > 0.05 ? <Check p={[0, 0, 0.08]} escala={0.32 * on} color="#0c2a2f" /> : null}
          </group>
        );
      })}
    </group>
  );
};

/** Medidor vertical tipo "bateria" (de cara a +Z): nivel 0..1, sin numeros. */
export const Medidor: React.FC<{ nivel: number; color: string; alto?: number; ancho?: number }> = ({ nivel, color, alto = 1.2, ancho = 0.34 }) => {
  const n = 8;
  const seg = (alto - 0.1) / n;
  return (
    <group>
      <mesh position={[0, alto / 2, -0.03]}>
        <boxGeometry args={[ancho + 0.1, alto + 0.1, 0.06]} />
        <meshPhysicalMaterial color="#0c2328" roughness={0.5} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, alto + 0.09, -0.03]}>
        <boxGeometry args={[ancho * 0.45, 0.08, 0.06]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      {Array.from({ length: n }).map((_, i) => {
        const k = Math.min(1, Math.max(0, nivel * n - i));
        const col = nivel < 0.4 ? K.rojo : color;
        return (
          <mesh key={i} position={[0, 0.1 + seg * (i + 0.5) - 0.05, 0.01]} scale={[1, mix(0.15, 1, k), 1]}>
            <boxGeometry args={[ancho, seg * 0.78, 0.04]} />
            <meshStandardMaterial color={k > 0.05 ? col : "#24383d"} emissive={k > 0.05 ? col : "#000"} emissiveIntensity={0.6 * k} />
          </mesh>
        );
      })}
    </group>
  );
};
