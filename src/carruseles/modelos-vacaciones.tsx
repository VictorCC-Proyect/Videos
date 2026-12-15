// Modelos propios del carrusel "¿Qué le pasa a tu cuerpo si dejas el gym en vacaciones?":
// gorro navideño, sillón, tenis, pedestal de íconos y plato con proteína.
import React from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { K } from "../shorts/marco";
import { Huevo, Pechuga, Plato } from "../shorts/modelos";
import { F2Arroz } from "../shorts/modelos-fibras";

/** Gorro de Santa (cono rojo con borde y pompón blancos). Origen = centro del borde. */
export const GorroNavidad: React.FC<{ p: V3; escala?: number; rot?: V3 }> = ({ p, escala = 1, rot = [0, 0, 0] }) => (
  <group position={p} scale={escala} rotation={rot}>
    <mesh position={[0.02, 0.13, -0.01]} rotation={[-0.25, 0, -0.35]}>
      <coneGeometry args={[0.125, 0.3, 32]} />
      <meshPhysicalMaterial color="#d81f2c" roughness={0.6} clearcoat={0.2} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.125, 0.035, 12, 32]} />
      <meshStandardMaterial color="#f7f7f2" roughness={0.9} />
    </mesh>
    <mesh position={[0.1, 0.25, -0.05]}>
      <sphereGeometry args={[0.04, 16, 12]} />
      <meshStandardMaterial color="#f7f7f2" roughness={0.9} />
    </mesh>
  </group>
);

/** Sillón (origen = piso bajo el centro del asiento, asiento a 0.43 de alto, respaldo hacia -z). */
export const Sillon: React.FC<{ p: V3; giro?: number; color?: string }> = ({ p, giro = 0, color = "#2f6b78" }) => {
  const mat = <meshPhysicalMaterial color={color} roughness={0.75} clearcoat={0.15} />;
  return (
    <group position={p} rotation={[0, giro, 0]}>
      <mesh position={[0, 0.27, 0.0]}>
        <boxGeometry args={[0.82, 0.3, 0.7]} />
        {mat}
      </mesh>
      <mesh position={[0, 0.46, 0.04]}>
        <boxGeometry args={[0.62, 0.1, 0.6]} />
        <meshPhysicalMaterial color="#3d8594" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.72, -0.3]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.82, 0.62, 0.16]} />
        {mat}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.36, 0.56, 0.0]}>
          <boxGeometry args={[0.12, 0.22, 0.7]} />
          {mat}
        </mesh>
      ))}
      {[-1, 1].flatMap((s) =>
        [-1, 1].map((t) => (
          <mesh key={`${s}${t}`} position={[s * 0.34, 0.06, t * 0.28]}>
            <cylinderGeometry args={[0.03, 0.025, 0.12, 10]} />
            <meshStandardMaterial color="#5a3420" />
          </mesh>
        )),
      )}
    </group>
  );
};

/** Tenis (punta hacia +x). */
export const Tenis: React.FC<{ p: V3; escala?: number; giro?: number; color?: string }> = ({ p, escala = 1, giro = 0, color = K.cian }) => (
  <group position={p} scale={escala} rotation={[0, giro, 0]}>
    {/* suela */}
    <mesh position={[0, 0.04, 0]} scale={[0.36, 0.045, 0.13]}>
      <sphereGeometry args={[1, 32, 16]} />
      <meshStandardMaterial color="#f4f7f2" roughness={0.6} />
    </mesh>
    {/* cuerpo */}
    <mesh position={[-0.06, 0.12, 0]} scale={[0.3, 0.1, 0.12]}>
      <sphereGeometry args={[1, 32, 20]} />
      <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.15} roughness={0.45} clearcoat={0.4} />
    </mesh>
    {/* talón alto */}
    <mesh position={[-0.2, 0.2, 0]} scale={[0.13, 0.13, 0.115]}>
      <sphereGeometry args={[1, 24, 16]} />
      <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.15} roughness={0.45} clearcoat={0.4} />
    </mesh>
    {/* boca del tenis */}
    <mesh position={[-0.2, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.85, 1]}>
      <torusGeometry args={[0.075, 0.022, 10, 24]} />
      <meshStandardMaterial color="#1a2329" />
    </mesh>
    {/* agujetas */}
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[-0.06 + i * 0.07, 0.205 - i * 0.025, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.02, 0.012, 0.17]} />
        <meshStandardMaterial color="#f4f7f2" />
      </mesh>
    ))}
    {/* franja */}
    <mesh position={[-0.05, 0.11, 0.115]} rotation={[0, 0, 0.45]}>
      <boxGeometry args={[0.2, 0.03, 0.01]} />
      <meshStandardMaterial color={K.lima} emissive={K.lima} emissiveIntensity={0.6} />
    </mesh>
  </group>
);

/** Pedestal redondo con aro brillante para exhibir un ícono. */
export const Pedestal: React.FC<{ p: V3; color: string; r?: number }> = ({ p, color, r = 0.6 }) => (
  <group position={p}>
    <mesh position={[0, -0.07, 0]}>
      <cylinderGeometry args={[r, r * 1.06, 0.14, 48]} />
      <meshPhysicalMaterial color="#123037" roughness={0.4} clearcoat={0.6} />
    </mesh>
    <mesh position={[0, 0.001, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[r * 0.98, 0.018, 8, 64]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
    </mesh>
    <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[r * 0.96, 48]} />
      <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

/** Plato con pechuga, huevo y arroz (comida con proteína). */
export const PlatoProteina: React.FC<{ p: V3; escala?: number }> = ({ p, escala = 1 }) => (
  <group position={p} scale={escala}>
    <Plato p={[0, 0.03, 0]} />
    <Pechuga p={[-0.12, 0.13, 0.08]} escala={0.75} />
    <Huevo p={[0.24, 0.08, -0.12]} escala={0.7} />
    <F2Arroz p={[0.18, 0.07, 0.2]} escala={0.55} />
  </group>
);
