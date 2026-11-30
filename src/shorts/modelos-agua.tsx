// Modelos 3D propios del short "¿Bajaste 2 kg en 3 dias? No era grasa":
// granulos de glucogeno con su agua dentro de la fibra, gotas y pila de peso.
import React from "react";
import { mix, V3 } from "../fisio/motor";
import { rnd } from "../fisio/modelos/comun";
import { Glucogeno } from "../fisio/modelos/energia";
import { AguaMol } from "./modelos";
import { K } from "./marco";

export const GLUC_C = "#8f6bff";
export const AGUA_C = K.cian;

const cl = (x: number) => Math.min(1, Math.max(0, x));

/** Lugares de los granulos de glucogeno entre las miofibrillas (capa frontal). */
export const GRANULOS: V3[] = Array.from({ length: 14 }).map((_, i) => [
  (rnd(`glx${i}`) - 0.5) * 4.4,
  (rnd(`gly${i}`) - 0.5) * 4.8 - 0.7,
  0.7 + rnd(`glz${i}`) * 0.7,
]);

/**
 * Granulos de glucogeno dentro de la fibra, cada uno con 3 moleculas de agua pegadas.
 * carga 0..1 = tamano del granulo; agua 0..1 = fraccion de agua que sigue dentro
 * (al bajar, las moleculas salen hacia los lados, fuera de la fibra).
 */
export const GranulosFibra: React.FC<{ b: number; carga: number; agua: number; escala?: number }> = ({ b, carga, agua, escala = 1.5 }) => (
  <group>
    {GRANULOS.map((p, i) => {
      const c = cl(carga * 1.3 - rnd(`gc${i}`) * 0.3);
      return (
        <group key={i}>
          {c > 0.04 ? <Glucogeno p={[p[0], p[1] + Math.sin(b * 2 + i) * 0.05, p[2]]} escala={escala * mix(0.35, 1, c)} op={mix(0.5, 1, c)} /> : null}
          {[0, 1, 2].map((j) => {
            const s = cl((1 - agua) * 1.5 - rnd(`gs${i}-${j}`) * 0.5);
            if (s >= 1) return null;
            const a = j * 2.1 + i;
            const cerca: V3 = [p[0] + Math.cos(a + b * 1.5) * 0.42, p[1] + Math.sin(a + b * 1.5) * 0.42, p[2] + 0.15];
            const lejos: V3 = [p[0] >= 0 ? 6.5 : -6.5, p[1] + (rnd(`gl${i}-${j}`) - 0.5) * 2, p[2] + 0.3];
            const q: V3 = [mix(cerca[0], lejos[0], s), mix(cerca[1], lejos[1], s), mix(cerca[2], lejos[2], s)];
            return <AguaMol key={j} p={q} escala={1.2} op={1 - s * s} />;
          })}
        </group>
      );
    })}
  </group>
);

/** Gota de agua 3D (esfera + punta), de pie. */
export const Gota: React.FC<{ p: V3; escala?: number; op?: number; brillo?: number }> = ({ p, escala = 1, op = 1, brillo = 0.35 }) => (
  <group position={p} scale={escala}>
    <mesh>
      <sphereGeometry args={[0.2, 32, 24]} />
      <meshPhysicalMaterial color={AGUA_C} emissive={AGUA_C} emissiveIntensity={brillo} transparent opacity={0.85 * op} roughness={0.05} clearcoat={1} />
    </mesh>
    <mesh position={[0, 0.2, 0]}>
      <coneGeometry args={[0.172, 0.3, 32, 1, true]} />
      <meshPhysicalMaterial color={AGUA_C} emissive={AGUA_C} emissiveIntensity={brillo} transparent opacity={0.85 * op} roughness={0.05} clearcoat={1} />
    </mesh>
    <mesh position={[-0.07, 0.05, 0.15]}>
      <sphereGeometry args={[0.04, 12, 8]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.8 * op} />
    </mesh>
  </group>
);

/** Gotas que salen del cuerpo y se desvanecen (metafora de agua perdida). n gotas, k 0..1. */
export const GotasSalen: React.FC<{ k: number; n?: number; centro?: V3; seed?: string }> = ({ k, n = 10, centro = [0, 0.9, 0], seed = "gs" }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const t = cl(k * 1.8 - (i / n) * 0.8);
      if (t <= 0 || t >= 1) return null;
      const ang = rnd(`${seed}a${i}`) * Math.PI * 2;
      const ini: V3 = [centro[0] + Math.cos(ang) * 0.2, centro[1] + (rnd(`${seed}y${i}`) - 0.5) * 0.8, centro[2] + Math.sin(ang) * 0.12 + 0.1];
      const fin: V3 = [ini[0] + Math.cos(ang) * 1.3, ini[1] + 0.5 + rnd(`${seed}u${i}`) * 0.5, ini[2] + 0.4];
      return <Gota key={i} p={[mix(ini[0], fin[0], t), mix(ini[1], fin[1], t), mix(ini[2], fin[2], t)]} escala={0.55} op={Math.sin(t * Math.PI)} />;
    })}
  </group>
);

/** Pila de peso: bloque morado de glucogeno abajo y bloque de agua arriba (1 unidad = 1 kg). */
export const PilaPeso: React.FC<{ gluc: number; agua: number; ancho?: number }> = ({ gluc, agua, ancho = 0.6 }) => {
  const hg = Math.max(0.005, gluc);
  const ha = Math.max(0.005, agua);
  return (
    <group>
      <mesh position={[0, hg / 2, 0]}>
        <boxGeometry args={[ancho, hg, ancho]} />
        <meshPhysicalMaterial color={GLUC_C} emissive={GLUC_C} emissiveIntensity={0.4} roughness={0.35} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, hg + ha / 2 + 0.01, 0]}>
        <boxGeometry args={[ancho, ha, ancho]} />
        <meshPhysicalMaterial color={AGUA_C} emissive={AGUA_C} emissiveIntensity={0.3} roughness={0.05} clearcoat={1} transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, -0.03, 0]}>
        <cylinderGeometry args={[ancho * 0.95, ancho, 0.06, 40]} />
        <meshStandardMaterial color="#2b3f45" />
      </mesh>
    </group>
  );
};
