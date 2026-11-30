// Modelos 3D del short "¿Qué pasa si duermes 5 horas y entrenas?".
import React from "react";
import { V3 } from "../fisio/motor";
import { rnd } from "../fisio/modelos/comun";
import { Mol } from "../fisio/modelos/energia";
import { K } from "./marco";
import { Atleta } from "./modelos";
import { Cama, Manta } from "./modelos-hipertrofia";
import { Luna } from "./modelos-cortisol";
import { Mancuerna } from "./modelos-ventana";
import { Cuarto, Ventana } from "./modelos-sueno";

/** Atleta acostado boca arriba en la Cama (cabeza hacia +X, sobre la almohada). */
export const ACOSTADO: V3 = [-0.85, 0.66, 0];
export const CABEZA5: V3 = [0.83, 0.68, 0];
export const BRAZO5: V3 = [0.35, 0.68, 0.26];

/** Atleta en la cama; respira suave. */
export const EnCama: React.FC<{ b: number; brilla?: number; colorBrillo?: string; musculo?: number; manta?: boolean }> = ({
  b,
  brilla = 0,
  colorBrillo = K.cian,
  musculo = 0.8,
  manta = true,
}) => {
  const respira = Math.sin(b * 16) * 0.015;
  return (
    <>
      <Cama />
      <group position={ACOSTADO} rotation={[0, -Math.PI / 2, 0]}>
        <group rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 1 + respira]}>
          <Atleta ej="parado" brilla={brilla} colorBrillo={colorBrillo} musculo={musculo} />
        </group>
      </group>
      {manta ? (
        <group position={[0, -0.02, 0]}>
          <Manta />
        </group>
      ) : null}
    </>
  );
};

/** Dormitorio de noche con ventana, luna y estrellas. */
export const Dormitorio5: React.FC = () => (
  <>
    <Cuarto color="#1a1838" />
    <group position={[-0.6, 2.1, -1.15]}>
      <Ventana />
      <Luna p={[0.35, 0.35, -0.05]} r={0.2} />
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[(rnd(`d5s${i}`) - 0.5) * 1.3, (rnd(`d5y${i}`) - 0.5) * 1.5, -0.06]}>
          <sphereGeometry args={[0.018, 6, 4]} />
          <meshBasicMaterial color="#fff6d0" />
        </mesh>
      ))}
    </group>
    <pointLight position={[0, 2.2, 0.5]} color="#8fb0ff" intensity={4} distance={6} />
  </>
);

/** Gimnasio de noche: pared, piso de goma, rack con barra, mancuernas y ventana oscura. */
export const GymNoche: React.FC<{ luz?: number }> = ({ luz = 1 }) => (
  <group>
    <mesh position={[0, 2, -1.6]}>
      <planeGeometry args={[14, 7]} />
      <meshStandardMaterial color="#1b2430" roughness={0.95} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 1.2]}>
      <planeGeometry args={[14, 6]} />
      <meshStandardMaterial color="#15181d" roughness={0.9} />
    </mesh>
    {/* rack */}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[1.55 + s * 0.55, 1.1, -1.1]}>
        <boxGeometry args={[0.08, 2.2, 0.08]} />
        <meshStandardMaterial color="#3a4452" metalness={0.5} roughness={0.4} />
      </mesh>
    ))}
    <group position={[1.55, 1.45, -1.0]} scale={1.5}>
      <Mancuerna p={[0, 0, 0]} escala={1.05} color="#2a2f36" />
    </group>
    {/* mancuernero */}
    <mesh position={[-1.6, 0.35, -1.1]}>
      <boxGeometry args={[1.3, 0.06, 0.4]} />
      <meshStandardMaterial color="#3a4452" metalness={0.5} roughness={0.4} />
    </mesh>
    {[-0.4, 0, 0.4].map((x, i) => (
      <Mancuerna key={i} p={[-1.6 + x, 0.45, -1.1]} escala={0.38} giro={Math.PI / 2} color={["#b3222f", "#2f5fb3", "#2a2f36"][i]} />
    ))}
    {/* ventana oscura con luna: es de noche */}
    <group position={[-1.5, 2.3, -1.55]} scale={0.7}>
      <Ventana />
      <Luna p={[0.3, 0.3, -0.05]} r={0.2} />
    </group>
    <pointLight position={[0, 2.8, 1]} color="#ffe2b0" intensity={5 * luz} distance={8} />
  </group>
);

/** Zzz que suben desde un punto. */
export const Zzz: React.FC<{ b: number; p: V3; op?: number }> = ({ b, p, op = 1 }) => (
  <>
    {Array.from({ length: 3 }).map((_, i) => {
      const f = (b * 2 + i / 3) % 1;
      return <Mol key={i} p={[p[0] + f * 0.3, p[1] + 0.3 + f * 0.9, p[2] + 0.1]} color="#9fb8ff" r={0.04 + f * 0.04} op={(1 - f) * op} />;
    })}
  </>
);

/** Marca de verificacion 3D (palomita). */
export const Palomita: React.FC<{ color?: string; escala?: number }> = ({ color = K.lima, escala = 1 }) => (
  <group scale={escala}>
    <mesh position={[-0.16, -0.05, 0]} rotation={[0, 0, Math.PI / 4]}>
      <boxGeometry args={[0.1, 0.32, 0.08]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
    </mesh>
    <mesh position={[0.1, 0.08, 0]} rotation={[0, 0, -Math.PI / 5]}>
      <boxGeometry args={[0.1, 0.6, 0.08]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
    </mesh>
  </group>
);
