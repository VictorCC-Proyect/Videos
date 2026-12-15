// Modelos 3D propios del short "¿Cuánta grasa ganas en una cena de Navidad?":
// mesa navideña (pavo, romeritos, velas), árbol con luces, bloques de peso y hoja de calendario.
import React from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { rnd } from "../fisio/modelos/comun";
import { Plato } from "./modelos";
import { K } from "./marco";

const MANTEL = "#b3202e";
const DORADO = "#e0b04a";

// ---- Comida -------------------------------------------------------------------

/** Pavo horneado en su charola, con piernas y guarnición. */
export const Pavo: React.FC<{ p: V3; escala?: number }> = ({ p, escala = 1 }) => (
  <group position={p} scale={escala}>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.5, 0.44, 0.04, 48]} />
      <meshPhysicalMaterial color="#e9edf0" clearcoat={0.9} roughness={0.2} />
    </mesh>
    {/* cuerpo glaseado */}
    <mesh position={[0, 0.2, 0]} scale={[0.34, 0.22, 0.27]}>
      <sphereGeometry args={[1, 40, 28]} />
      <meshPhysicalMaterial color="#a8561c" emissive="#7a3208" emissiveIntensity={0.15} roughness={0.35} clearcoat={0.9} clearcoatRoughness={0.2} />
    </mesh>
    {/* alas */}
    {[-1, 1].map((l) => (
      <mesh key={`a${l}`} position={[-0.05, 0.18, l * 0.25]} rotation={[l * 0.4, 0, 0.3]} scale={[0.16, 0.07, 0.07]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial color="#9a4c16" roughness={0.4} clearcoat={0.8} />
      </mesh>
    ))}
    {/* piernas con hueso */}
    {[-1, 1].map((l) => (
      <group key={`p${l}`} position={[0.24, 0.2, l * 0.13]} rotation={[0, l * 0.35, -0.45]}>
        <mesh scale={[0.15, 0.085, 0.085]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshPhysicalMaterial color="#9a4c16" roughness={0.35} clearcoat={0.9} />
        </mesh>
        <mesh position={[0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.1, 10]} />
          <meshStandardMaterial color="#f6efe2" />
        </mesh>
        <mesh position={[0.22, 0, 0]}>
          <sphereGeometry args={[0.03, 12, 10]} />
          <meshStandardMaterial color="#f6efe2" />
        </mesh>
      </group>
    ))}
    {/* guarnición: hojas y arándanos */}
    {Array.from({ length: 16 }).map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const r = 0.4 + rnd(`pv${i}`) * 0.04;
      const roja = i % 3 === 0;
      return (
        <mesh key={`g${i}`} position={[Math.cos(a) * r, 0.06, Math.sin(a) * r]} scale={roja ? 1 : [1.6, 0.5, 1]}>
          <sphereGeometry args={[roja ? 0.03 : 0.04, 10, 8]} />
          <meshStandardMaterial color={roja ? "#d11f3a" : "#3f8a3a"} emissive={roja ? "#d11f3a" : "#000"} emissiveIntensity={roja ? 0.25 : 0} />
        </mesh>
      );
    })}
  </group>
);

/** Plato hondo de romeritos (ramitas verdes en mole). */
export const Romeritos: React.FC<{ p: V3; escala?: number }> = ({ p, escala = 1 }) => (
  <group position={p} scale={escala}>
    <mesh position={[0, 0.12, 0]} rotation={[Math.PI, 0, 0]}>
      <sphereGeometry args={[0.22, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshPhysicalMaterial color="#e9e2d0" side={THREE.DoubleSide} roughness={0.3} clearcoat={0.6} />
    </mesh>
    <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.2, 32]} />
      <meshStandardMaterial color="#5a2016" roughness={0.5} />
    </mesh>
    {Array.from({ length: 26 }).map((_, i) => (
      <mesh
        key={i}
        position={[(rnd(`rx${i}`) - 0.5) * 0.3, 0.12 + rnd(`ry${i}`) * 0.03, (rnd(`rz${i}`) - 0.5) * 0.3]}
        rotation={[rnd(`ra${i}`) * 3, rnd(`rb${i}`) * 3, rnd(`rc${i}`) * 3]}
      >
        <cylinderGeometry args={[0.008, 0.008, 0.09, 5]} />
        <meshStandardMaterial color="#4c9a3c" />
      </mesh>
    ))}
  </group>
);

