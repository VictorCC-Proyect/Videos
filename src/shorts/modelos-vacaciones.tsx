// Modelos 3D propios del short "¿Pierdes el músculo en vacaciones?":
// playa (arena, mar, sombrilla, maleta), fibra en corte que pierde glucógeno y agua,
// fibra con mionúcleos y núcleo con marcas en los genes (memoria epigenética),
// líneas de semanas (entreno/pausa), curva de recuperación, cerebro y nadador.
import React from "react";
import * as THREE from "three";
import { mix, V3 } from "../fisio/motor";
import { hexPack, rnd, Tubo } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { Glucogeno } from "../fisio/modelos/energia";
import { CilindroX } from "../fisio/modelos/musculo";
import { K } from "./marco";
import { AguaMol } from "./modelos";
import { Gota } from "./modelos-agua";
import { H_NUCLEO } from "./modelos-hipertrofia";
import { F3Nucleo } from "./modelos-fibras3";

const cl = (v: number) => Math.min(1, Math.max(0, v));

export const ARENA = "#e8c98f";
export const MAR = "#1f9fd0";
export const MARCA_C = K.lima;

// ---- Playa ---------------------------------------------------------------------------------

/** Arena (disco) con el mar detras (z < -1.6) y ondas suaves. */
export const Playa: React.FC<{ b: number; r?: number }> = ({ b, r = 6 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <circleGeometry args={[r, 64]} />
      <meshStandardMaterial color={ARENA} roughness={0.95} />
    </mesh>
    {Array.from({ length: 24 }).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(rnd(`ar${i}`) - 0.5) * r * 1.4, 0.0, (rnd(`az${i}`) - 0.3) * r * 0.9]}>
        <circleGeometry args={[0.05 + rnd(`as${i}`) * 0.08, 12]} />
        <meshStandardMaterial color="#d4b277" />
      </mesh>
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -1.6 - 12]}>
      <planeGeometry args={[60, 24]} />
      <meshPhysicalMaterial color={MAR} emissive={MAR} emissiveIntensity={0.25} roughness={0.15} clearcoat={1} />
    </mesh>
    {[0, 1, 2].map((i) => {
      const z = -1.7 - ((b * 0.6 + i / 3) % 1) * 3;
      return (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, z]}>
          <planeGeometry args={[30, 0.06]} />
          <meshBasicMaterial color="#e9fbff" transparent opacity={0.55} />
        </mesh>
      );
    })}
  </group>
);

/** Sombrilla de playa con gajos de colores. */
export const Sombrilla: React.FC<{ p: V3; escala?: number; inclina?: number }> = ({ p, escala = 1, inclina = 0.12 }) => (
  <group position={p} scale={escala} rotation={[0, 0, inclina]}>
    <mesh position={[0, 0.95, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 1.9, 12]} />
      <meshStandardMaterial color="#f4f7f2" />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => (
      <mesh key={i} position={[0, 1.95, 0]} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
        <coneGeometry args={[0.95, 0.38, 32, 1, true, 0, Math.PI / 4]} />
        <meshStandardMaterial color={i % 2 ? "#f4f7f2" : K.naranja} side={THREE.DoubleSide} roughness={0.6} />
      </mesh>
    ))}
  </group>
);

/** Maleta con asa (la parte de arriba del asa en el origen). */
export const Maleta: React.FC<{ escala?: number; color?: string }> = ({ escala = 1, color = K.cian }) => (
  <group scale={escala}>
    <mesh position={[0, -0.07, 0]}>
      <torusGeometry args={[0.05, 0.012, 8, 20, Math.PI]} />
      <meshStandardMaterial color="#2a2f36" />
    </mesh>
    <mesh position={[0, -0.3, 0]}>
      <boxGeometry args={[0.42, 0.42, 0.16]} />
      <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.2} roughness={0.35} clearcoat={0.6} />
    </mesh>
    {[-0.1, 0.1].map((x) => (
      <mesh key={x} position={[x, -0.3, 0.082]}>
        <boxGeometry args={[0.03, 0.42, 0.01]} />
        <meshStandardMaterial color="#f4f7f2" />
      </mesh>
    ))}
  </group>
);

