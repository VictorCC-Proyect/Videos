// Modelos 3D propios del short del FatMax: curva de oxidacion de grasa vs intensidad,
// molecula de CO2, mascarilla de calorimetria, medidor del cociente respiratorio y
// corte de fibra con mas o menos mitocondrias.
import React from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { rnd, Tubo } from "../fisio/modelos/comun";
import { Esfera } from "../fisio/modelos/energia";
import { K } from "./marco";
import { MitoCrestas } from "./modelos-principiante";

export const GRASA_C = K.amarillo;
export const CHO_C = K.morado;
export const CO2_C = "#b8c4cc";
/** Colores de las zonas 1..5 (de suave a maxima). */
export const ZONA_C = ["#43e0ff", "#47d18c", K.lima, K.naranja, K.rojo];

const cl = (x: number) => Math.min(1, Math.max(0, x));

// ---- Curva del FatMax -------------------------------------------------------------------

/**
 * Oxidacion de grasa (ilustrativa, sin unidades) segun la intensidad u (0..1):
 * sube, llega a un maximo en u = pico y cae casi a cero en la intensidad maxima.
 */
export const fatRel = (u: number, pico = 0.5) => {
  const bb = 2.2;
  const a = (bb * (pico + 0.15)) / (1 - pico);
  const f = (x: number) => Math.pow(x + 0.15, a) * Math.pow(Math.max(0, 1 - x), bb);
  return f(cl(u)) / f(pico);
};

/** Punto de la curva en coordenadas locales (centrada; ancho x alto). */
export const puntoFat = (u: number, pico = 0.5, ancho = 3.2, alto = 1.8): V3 => [-ancho / 2 + u * ancho, -alto / 2 + alto * 0.92 * fatRel(u, pico), 0];

/** Centro x de la zona z (1..5) en la curva. */
export const xZona = (z: number, ancho = 3.2) => -ancho / 2 + ((z - 0.5) / 5) * ancho;

/**
 * Ejes + curva "grasa quemada por minuto" vs intensidad. prog = cuanto esta dibujada;
 * zonas = opacidad de las franjas de las 5 zonas; resalta = zona (1..5) iluminada;
 * pico = intensidad del maximo; brilloPico = punto del FatMax; cursor = punto que recorre (u o -1).
 */
export const CurvaFatMax: React.FC<{
  prog: number;
  pico?: number;
  ancho?: number;
  alto?: number;
  zonas?: number;
  resalta?: number;
  brilloPico?: number;
  cursor?: number;
  color?: string;
  ejes?: boolean;
}> = ({ prog, pico = 0.5, ancho = 3.2, alto = 1.8, zonas = 0, resalta = 0, brilloPico = 0, cursor = -1, color = GRASA_C, ejes = true }) => {
  const n = Math.max(2, Math.round(60 * prog));
  const pts: V3[] = Array.from({ length: n }).map((_, i) => puntoFat((i / (n - 1)) * Math.max(0.02, prog), pico, ancho, alto));
  const x0 = -ancho / 2;
  const y0 = -alto / 2;
  const pp = puntoFat(pico, pico, ancho, alto);
  return (
    <group>
      {ejes ? (
        <>
          <mesh position={[0, y0 - 0.04, 0]}>
            <boxGeometry args={[ancho + 0.2, 0.035, 0.035]} />
            <meshStandardMaterial color="#cfe0dc" />
          </mesh>
          <mesh position={[ancho / 2 + 0.12, y0 - 0.04, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.06, 0.16, 12]} />
            <meshStandardMaterial color="#cfe0dc" />
          </mesh>
          <mesh position={[x0 - 0.04, 0.06, 0]}>
            <boxGeometry args={[0.035, alto + 0.2, 0.035]} />
            <meshStandardMaterial color="#cfe0dc" />
          </mesh>
          <mesh position={[x0 - 0.04, alto / 2 + 0.18, 0]}>
            <coneGeometry args={[0.06, 0.16, 12]} />
            <meshStandardMaterial color="#cfe0dc" />
          </mesh>
        </>
      ) : null}
      {zonas > 0.01
        ? ZONA_C.map((c, i) => (
            <mesh key={i} position={[xZona(i + 1, ancho), 0, -0.06]}>
              <planeGeometry args={[ancho / 5 - 0.03, alto]} />
              <meshBasicMaterial color={c} transparent opacity={zonas * (resalta === i + 1 ? 0.42 : resalta ? 0.07 : 0.14)} depthWrite={false} />
            </mesh>
          ))
        : null}
      <Tubo puntos={pts} radio={0.045} color={color} emisivo={0.7} segmentos={90} />
      {brilloPico > 0.01 ? (
        <group position={pp}>
          <Esfera p={[0, 0, 0]} r={0.07 * alto * (0.6 + 0.4 * brilloPico)} color="#ffffff" brillo={1.4} />
          <mesh>
            <sphereGeometry args={[0.2 * alto, 20, 14]} />
            <meshBasicMaterial color={color} transparent opacity={0.3 * brilloPico} depthWrite={false} />
          </mesh>
          <mesh position={[0, -(pp[1] - y0) / 2, -0.02]}>
            <boxGeometry args={[0.018, pp[1] - y0, 0.018]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.6 * brilloPico} />
          </mesh>
        </group>
      ) : null}
      {cursor >= 0 ? <Esfera p={puntoFat(cursor, pico, ancho, alto)} r={0.1} color="#ffffff" brillo={1.2} /> : null}
    </group>
  );
};