/** Vela encendida (la llama titila con b). */
export const Vela: React.FC<{ p: V3; b: number; alto?: number; color?: string; seed?: number }> = ({ p, b, alto = 0.26, color = "#f4efe2", seed = 0 }) => {
  const t = 1 + 0.12 * Math.sin(b * 40 + seed * 2.1) + 0.06 * Math.sin(b * 73 + seed);
  return (
    <group position={p}>
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.03, 24]} />
        <meshPhysicalMaterial color={DORADO} metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, alto / 2 + 0.03, 0]}>
        <cylinderGeometry args={[0.035, 0.035, alto, 20]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <group position={[0, alto + 0.07, 0]} scale={[1, t, 1]}>
        <mesh>
          <sphereGeometry args={[0.022, 12, 10]} />
          <meshBasicMaterial color="#fff6c8" />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <coneGeometry args={[0.022, 0.06, 12]} />
          <meshBasicMaterial color="#ffc23f" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.06, 12, 10]} />
          <meshBasicMaterial color="#ff9a2e" transparent opacity={0.25} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};

/** Mesa navideña: mantel rojo, camino dorado, pavo al centro, romeritos, platos y velas. */
export const MesaNavidad: React.FC<{ p?: V3; b: number; giro?: number }> = ({ p = [0, 0, 0], b, giro = 0 }) => {
  const A = 0.75;
  return (
    <group position={p} rotation={[0, giro, 0]}>
      {/* patas */}
      {[
        [-0.9, -0.4],
        [0.9, -0.4],
        [-0.9, 0.4],
        [0.9, 0.4],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, A / 2, z]}>
          <cylinderGeometry args={[0.035, 0.03, A, 12]} />
          <meshStandardMaterial color="#5a3420" />
        </mesh>
      ))}
      {/* cubierta y mantel con caida */}
      <mesh position={[0, A, 0]}>
        <boxGeometry args={[2.1, 0.04, 1.1]} />
        <meshStandardMaterial color={MANTEL} roughness={0.75} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={`f${l}`} position={[0, A - 0.14, l * 0.555]}>
          <boxGeometry args={[2.1, 0.28, 0.01]} />
          <meshStandardMaterial color={MANTEL} roughness={0.75} />
        </mesh>
      ))}
      {[-1, 1].map((l) => (
        <mesh key={`l${l}`} position={[l * 1.055, A - 0.14, 0]}>
          <boxGeometry args={[0.01, 0.28, 1.1]} />
          <meshStandardMaterial color={MANTEL} roughness={0.75} />
        </mesh>
      ))}
      <mesh position={[0, A + 0.022, 0]}>
        <boxGeometry args={[2.1, 0.005, 0.28]} />
        <meshStandardMaterial color={DORADO} emissive={DORADO} emissiveIntensity={0.15} roughness={0.4} />
      </mesh>
      {/* comida */}
      <Pavo p={[0.05, A + 0.025, 0]} escala={0.95} />
      <Romeritos p={[-0.62, A - 0.08, 0.12]} escala={0.9} />
      {[
        [0.75, 0.3],
        [-0.25, 0.36],
        [0.75, -0.3],
        [-0.75, -0.32],
      ].map(([x, z], i) => (
        <group key={`pl${i}`}>
          <Plato p={[x, A + 0.05, z]} escala={0.32} />
          <mesh position={[x + 0.16, A + 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.02, 0.18, 0.004]} />
            <meshStandardMaterial color="#cfd6da" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* copas */}
      {[
        [0.52, 0.4],
        [-0.02, 0.44],
      ].map(([x, z], i) => (
        <group key={`c${i}`} position={[x, A + 0.02, z]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.12, 8]} />
            <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.6} roughness={0.05} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.05, 0.02, 0.1, 20, 1, true]} />
            <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.038, 0.022, 0.05, 20]} />
            <meshStandardMaterial color="#8a1a2a" emissive="#8a1a2a" emissiveIntensity={0.2} />
          </mesh>
        </group>
      ))}
      <Vela p={[-0.3, A + 0.02, -0.2]} b={b} seed={1} />
      <Vela p={[0.42, A + 0.02, -0.22]} b={b} alto={0.32} color="#d92b3a" seed={2} />
      <Vela p={[0.62, A + 0.02, -0.05]} b={b} alto={0.2} seed={3} />
      <pointLight position={[0.1, A + 0.5, 0]} color="#ffb35a" intensity={3} distance={3} />
    </group>
  );
};

// ---- Arbol de Navidad -------------------------------------------------------------

const LUCES = [K.amarillo, K.rojo, K.cian, K.lima, "#ffffff"];

