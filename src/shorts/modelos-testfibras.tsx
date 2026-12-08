// Modelos 3D del short "¿Qué fibras tienes tú? Test rápido": íconos de las opciones (rayo y
// corredor), fichas, marcador del test, signo "?", tapa que oculta el corte, aguja de biopsia
// estilizada, contadores de repeticiones y estallido de un salto.
import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { K } from "./marco";

const cl = (x: number) => Math.min(1, Math.max(0, x));

/** Opción A (rápidas) y B (lentas): colores fijos de todo el video. */
export const TF_A = K.naranja;
export const TF_B = K.cian;

// ---- Íconos ------------------------------------------------------------------------------

/** Rayo extruido (de cara a +Z, centrado; ~0.5 de alto con escala 1). */
export const TfRayo: React.FC<{ p?: V3; escala?: number; color?: string; brillo?: number }> = ({ p = [0, 0, 0], escala = 1, color = "#ffffff", brillo = 0.6 }) => {
  const forma = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.07, 0.26);
    s.lineTo(-0.13, -0.02);
    s.lineTo(-0.01, -0.02);
    s.lineTo(-0.07, -0.26);
    s.lineTo(0.14, 0.05);
    s.lineTo(0.02, 0.05);
    s.lineTo(0.1, 0.26);
    s.closePath();
    return s;
  }, []);
  return (
    <group position={p} scale={escala}>
      <mesh position={[0, 0, -0.03]}>
        <extrudeGeometry args={[forma, { depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} />
      </mesh>
    </group>
  );
};

/** Segmento redondeado de a hacia b en el plano XY. */
const Hueso: React.FC<{ a: [number, number]; b: [number, number]; r: number; color: string; brillo: number }> = ({ a, b, r, color, brillo }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}>
      <capsuleGeometry args={[r, Math.max(0.001, L), 6, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} />
    </mesh>
  );
};

/** Corredor en 3D (ícono de perfil, mira a +X; ~0.55 de alto). fase anima la zancada. */
export const TfCorredor: React.FC<{ p?: V3; escala?: number; color?: string; brillo?: number; fase?: number }> = ({
  p = [0, 0, 0],
  escala = 1,
  color = "#ffffff",
  brillo = 0.6,
  fase = 0.6,
}) => {
  const r = 0.028;
  const s = Math.sin(fase);
  const cadera: [number, number] = [0, -0.02];
  const cuello: [number, number] = [0.05, 0.15];
  const pierna = (sg: number): [number, number][] => {
    const th = 0.75 * sg * s;
    const rod: [number, number] = [cadera[0] + 0.13 * Math.sin(th), cadera[1] - 0.13 * Math.cos(th)];
    const dob = 0.35 + 0.9 * Math.max(0, -sg * s);
    const pie: [number, number] = [rod[0] + 0.13 * Math.sin(th - dob), rod[1] - 0.13 * Math.cos(th - dob)];
    return [rod, pie];
  };
  const brazo = (sg: number): [number, number][] => {
    const th = -0.8 * sg * s;
    const codo: [number, number] = [cuello[0] + 0.09 * Math.sin(th), cuello[1] - 0.01 - 0.09 * Math.cos(th)];
    const mano: [number, number] = [codo[0] + 0.08 * Math.sin(th + 1.6), codo[1] - 0.08 * Math.cos(th + 1.6)];
    return [codo, mano];
  };
  const [r1, p1] = pierna(1);
  const [r2, p2] = pierna(-1);
  const [c1, m1] = brazo(1);
  const [c2, m2] = brazo(-1);
  const h = { r, color, brillo };
  return (
    <group position={p} scale={escala}>
      <mesh position={[0.075, 0.24, 0]}>
        <sphereGeometry args={[0.05, 18, 14]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} />
      </mesh>
      <Hueso a={cadera} b={cuello} {...h} r={r * 1.25} />
      <Hueso a={cadera} b={r1} {...h} />
      <Hueso a={r1} b={p1} {...h} />
      <Hueso a={cadera} b={r2} {...h} />
      <Hueso a={r2} b={p2} {...h} />
      <Hueso a={[cuello[0], cuello[1] - 0.01]} b={c1} {...h} r={r * 0.85} />
      <Hueso a={c1} b={m1} {...h} r={r * 0.85} />
      <Hueso a={[cuello[0], cuello[1] - 0.01]} b={c2} {...h} r={r * 0.85} />
      <Hueso a={c2} b={m2} {...h} r={r * 0.85} />
    </group>
  );
};