// ---- Gases respiratorios ----------------------------------------------------------------

/** CO2: carbono gris oscuro al centro y dos oxigenos rojos. */
export const CO2Mol: React.FC<{ p: V3; escala?: number; op?: number; giro?: number }> = ({ p, escala = 1, op = 1, giro = 0 }) => (
  <group position={p} scale={escala} rotation={[0, 0, giro]}>
    <Esfera p={[0, 0, 0]} r={0.08} color="#4a5560" brillo={0.3} op={op} />
    <Esfera p={[-0.13, 0, 0]} r={0.075} color="#ff5a5a" brillo={0.5} op={op} />
    <Esfera p={[0.13, 0, 0]} r={0.075} color="#ff5a5a" brillo={0.5} op={op} />
    <mesh>
      <sphereGeometry args={[0.24, 12, 10]} />
      <meshBasicMaterial color={CO2_C} transparent opacity={0.12 * op} depthWrite={false} />
    </mesh>
  </group>
);

/** Mascarilla de analisis de gases (de cara a +Z) con su manguera hasta el punto fin (coordenadas locales). */
export const Mascarilla: React.FC<{ p: V3; fin: V3; escala?: number }> = ({ p, fin, escala = 1 }) => {
  const s = escala;
  const salida: V3 = [p[0], p[1] - 0.02 * s, p[2] + 0.13 * s];
  const medio: V3 = [(salida[0] + fin[0]) / 2, Math.min(salida[1], fin[1]) - 0.25, (salida[2] + fin[2]) / 2 + 0.25];
  return (
    <group>
      <group position={p} scale={s}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]} scale={[1, 1, 0.85]}>
          <cylinderGeometry args={[0.05, 0.09, 0.1, 24]} />
          <meshPhysicalMaterial color="#1c2228" roughness={0.4} clearcoat={0.6} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0.1]}>
          <cylinderGeometry args={[0.035, 0.035, 0.06, 16]} />
          <meshStandardMaterial color={K.cian} emissive={K.cian} emissiveIntensity={0.5} />
        </mesh>
        {[-1, 1].map((q) => (
          <mesh key={q} position={[q * 0.085, 0.07, -0.03]} rotation={[0, 0, q * 0.6]}>
            <boxGeometry args={[0.02, 0.14, 0.015]} />
            <meshStandardMaterial color="#1c2228" />
          </mesh>
        ))}
      </group>
      <Tubo puntos={[salida, medio, fin]} radio={0.03 * s} color="#8fa6b2" emisivo={0.1} segmentos={40} />
    </group>
  );
};