// ---- Fibra en corte: pierde glucogeno y agua, conserva sus miofibrillas -------------------------

const MF = hexPack(0.62, 0.25);
const GRAN: V3[] = Array.from({ length: 16 }).map((_, i) => {
  const a = rnd(`fga${i}`) * Math.PI * 2;
  const rr = 0.2 + rnd(`fgr${i}`) * 0.55;
  return [Math.cos(a) * rr, 0.55 + rnd(`fgy${i}`) * 0.8, Math.sin(a) * rr];
});

/**
 * Fibra vertical abierta por arriba con sus miofibrillas (siempre las mismas).
 * glu 0..1 = glucogeno dentro; agua 0..1 = agua dentro (al bajar sale hacia fuera);
 * desinfla 0..1 = la membrana se reduce un poco; resalta 0..1 = las miofibrillas brillan (siguen ahi).
 */
export const FibraCorteAgua: React.FC<{ b: number; glu: number; agua: number; desinfla: number; resalta?: number; alto?: number }> = ({
  b,
  glu,
  agua,
  desinfla,
  resalta = 0,
  alto = 2.6,
}) => {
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
          <CilindroX key={i} radio={0.1} largo={alto * 0.98} x={alto / 2 - 0.01} y={-x} z={z} color="#c03a46" estriado={9} tapa={resalta > 0.05 ? K.lima : "#e0707a"} emisivo={resalta * 0.35} />
        ))}
      </group>
      {GRAN.map((p, i) => {
        const g = cl(glu * 1.3 - rnd(`fgc${i}`) * 0.3);
        const q: V3 = [p[0] * mix(1, 0.86, desinfla), p[1] - alto / 2 + 0.6 + Math.sin(b * 3 + i) * 0.03, p[2] * mix(1, 0.86, desinfla) + 0.05];
        return (
          <group key={i}>
            {g > 0.04 ? <Glucogeno p={q} escala={mix(0.25, 0.6, g)} op={mix(0.4, 1, g)} /> : null}
            {[0, 1].map((j) => {
              const s = cl((1 - agua) * 1.5 - rnd(`fgs${i}-${j}`) * 0.5);
              if (s >= 1) return null;
              const a = Math.atan2(p[2], p[0]) + (j - 0.5) * 0.6;
              const cerca: V3 = [q[0] + Math.cos(a + b * 2) * 0.16, q[1] + 0.1 * j, q[2] + Math.sin(a + b * 2) * 0.16];
              const lejos: V3 = [Math.cos(a) * 2.6, q[1] + 0.4 + rnd(`fgl${i}${j}`) * 0.6, Math.sin(a) * 2.6];
              return <AguaMol key={j} p={[mix(cerca[0], lejos[0], s), mix(cerca[1], lejos[1], s), mix(cerca[2], lejos[2], s)]} escala={0.9} op={1 - s * s} />;
            })}
          </group>
        );
      })}
    </group>
  );
};

/** Lugares de las gotas que salen de la fibra (para GotasFuera). */
export const GotasFuera: React.FC<{ k: number; n?: number }> = ({ k, n = 8 }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const t = cl(k * 1.6 - (i / n) * 0.6);
      if (t <= 0 || t >= 1) return null;
      const a = (i / n) * Math.PI * 2 + 0.4;
      const y = (rnd(`gf${i}`) - 0.3) * 1.6;
      return <Gota key={i} p={[Math.cos(a) * mix(0.95, 2.1, t), y + t * 0.3, Math.sin(a) * mix(0.95, 2.1, t)]} escala={0.6} op={Math.sin(t * Math.PI)} />;
    })}
  </group>
);

// ---- Fibra con mionucleos y nucleo con marcas en los genes ---------------------------------------

export const NUC_FIB: V3[] = [
  [-1.2, 0.3, 0],
  [0, 0, 0],
  [1.25, -0.25, 0],
  [-0.6, -0.55, -0.4],
  [0.7, 0.55, -0.4],
];