/** Árbol de Navidad con luces que parpadean, estrella y regalos. */
export const Arbol: React.FC<{ p: V3; b: number; escala?: number }> = ({ p, b, escala = 1 }) => {
  const capas = [
    { y: 0.55, r: 0.62, h: 0.75 },
    { y: 0.95, r: 0.5, h: 0.65 },
    { y: 1.3, r: 0.38, h: 0.55 },
    { y: 1.62, r: 0.25, h: 0.45 },
  ];
  return (
    <group position={p} scale={escala}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.3, 12]} />
        <meshStandardMaterial color="#5a3420" />
      </mesh>
      {capas.map((c, i) => (
        <mesh key={i} position={[0, c.y, 0]}>
          <coneGeometry args={[c.r, c.h, 32]} />
          <meshStandardMaterial color="#1d6b3a" roughness={0.8} />
        </mesh>
      ))}
      {Array.from({ length: 34 }).map((_, i) => {
        const u = i / 34;
        const y = 0.28 + u * 1.5;
        const r = 0.6 * (1 - u * 0.85);
        const a = u * Math.PI * 9;
        const col = LUCES[i % LUCES.length];
        const on = 0.55 + 0.45 * Math.sin(b * 18 + i * 1.7);
        return (
          <mesh key={`l${i}`} position={[Math.cos(a) * r, y, Math.sin(a) * r]}>
            <sphereGeometry args={[0.03, 10, 8]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.6 + 1.6 * on} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.92, 0]} scale={[1, 1.2, 0.5]}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial color={K.amarillo} emissive={K.amarillo} emissiveIntensity={1.4} />
      </mesh>
      {/* regalos */}
      {[
        { q: [0.5, 0.12, 0.35] as V3, s: 0.24, c: K.rojo, l: DORADO },
        { q: [-0.45, 0.1, 0.4] as V3, s: 0.2, c: "#2f6bd6", l: "#ffffff" },
        { q: [0.1, 0.09, 0.55] as V3, s: 0.18, c: K.amarillo, l: K.rojo },
      ].map((g, i) => (
        <group key={`r${i}`} position={g.q} rotation={[0, i * 0.6, 0]}>
          <mesh>
            <boxGeometry args={[g.s, g.s, g.s]} />
            <meshStandardMaterial color={g.c} roughness={0.5} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.s * 1.02, g.s * 1.02, g.s * 0.18]} />
            <meshStandardMaterial color={g.l} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.s * 0.18, g.s * 1.02, g.s * 1.02]} />
            <meshStandardMaterial color={g.l} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---- Peso y calendario ------------------------------------------------------------

/** Bloque de peso (caja) con color propio; transparente si se pide para ver lo que lleva dentro. */
export const BloquePeso: React.FC<{ p: V3; tam: V3; color: string; op?: number; brillo?: number; children?: React.ReactNode }> = ({
  p,
  tam,
  color,
  op = 1,
  brillo = 0.35,
  children,
}) => (
  <group position={p}>
    <mesh>
      <boxGeometry args={tam} />
      <meshPhysicalMaterial
        color={color}
        emissive={color}
        emissiveIntensity={brillo}
        roughness={0.3}
        clearcoat={0.7}
        transparent={op < 1}
        opacity={op}
        depthWrite={op >= 1}
      />
    </mesh>
    {children}
  </group>
);

/** Báscula de piso grande con pantalla (la lectura se pone en HTML encima). */
export const BasculaGrande: React.FC<{ p?: V3; escala?: number; brillo?: number }> = ({ p = [0, 0, 0], escala = 1, brillo = 0.3 }) => (
  <group position={p} scale={escala}>
    <mesh position={[0, 0.05, 0]}>
      <boxGeometry args={[1.4, 0.1, 1.1]} />
      <meshPhysicalMaterial color="#e8eef0" clearcoat={0.8} roughness={0.2} />
    </mesh>
    <mesh position={[0, 0.102, 0.42]}>
      <boxGeometry args={[0.46, 0.006, 0.15]} />
      <meshStandardMaterial color="#0d2a2f" emissive={K.lima} emissiveIntensity={brillo} />
    </mesh>
  </group>
);

/** Hoja de calendario de un solo día (el número va como rótulo HTML). */
export const DiaCal: React.FC<{ p: V3; escala?: number; brillo?: number; color?: string }> = ({ p, escala = 1, brillo = 0, color = K.rojo }) => (
  <group position={p} scale={escala}>
    <mesh>
      <boxGeometry args={[0.62, 0.66, 0.04]} />
      <meshStandardMaterial color="#f4f7f2" emissive="#ffffff" emissiveIntensity={0.05 + brillo * 0.2} roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.26, 0.015]}>
      <boxGeometry args={[0.62, 0.14, 0.04]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35 + brillo * 0.5} />
    </mesh>
    {[-0.18, 0.18].map((x) => (
      <mesh key={x} position={[x, 0.34, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.03, 0.01, 8, 16]} />
        <meshStandardMaterial color="#9aa6ab" metalness={0.7} roughness={0.3} />
      </mesh>
    ))}
  </group>
);