/** Caja del analizador de gases (de cara a +Z). */
export const Analizador: React.FC<{ p: V3; escala?: number; luz?: number }> = ({ p, escala = 1, luz = 0 }) => (
  <group position={p} scale={escala}>
    <mesh>
      <boxGeometry args={[0.5, 0.34, 0.3]} />
      <meshPhysicalMaterial color="#d6dde2" roughness={0.35} clearcoat={0.6} />
    </mesh>
    <mesh position={[0, 0.03, 0.152]}>
      <planeGeometry args={[0.38, 0.18]} />
      <meshStandardMaterial color="#082027" emissive={K.lima} emissiveIntensity={0.15 + 0.5 * luz} />
    </mesh>
    {[-0.12, 0, 0.12].map((x, i) => (
      <mesh key={i} position={[x, -0.11, 0.155]}>
        <circleGeometry args={[0.025, 16]} />
        <meshBasicMaterial color={i === 0 ? K.cian : i === 1 ? K.lima : K.rojo} />
      </mesh>
    ))}
  </group>
);

/**
 * Medidor del cociente respiratorio (CO2 / O2), de cara a +Z: a la izquierda GRASA (amarillo),
 * a la derecha CARBOHIDRATOS (morado). v 0..1 = posicion de la aguja.
 */
export const MedidorRQ: React.FC<{ v: number }> = ({ v }) => {
  const n = 22;
  const ang = (f: number) => Math.PI - f * Math.PI;
  const a = ang(cl(v));
  return (
    <group>
      <mesh position={[0, 0, -0.03]}>
        <circleGeometry args={[0.85, 64, 0, Math.PI]} />
        <meshStandardMaterial color="#0d2a2f" side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: n }).map((_, i) => {
        const f = (i + 0.5) / n;
        const col = `#${new THREE.Color(GRASA_C).lerp(new THREE.Color(CHO_C), f).getHexString()}`;
        const q = ang(f);
        return (
          <mesh key={i} position={[Math.cos(q) * 0.64, Math.sin(q) * 0.64, 0]} rotation={[0, 0, q - Math.PI / 2]}>
            <boxGeometry args={[0.13, 0.16, 0.03]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.45} />
          </mesh>
        );
      })}
      <group rotation={[0, 0, a - Math.PI / 2]} position={[0, 0, 0.06]}>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[0.05, 0.56, 0.02]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.07]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

// ---- Fibra en corte con mitocondrias --------------------------------------------------

const MITO_FIB: { p: [number, number]; r: number }[] = Array.from({ length: 14 }).map((_, i) => {
  const ang = i * 2.399 + 0.4;
  const rr = 0.25 + 0.62 * Math.sqrt((i + 0.5) / 14);
  return { p: [Math.cos(ang) * rr, Math.sin(ang) * rr], r: rnd(`mf${i}`) * 3 };
});

/** Corte de una fibra muscular (disco de cara a +Z, radio 1) con n mitocondrias (0..14). */
export const FibraMitos: React.FC<{ n: number; brillo?: number }> = ({ n, brillo = 0 }) => (
  <group>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.25]}>
      <cylinderGeometry args={[1.08, 1.08, 0.5, 64]} />
      <meshPhysicalMaterial color="#b3343f" emissive="#b3343f" emissiveIntensity={0.08} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0, 0.005]}>
      <circleGeometry args={[1.0, 64]} />
      <meshStandardMaterial color="#5a1c24" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0, 0.006]}>
      <ringGeometry args={[1.0, 1.08, 64]} />
      <meshBasicMaterial color="#ff8a8a" transparent opacity={0.6} />
    </mesh>
    {MITO_FIB.slice(0, Math.floor(n)).map((m, i) => (
      <MitoCrestas key={i} p={[m.p[0], m.p[1], 0.12]} escala={0.42} rot={m.r} brillo={brillo} />
    ))}
  </group>
);