/** Ficha redonda de una opción (A = rayo naranja, B = corredor cian), de cara a +Z. */
export const TfFicha: React.FC<{ p?: V3; opcion: "A" | "B"; escala?: number; brillo?: number; fase?: number; giro?: number }> = ({
  p = [0, 0, 0],
  opcion,
  escala = 1,
  brillo = 0.4,
  fase = 0.6,
  giro = 0,
}) => {
  const color = opcion === "A" ? TF_A : TF_B;
  return (
    <group position={p} scale={escala} rotation={[0, giro, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.08, 48]} />
        <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={brillo} roughness={0.35} clearcoat={0.8} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.3, 0.025, 12, 48]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3 + brillo * 0.5} />
      </mesh>
      {opcion === "A" ? (
        <TfRayo p={[0, 0, 0.06]} escala={0.82} color="#061317" brillo={0} />
      ) : (
        <TfCorredor p={[-0.03, -0.04, 0.06]} escala={0.78} color="#061317" brillo={0} fase={fase} />
      )}
    </group>
  );
};

// ---- Marcador del test ----------------------------------------------------------------------

/** Posición de los textos del marcador ("A: 0" a la izquierda, "B: 0" a la derecha). */
export const tfMarcTexto = (p: V3, escala: number, lado: -1 | 1): V3 => [p[0] + lado * 0.3 * escala, p[1], p[2] + 0.1 * escala];

/** Marcador (panel de cara a +Z): ficha A a la izquierda, ficha B a la derecha. foco 0..1 por lado. */
export const TfMarcador: React.FC<{ p: V3; escala?: number; focoA?: number; focoB?: number; fase?: number }> = ({
  p,
  escala = 1,
  focoA = 0.3,
  focoB = 0.3,
  fase = 0.6,
}) => (
  <group position={p} scale={escala}>
    <mesh position={[0, 0, -0.06]}>
      <boxGeometry args={[2.1, 0.62, 0.1]} />
      <meshPhysicalMaterial color="#0a1d22" roughness={0.5} clearcoat={0.6} />
    </mesh>
    {(
      [
        [-1, TF_A, focoA],
        [1, TF_B, focoB],
      ] as const
    ).map(([l, c, f]) => (
      <group key={l}>
        <mesh position={[l * 0.525, 0, -0.005]}>
          <boxGeometry args={[1.0, 0.54, 0.02]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.15 + 0.35 * f} transparent opacity={0.18 + 0.25 * f} />
        </mesh>
        {[0.29, -0.29].map((y) => (
          <mesh key={y} position={[l * 0.525, y, 0]}>
            <boxGeometry args={[1.02, 0.03, 0.04]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.4 + 0.8 * f} />
          </mesh>
        ))}
        <mesh position={[l * 1.04, 0, 0]}>
          <boxGeometry args={[0.03, 0.61, 0.04]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.4 + 0.8 * f} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[0.03, 0.5, 0.04]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.4} />
    </mesh>
    <TfFicha p={[-0.8, 0, 0.06]} opcion="A" escala={0.72 * (1 + 0.12 * focoA)} brillo={0.25 + 0.5 * focoA} />
    <TfFicha p={[0.8, 0, 0.06]} opcion="B" escala={0.72 * (1 + 0.12 * focoB)} brillo={0.25 + 0.5 * focoB} fase={fase} />
  </group>
);

/** Fila de "píldoras" de progreso del test (n encendidas de total), de cara a +Z. */
export const TfProgreso: React.FC<{ p: V3; n: number; total?: number; escala?: number; pulso?: number }> = ({ p, n, total = 3, escala = 1, pulso = 0 }) => (
  <group position={p} scale={escala}>
    {Array.from({ length: total }).map((_, i) => {
      const on = i < n;
      const actual = i === n - 1;
      const c = on ? K.lima : "#2c474d";
      return (
        <mesh key={i} position={[(i - (total - 1) / 2) * 0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={actual ? 1 + 0.12 * pulso : 1}>
          <capsuleGeometry args={[0.07, 0.28, 6, 16]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={on ? 0.6 + 0.6 * (actual ? pulso : 0) : 0.05} />
        </mesh>
      );
    })}
  </group>
);

/** Contador de repeticiones: n bolitas en `cols` columnas; las primeras `lit` encendidas. */
export const TfPips: React.FC<{ p: V3; n: number; lit: number; cols?: number; paso?: number; r?: number; color?: string }> = ({
  p,
  n,
  lit,
  cols = 1,
  paso = 0.14,
  r = 0.05,
  color = K.lima,
}) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => {
      const on = i < lit;
      const c = on ? color : "#2c474d";
      return (
        <mesh key={i} position={[(i % cols) * paso, -Math.floor(i / cols) * paso, 0]} scale={on ? 1.1 : 0.85}>
          <sphereGeometry args={[r, 16, 12]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={on ? 0.8 : 0.05} />
        </mesh>
      );
    })}
  </group>
);

// ---- Signo de pregunta y tapa del corte -----------------------------------------------------

/** Signo "?" en 3D (de cara a +Z, ~0.6 de alto con escala 1). */
export const TfInterroga: React.FC<{ p?: V3; escala?: number; color?: string; brillo?: number; giro?: number; op?: number }> = ({
  p = [0, 0, 0],
  escala = 1,
  color = K.lima,
  brillo = 0.7,
  giro = 0,
  op = 1,
}) => {
  const mat = <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} transparent={op < 1} opacity={op} />;
  return (
    <group position={p} scale={escala} rotation={[0, giro, 0]}>
      <mesh position={[0, 0.14, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.13, 0.045, 14, 40, Math.PI * 1.5]} />
        {mat}
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.14, 16]} />
        {mat}
      </mesh>
      <mesh position={[0, -0.24, 0]}>
        <sphereGeometry args={[0.055, 16, 12]} />
        {mat}
      </mesh>
    </group>
  );
};