/**
 * Fibra horizontal (eje X) translucida con mionucleos. R = radio (tamano del musculo);
 * marcas 0..1 = los nucleos llevan puntos brillantes (marcas en sus genes).
 */
export const FibraNucleos: React.FC<{ R?: number; largo?: number; marcas?: number; op?: number }> = ({ R = 0.8, largo = 4.6, marcas = 0, op = 1 }) => (
  <group>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[R, R, largo, 64, 1, true]} />
      <meshPhysicalMaterial color="#d24a58" emissive="#d24a58" emissiveIntensity={0.12} transparent opacity={0.4 * op} depthWrite={false} side={THREE.DoubleSide} roughness={0.4} clearcoat={0.4} />
    </mesh>
    {Array.from({ length: 22 }).map((_, i) => (
      <mesh key={`e${i}`} position={[-largo / 2 + (i + 0.5) * (largo / 22), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[R * 1.002, 0.008, 6, 48]} />
        <meshStandardMaterial color="#000000" transparent opacity={0.2 * op} depthWrite={false} />
      </mesh>
    ))}
    {hexPack(R * 0.6, R * 0.32).map(([y, z], i) => (
      <mesh key={`m${i}`} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[R * 0.12, R * 0.12, largo * 0.99, 14]} />
        <meshStandardMaterial color="#9a2632" transparent opacity={0.6 * op} />
      </mesh>
    ))}
    {NUC_FIB.map((p, i) => {
      const q: V3 = [p[0], p[1] * (R / 0.8), (i < 3 ? R * 0.82 : p[2] * (R / 0.8))];
      return (
        <group key={i} position={q}>
          <mesh scale={[0.32, 0.16, 0.08]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color={H_NUCLEO} emissive={H_NUCLEO} emissiveIntensity={0.5} transparent={op < 1} opacity={op} />
          </mesh>
          {marcas > 0.02
            ? [-0.15, 0, 0.15].map((x, j) => (
                <mesh key={j} position={[x, (j - 1) * 0.04, 0.08]}>
                  <sphereGeometry args={[0.035, 12, 8]} />
                  <meshBasicMaterial color={MARCA_C} transparent opacity={marcas * op} />
                </mesh>
              ))
            : null}
        </group>
      );
    })}
  </group>
);

/** Posiciones (locales, x) de los genes en el nucleo de radio r con n genes. */
export const xGen = (i: number, n: number, r: number) => (i - (n - 1) / 2) * ((r * 1.25) / Math.max(1, n - 1));

/**
 * Nucleo con ADN y genes (F3Nucleo) + marcas sobre cada gen: una "etiqueta" en un tallo
 * que brilla. marcas[i] 0..1 = aparece la marca del gen i; pulso = latido del brillo.
 */
export const NucleoMemoria: React.FC<{ p: V3; r?: number; genes: number[]; marcas: number[]; giro?: number; pulso?: number }> = ({
  p,
  r = 1.2,
  genes,
  marcas,
  giro = 0,
  pulso = 0,
}) => (
  <group>
    <F3Nucleo p={p} r={r} giro={giro} genes={genes.map((on) => ({ color: K.cian, on }))} />
    <group position={p}>
      {marcas.map((m, i) => {
        if (m <= 0.01) return null;
        const x = xGen(i, marcas.length, r);
        const s = Math.min(1, m * 1.4);
        return (
          <group key={i} position={[x, 0.12, 0.08]} scale={s}>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.2, 8]} />
              <meshStandardMaterial color="#e9ffd0" emissive={MARCA_C} emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, 0.27, 0]}>
              <sphereGeometry args={[0.065, 16, 12]} />
              <meshStandardMaterial color={MARCA_C} emissive={MARCA_C} emissiveIntensity={1.1 + 0.6 * pulso} />
            </mesh>
            <mesh position={[0, 0.27, 0]}>
              <sphereGeometry args={[0.13, 16, 12]} />
              <meshBasicMaterial color={MARCA_C} transparent opacity={0.22 + 0.15 * pulso} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  </group>
);

// ---- Linea de semanas: entreno (lima) y pausa (cian) ------------------------------------------

