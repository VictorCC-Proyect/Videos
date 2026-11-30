// Modelos 3D del short "¿Cuántas repeticiones son mejores para crecer?":
// atleta con mancuernas de tamaño variable y regla de rangos de repeticiones.
import React from "react";
import { V3 } from "../fisio/motor";
import { K } from "./marco";
import { Atleta } from "./modelos";
import { Mancuerna, manoHumano } from "./modelos-ventana";

/** Ciclo de curl: 0 abajo, 1 arriba. vel = repeticiones por unidad de b desde a. */
export const curlRep = (b: number, a: number, vel: number) => Math.sin((((Math.max(0, b - a) * vel) % 1) * Math.PI));

/** Repeticiones completadas (para contadores). */
export const repsHechas = (b: number, a: number, vel: number, max: number) => Math.min(max, Math.floor(Math.max(0, b - a) * vel + 0.5));

/**
 * Atleta haciendo curl con dos mancuernas de tamaño `carga` (0.2 = ligera, 0.4 = pesada).
 * k 0..1 = profundidad del curl.
 */
export const AtletaPesa: React.FC<{ k: number; carga: number; brilla?: number; colorBrillo?: string; musculo?: number; color?: string }> = ({
  k,
  carga,
  brilla = 0,
  colorBrillo,
  musculo = 0.8,
  color = "#2a2f36",
}) => {
  const c = -0.15 - 2.2 * k;
  return (
    <group>
      <Atleta ej="curl" k={k} pesa={false} brilla={brilla} colorBrillo={colorBrillo} musculo={musculo} />
      {([1, -1] as const).map((lado) => {
        const m = manoHumano([0, 0, 0.1 * lado], c, lado);
        return <Mancuerna key={lado} p={[m[0] + lado * carga * 0.12, m[1] + 0.03, m[2]]} escala={carga} color={color} />;
      })}
    </group>
  );
};

/**
 * Regla horizontal de repeticiones (de cara a +Z, eje X) de `desde` a `hasta`.
 * banda 0..1 enciende el rango de izquierda a derecha; cursor = valor marcado (o null).
 */
export const Regla: React.FC<{ ancho?: number; desde?: number; hasta?: number; marcas: number[]; banda?: number; cursor?: number | null; color?: string }> = ({
  ancho = 2.4,
  desde = 6,
  hasta = 30,
  marcas,
  banda = 0,
  cursor = null,
  color = K.lima,
}) => {
  const x = (v: number) => -ancho / 2 + ((v - desde) / (hasta - desde)) * ancho;
  return (
    <group>
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[ancho + 0.2, 0.32, 0.05]} />
        <meshPhysicalMaterial color="#0c2328" roughness={0.6} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[ancho, 0.07, 0.03]} />
        <meshStandardMaterial color="#2b3a3e" />
      </mesh>
      {banda > 0 ? (
        <mesh position={[-ancho / 2 + (ancho * banda) / 2, -0.02, 0.02]}>
          <boxGeometry args={[ancho * banda, 0.08, 0.03]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
        </mesh>
      ) : null}
      {marcas.map((v) => (
        <mesh key={v} position={[x(v), 0.07, 0.01]}>
          <boxGeometry args={[0.025, 0.14, 0.02]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {cursor !== null ? (
        <group position={[x(cursor), 0.24, 0.04]}>
          <mesh rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.07, 0.14, 3]} />
            <meshStandardMaterial color={K.amarillo} emissive={K.amarillo} emissiveIntensity={0.8} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

/** Posicion X de un valor en la Regla (para rotulos). */
export const xRegla = (v: number, ancho = 2.4, desde = 6, hasta = 30) => -ancho / 2 + ((v - desde) / (hasta - desde)) * ancho;

/** Punto de una Regla colocada en `p` (para rotulos). */
export const puntoRegla = (p: V3, v: number, dy = 0, ancho = 2.4): V3 => [p[0] + xRegla(v, ancho), p[1] + dy, p[2]];