/**
 * Tapa redonda que oculta un corte de radio r (de cara a +Z) con un "?" encima.
 * abre 0..1 la levanta girando sobre su borde superior y la desvanece.
 */
export const TfTapa: React.FC<{ r: number; abre?: number; giro?: number; color?: string }> = ({ r, abre = 0, giro = 0, color = K.lima }) => {
  const a = cl(abre);
  if (a >= 0.999) return null;
  const op = 1 - a;
  return (
    <group position={[0, r * 1.06, 0]} rotation={[-a * 1.6, 0, 0]}>
      <group position={[0, -r * 1.06, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[r * 1.06, r * 1.06, 0.06, 64]} />
          <meshPhysicalMaterial color="#17343a" roughness={0.45} clearcoat={0.7} transparent opacity={0.97 * op} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <torusGeometry args={[r * 1.06, 0.025, 12, 64]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} transparent opacity={op} />
        </mesh>
        <TfInterroga p={[0, 0, 0.1]} escala={r * 1.5} giro={giro} op={op} color={color} />
      </group>
    </group>
  );
};

// ---- Biopsia estilizada ------------------------------------------------------------------------

/**
 * Aguja de biopsia estilizada a lo largo de X: la punta en el origen del grupo, el mango hacia +X.
 * fuera = distancia de la punta respecto de p (positivo = afuera). muestra 0..1 = la pequeña
 * muestra de músculo visible en la ventana de la punta.
 */
export const TfAguja: React.FC<{ p: V3; fuera?: number; muestra?: number; escala?: number; inclina?: number }> = ({ p, fuera = 0, muestra = 0, escala = 1, inclina = 0 }) => (
  <group position={p} rotation={[0, 0, inclina]}>
    <group position={[fuera, 0, 0]} scale={escala}>
      {/* punta */}
      <mesh position={[0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.018, 0.08, 20]} />
        <meshStandardMaterial color="#e8eef0" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* cánula */}
      <mesh position={[0.43, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.7, 20]} />
        <meshStandardMaterial color="#dfe7ea" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* ventana con la muestra */}
      {muestra > 0.01 ? (
        <mesh position={[0.15, 0, 0.012]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.012, 0.09 * muestra, 6, 12]} />
          <meshStandardMaterial color="#d2566a" emissive="#d2566a" emissiveIntensity={0.5} />
        </mesh>
      ) : null}
      {/* mango */}
      <mesh position={[0.86, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.16, 24]} />
        <meshPhysicalMaterial color={K.lima} roughness={0.35} clearcoat={0.8} />
      </mesh>
      <mesh position={[1.02, 0, 0]}>
        <boxGeometry args={[0.07, 0.24, 0.1]} />
        <meshPhysicalMaterial color="#e8eef0" roughness={0.35} clearcoat={0.8} />
      </mesh>
    </group>
  </group>
);

// ---- Estallido de un salto --------------------------------------------------------------------

/** Anillo que se expande en el piso (plano XZ) y rayitas hacia fuera; t 0..1. */
export const TfEstallido: React.FC<{ p: V3; t: number; color?: string; r?: number }> = ({ p, t, color = TF_A, r = 0.5 }) => {
  if (t <= 0 || t >= 1) return null;
  const op = 1 - t;
  return (
    <group position={p}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={0.2 + t}>
        <torusGeometry args={[r, 0.03, 8, 40]} />
        <meshBasicMaterial color={color} transparent opacity={op} depthWrite={false} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const d = r * (0.4 + 1.1 * t);
        return (
          <mesh key={i} position={[Math.cos(a) * d, 0.12 + 0.25 * t, Math.sin(a) * d]} rotation={[0, -a, 0.9]}>
            <boxGeometry args={[0.03, 0.16, 0.03]} />
            <meshBasicMaterial color={color} transparent opacity={op} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