/** Fila de n semanas a lo largo de X. pausa(i) = true si es semana de descanso; marca 0..1 = avance. */
export const LineaSemanas: React.FC<{ patron: boolean[]; marca: number; paso?: number }> = ({ patron, marca, paso = 0.2 }) => {
  const n = patron.length;
  return (
    <group>
      <mesh position={[0, -0.12, -0.02]}>
        <boxGeometry args={[n * paso + 0.1, 0.05, 0.05]} />
        <meshStandardMaterial color="#2b3f45" />
      </mesh>
      {patron.map((pausa, i) => {
        const on = i < marca * n - 0.01;
        const col = pausa ? K.cian : K.lima;
        return (
          <mesh key={i} position={[(i - (n - 1) / 2) * paso, 0, 0]}>
            <boxGeometry args={[paso * 0.82, pausa ? 0.08 : 0.16, 0.12]} />
            <meshStandardMaterial color={on ? col : "#34474c"} emissive={on ? col : "#000"} emissiveIntensity={on ? 0.5 : 0} />
          </mesh>
        );
      })}
    </group>
  );
};

/** x local del centro de la semana i en una LineaSemanas. */
export const xSemana = (i: number, n: number, paso = 0.2) => (i - (n - 1) / 2) * paso;

// ---- Curva de recuperacion -----------------------------------------------------------------

/** Punto de una curva que sube y se aplana; k = que tan empinada (u 0..1 a lo ancho). */
export const puntoSube = (u: number, k: number, ancho = 3.2, alto = 1.9): V3 => [
  -ancho / 2 + u * ancho,
  -alto / 2 + (alto * (1 - Math.exp(-k * u))) / (1 - Math.exp(-k)),
  0,
];

const Curva: React.FC<{ prog: number; k: number; color: string; ancho: number; alto: number; r?: number }> = ({ prog, k, color, ancho, alto, r = 0.04 }) => {
  if (prog <= 0.01) return null;
  const n = Math.max(3, Math.round(50 * prog));
  const pts: V3[] = Array.from({ length: n }).map((_, i) => puntoSube((i / (n - 1)) * prog, k, ancho, alto));
  const fin = pts[pts.length - 1];
  return (
    <group>
      <Tubo puntos={pts} radio={r} color={color} emisivo={0.7} segmentos={n * 3} />
      <mesh position={fin}>
        <sphereGeometry args={[r * 2.4, 16, 12]} />
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={1} />
      </mesh>
    </group>
  );
};

/** Ejes + curva "primera vez" (lenta) + curva "al regresar" (empinada) hasta el mismo nivel. */
export const CurvaRecupera: React.FC<{ prog1: number; prog2: number; ancho?: number; alto?: number; meta?: number }> = ({
  prog1,
  prog2,
  ancho = 3.2,
  alto = 1.9,
  meta = 1,
}) => {
  const x0 = -ancho / 2;
  const y0 = -alto / 2;
  return (
    <group>
      <mesh position={[0, y0 - 0.05, 0]}>
        <boxGeometry args={[ancho + 0.2, 0.035, 0.035]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      <mesh position={[ancho / 2 + 0.12, y0 - 0.05, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.06, 0.16, 12]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      <mesh position={[x0 - 0.05, 0.05, 0]}>
        <boxGeometry args={[0.035, alto + 0.2, 0.035]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      <mesh position={[x0 - 0.05, alto / 2 + 0.17, 0]}>
        <coneGeometry args={[0.06, 0.16, 12]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      {/* nivel alcanzado */}
      {meta > 0.01
        ? Array.from({ length: 16 }).map((_, i) => (
            <mesh key={i} position={[x0 + ((i + 0.5) * ancho) / 16, alto / 2, -0.02]}>
              <boxGeometry args={[(ancho / 16) * 0.5, 0.02, 0.02]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.6 * meta} />
            </mesh>
          ))
        : null}
      <Curva prog={prog1} k={1.6} color={K.lima} ancho={ancho} alto={alto} />
      <Curva prog={prog2} k={9} color={K.cian} ancho={ancho} alto={alto} r={0.05} />
    </group>
  );
};

// ---- Cerebro -------------------------------------------------------------------------------

const CIRC: { p: V3; r: number }[] = Array.from({ length: 34 }).map((_, i) => {
  const a = rnd(`cba${i}`) * Math.PI * 2;
  const e = (rnd(`cbe${i}`) - 0.35) * 1.3;
  const lado = i % 2 ? 1 : -1;
  return { p: [lado * (0.32 + Math.abs(Math.cos(a)) * 0.18) * Math.cos(e) * 0.95, Math.sin(e) * 0.42 + 0.08, Math.sin(a) * 0.55 * Math.cos(e)], r: 0.16 + rnd(`cbr${i}`) * 0.08 };
});

/** Cerebro estilizado (dos hemisferios con circunvoluciones). brillo = actividad. */
export const Cerebro: React.FC<{ p: V3; escala?: number; brillo?: number; op?: number }> = ({ p, escala = 1, brillo = 0, op = 1 }) => (
  <group position={p} scale={escala}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.27, 0.05, 0]} scale={[0.42, 0.42, 0.62]}>
        <sphereGeometry args={[1, 40, 30]} />
        <meshPhysicalMaterial color="#f2a3b3" emissive="#ff7fa0" emissiveIntensity={0.15 + brillo * 0.4} roughness={0.5} clearcoat={0.4} transparent={op < 1} opacity={op} />
      </mesh>
    ))}
    {CIRC.map((c, i) => (
      <mesh key={i} position={c.p}>
        <sphereGeometry args={[c.r, 16, 12]} />
        <meshPhysicalMaterial color="#ee98aa" emissive="#ff7fa0" emissiveIntensity={0.12 + brillo * 0.35} roughness={0.55} transparent={op < 1} opacity={op} />
      </mesh>
    ))}
    <mesh position={[0, -0.38, -0.18]} rotation={[0.35, 0, 0]}>
      <cylinderGeometry args={[0.09, 0.07, 0.4, 16]} />
      <meshPhysicalMaterial color="#e7a0ae" roughness={0.5} transparent={op < 1} opacity={op} />
    </mesh>
  </group>
);

// ---- Nadador y agua -----------------------------------------------------------------------

/** Nadador de crol boca abajo, cabeza hacia +X, a lo largo de X; fase = brazada (rad). */
export const Nadador: React.FC<{ fase: number; musculo?: number }> = ({ fase, musculo = 0.8 }) => {
  const g = -(fase % (Math.PI * 2));
  const pat = Math.sin(fase * 3) * 0.25;
  return (
    <group rotation={[0, Math.PI / 2, 0]}>
      <group rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -1.0]}>
        <Humano
          musculo={musculo}
          pose={{
            hombroD: [g, 0, 0.1],
            hombroI: [g + Math.PI, 0, -0.1],
            codoD: -0.3,
            codoI: -0.3,
            caderaD: [pat, 0, 0.05],
            caderaI: [-pat, 0, -0.05],
            rodillaD: 0.15,
            rodillaI: 0.15,
          }}
        />
      </group>
    </group>
  );
};

/** Superficie de agua (alberca/mar) con brillo y ondas; centrada, de lado ancho x largo. */
export const Agua: React.FC<{ b: number; ancho?: number; largo?: number }> = ({ b, ancho = 3.4, largo = 2 }) => (
  <group>
    <mesh position={[0, -0.25, 0]}>
      <boxGeometry args={[ancho, 0.5, largo]} />
      <meshPhysicalMaterial color={MAR} emissive={MAR} emissiveIntensity={0.25} transparent opacity={0.55} roughness={0.1} clearcoat={1} depthWrite={false} />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[((b * 0.8 + i / 4) % 1 - 0.5) * ancho * 0.9, 0.005, (rnd(`ow${i}`) - 0.5) * largo * 0.7]}>
        <ringGeometry args={[0.15, 0.19, 32]} />
        <meshBasicMaterial color="#e9fbff" transparent opacity={0.5} />
      </mesh>
    ))}
  </group>
);

