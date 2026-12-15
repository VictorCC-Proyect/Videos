// Modelos 3D del carrusel Fibras. Colores fijos por tipo: I = ROJO, IIa = MORADO, IIx = BLANCO.
import React, { useMemo } from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { hexPack, rnd, Tubo } from "../fisio/modelos/comun";
import { Mitocondria } from "../fisio/modelos/musculo";

/** Color 3D de cada tipo de fibra. */
export const FC = { I: "#d0202f", IIa: "#8d3cff", IIx: "#f6f1ea" };
/** Color para chips/etiquetas (más claro, se lee sobre fondo oscuro). */
export const FC_TXT = { I: "#ff4d5e", IIa: "#b48cff", IIx: "#ffffff" };
export type Tipo = "I" | "IIa" | "IIx";
const TIPOS: Tipo[] = ["I", "IIa", "IIx"];

const cl = (v: number) => Math.min(1, Math.max(0, v));

/** Tipo de la celda i según fracciones [I, IIa] (el resto IIx). */
const tipoDe = (seed: string, i: number, fr: [number, number]): Tipo => {
  const u = rnd(`${seed}t${i}`);
  return u < fr[0] ? "I" : u < fr[0] + fr[1] ? "IIa" : "IIx";
};

/**
 * Corte transversal de un músculo (eje Z, cara hacia +Z) con fibras de los 3 colores que asoman.
 * fr = fracción [I, IIa] (el resto IIx); sale 0..1 = cuánto asoman; mito = puntos naranjas en las rojas.
 */
export const CorteTri: React.FC<{ R?: number; fr?: [number, number]; largo?: number; sale?: number; mito?: number; brillo?: number; seed?: string }> = ({
  R = 1,
  fr = [0.4, 0.33],
  largo = 1.4,
  sale = 1,
  mito = 0,
  brillo = 0.12,
  seed = "ct",
}) => {
  const sep = R * 0.15;
  const celdas = useMemo(
    () =>
      hexPack(R * 0.92, sep).map(([x, y], i) => {
        const tipo = tipoDe(seed, i, fr);
        return {
          x: x + (rnd(`${seed}px${i}`) - 0.5) * sep * 0.1,
          y: y + (rnd(`${seed}py${i}`) - 0.5) * sep * 0.1,
          r: sep * (tipo === "I" ? 0.44 : 0.52) * (0.93 + rnd(`${seed}r${i}`) * 0.1),
          tipo,
          giro: rnd(`${seed}g${i}`),
          d: rnd(`${seed}d${i}`),
        };
      }),
    [R, sep, fr, seed],
  );
  return (
    <group>
      <mesh position={[0, 0, -largo / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[R, R, largo, 64]} />
        <meshPhysicalMaterial color="#efc9b8" roughness={0.6} clearcoat={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[R * 0.99, 64]} />
        <meshStandardMaterial color="#2a0a10" roughness={0.8} />
      </mesh>
      {celdas.map((c, i) => {
        const s = cl(sale * 1.8 - c.d * 0.8);
        const f = 0.04 + 0.28 * R * s * (0.7 + 0.3 * c.d);
        const L = largo * 0.6 + f;
        const hex = FC[c.tipo];
        return (
          <group key={i} position={[c.x, c.y, 0]}>
            <mesh position={[0, 0, f - L / 2]} rotation={[Math.PI / 2, c.giro, 0]}>
              <cylinderGeometry args={[c.r, c.r, L, 6]} />
              <meshPhysicalMaterial color={hex} emissive={hex} emissiveIntensity={brillo + (c.tipo === "IIx" ? 0.05 : 0.12)} roughness={0.4} clearcoat={0.5} />
            </mesh>
            {mito > 0 && c.tipo !== "IIx"
              ? Array.from({ length: c.tipo === "I" ? 3 : 2 }).map((_, k, arr) => {
                  const a = (k / arr.length) * Math.PI * 2 + c.giro * 6;
                  const d = c.r * 0.48;
                  return (
                    <mesh key={k} position={[Math.cos(a) * d, Math.sin(a) * d, f + 0.012]} rotation={[0, 0, a + 1.2]} scale={[1.7 * mito, mito, 0.6 * mito]}>
                      <sphereGeometry args={[c.r * 0.2, 10, 8]} />
                      <meshStandardMaterial color="#ff9a3d" emissive="#ff9a3d" emissiveIntensity={0.6} />
                    </mesh>
                  );
                })
              : null}
          </group>
        );
      })}
    </group>
  );
};

let texCache: THREE.Texture | null = null;
/** Estriado en grises (se multiplica por el color de la fibra). */
const texEstria = () => {
  if (texCache) return texCache;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 4;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 128, 4);
  ctx.fillStyle = "#bdb3b0";
  ctx.fillRect(26, 0, 76, 4);
  ctx.fillStyle = "#8a7e7c";
  ctx.fillRect(0, 0, 5, 4);
  ctx.fillRect(123, 0, 5, 4);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  texCache = t;
  return t;
};

/**
 * Una fibra muscular horizontal (a lo largo de X, centro en el origen) vista "por dentro":
 * miofibrillas estriadas del color del tipo, membrana translúcida y mitocondrias entre ellas.
 * mito = n.o de mitocondrias; brillo = resplandor del color.
 */
export const FibraTipo: React.FC<{ tipo: Tipo; L?: number; R?: number; mito?: number; brillo?: number; seed?: string }> = ({
  tipo,
  L = 3.2,
  R = 0.5,
  mito = 0,
  brillo = 0.15,
  seed = "ft",
}) => {
  const col = FC[tipo];
  const rep = Math.round(L * 5);
  const tex = useMemo(() => {
    const t = texEstria().clone();
    t.needsUpdate = true;
    t.repeat.set(rep, 1);
    return t;
  }, [rep]);
  const fib = useMemo(() => hexPack(R * 0.74, R * 0.2), [R]);
  const rf = R * 0.085;
  const emi = tipo === "IIx" ? brillo * 0.5 : brillo;
  return (
    <group>
      {/* miofibrillas (el centro de la fibra) */}
      {fib.map(([y, z], i) => (
        <mesh key={i} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[rf, rf, L * 0.995, 10, 1]} />
          <meshPhysicalMaterial color={col} map={tex} emissive={col} emissiveIntensity={emi} roughness={0.45} clearcoat={0.4} />
        </mesh>
      ))}
      {/* mitocondrias entre las miofibrillas y la membrana */}
      {Array.from({ length: mito }).map((_, i) => {
        const a = rnd(`${seed}a${i}`) * Math.PI * 2;
        const x = (rnd(`${seed}x${i}`) - 0.5) * L * 0.86;
        const d = R * 0.83;
        return (
          <Mitocondria key={`m${i}`} pos={[x, Math.cos(a) * d, Math.sin(a) * d]} rot={[a, (rnd(`${seed}r${i}`) - 0.5) * 0.6, 0]} escala={R * 0.42} />
        );
      })}
      {/* membrana translúcida */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[R, R, L, 48, 1, true]} />
        <meshPhysicalMaterial color={col} map={tex} emissive={col} emissiveIntensity={emi * 0.6} transparent opacity={0.28} roughness={0.3} clearcoat={0.6} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* corte frontal (derecha): miofibrillas en sección */}
      <mesh position={[L / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[R * 0.96, R * 1.02, 48]} />
        <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.3} side={THREE.DoubleSide} />
      </mesh>
      {/* borde iluminado de la membrana */}
      <mesh position={[-L / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[R, 48]} />
        <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.2} roughness={0.6} />
      </mesh>
    </group>
  );
};

/** Rayo (destello de fuerza) en el plano XY, de cara a +Z. */
export const Rayo: React.FC<{ p: V3; escala?: number; color?: string; giro?: number }> = ({ p, escala = 1, color = "#fff27a", giro = 0 }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [
      [0.12, 0.6],
      [-0.22, 0.02],
      [0.0, 0.02],
      [-0.14, -0.6],
      [0.24, 0.1],
      [0.02, 0.1],
      [0.2, 0.6],
    ];
    s.moveTo(...pts[0]);
    pts.slice(1).forEach((q) => s.lineTo(...q));
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  }, []);
  return (
    <group position={p} scale={escala} rotation={[0, 0, giro]}>
      <mesh geometry={geo} position={[0, 0, -0.04]}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 0, -0.1]}>
        <circleGeometry args={[0.62, 40]} />
        <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Halo plano de luz detrás de algo (de cara a +Z). */
export const Halo: React.FC<{ p: V3; r: number; color: string; op?: number }> = ({ p, r, color, op = 0.22 }) => (
  <group position={p}>
    {[1, 0.72, 0.45].map((k, i) => (
      <mesh key={i} position={[0, 0, -i * 0.001]}>
        <circleGeometry args={[r * k, 48]} />
        <meshBasicMaterial color={color} transparent opacity={op * (0.45 + i * 0.3)} depthWrite={false} />
      </mesh>
    ))}
  </group>
);

/**
 * Músculo (huso a lo largo de X) cortado en su extremo derecho: en el corte se ven los haces;
 * de él sale un haz (fascículo) y del haz salen las fibras como hilos de los 3 colores.
 * Origen = centro del corte del músculo.
 */
export const MusculoHilos: React.FC<{ seed?: string }> = ({ seed = "mh" }) => {
  const Rm = 0.95;
  const Lm = 2.6;
  // perfil del huso (de x = -Lm a 0), con tendón a la izquierda
  const perfil = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30; // 0 = punta (tendón), 1 = corte
      const r = Rm * Math.pow(Math.sin(Math.min(1, u * 1.35) * (Math.PI / 2)), 1.1) + 0.06;
      pts.push(new THREE.Vector2(r, -Lm + u * Lm));
    }
    return pts;
  }, []);
  // haces vistos en el corte
  const haces = useMemo(() => hexPack(Rm * 0.82, Rm * 0.36), []);
  // haz que sale (centrado algo arriba-adelante en el corte)
  const Rh = Rm * 0.3;
  const sale = 1.1;
  // hilos (fibras) que salen del haz y se abren
  const hilos = useMemo(
    () =>
      hexPack(Rh * 0.78, Rh * 0.3).map(([y, z], i) => {
        const tipo = TIPOS[i % 3];
        const ang = Math.atan2(z, y) + (rnd(`${seed}aa${i}`) - 0.5) * 0.5;
        const abre = 0.55 + rnd(`${seed}ab${i}`) * 0.75;
        const largo = 1.5 + rnd(`${seed}l${i}`) * 0.7;
        const pts: V3[] = Array.from({ length: 9 }).map((_, k) => {
          const u = k / 8;
          const sp = Math.pow(u, 1.5) * abre;
          const ond = Math.sin(u * Math.PI * 1.5 + i) * 0.06 * u;
          return [u * largo, y + Math.cos(ang) * sp + ond, z + Math.sin(ang) * sp * 0.6];
        });
        return { tipo, pts };
      }),
    [Rh, seed],
  );
  return (
    <group>
      {/* vientre del músculo (LatheGeometry gira alrededor de Y: lo tumbamos sobre X) */}
      <group rotation={[0, 0, -Math.PI / 2]}>
        <mesh>
          <latheGeometry args={[perfil, 64]} />
          <meshPhysicalMaterial color="#b3222f" emissive="#6a0f18" emissiveIntensity={0.25} roughness={0.42} clearcoat={0.5} side={THREE.DoubleSide} />
        </mesh>
        {/* fascia: estrías longitudinales claras */}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const pts: V3[] = perfil.filter((_, k) => k % 3 === 0 || k === perfil.length - 1).map((v) => [Math.cos(a) * (v.x + 0.004), v.y, Math.sin(a) * (v.x + 0.004)]);
          return <Tubo key={i} puntos={pts} radio={0.008} color="#f0b3a6" opacidad={0.55} />;
        })}
        {/* tendón */}
        <mesh position={[0, -Lm - 0.35, 0]}>
          <cylinderGeometry args={[0.07, 0.045, 0.75, 20]} />
          <meshStandardMaterial color="#efe2cf" roughness={0.5} />
        </mesh>
      </group>
      {/* cara del corte (mira a +X): epimisio claro y haces */}
      <group rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, 0.003]}>
          <circleGeometry args={[Rm + 0.06, 64]} />
          <meshStandardMaterial color="#f2cdbd" roughness={0.6} />
        </mesh>
        {haces.map(([x, y], i) => {
          return (
            <group key={i} position={[x, y, 0.006]}>
              <mesh>
                <circleGeometry args={[Rm * 0.165, 32]} />
                <meshStandardMaterial color="#9c1c29" roughness={0.6} />
              </mesh>
              {Array.from({ length: 7 }).map((_, k) => {
                const a = (k / 6) * Math.PI * 2;
                const d = k === 6 ? 0 : Rm * 0.09;
                const t = TIPOS[Math.floor(rnd(`${seed}h${i}_${k}`) * 3)];
                return (
                  <mesh key={k} position={[Math.cos(a) * d, Math.sin(a) * d, 0.004]}>
                    <circleGeometry args={[Rm * 0.04, 6]} />
                    <meshStandardMaterial color={FC[t]} emissive={FC[t]} emissiveIntensity={0.2} />
                  </mesh>
                );
              })}
            </group>
          );
        })}
      </group>
      {/* haz que sale del corte */}
      <group position={[0, 0, 0]}>
        <mesh position={[sale / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[Rh, Rh, sale, 40, 1, true]} />
          <meshPhysicalMaterial color="#f3c3b3" transparent opacity={0.45} roughness={0.4} clearcoat={0.5} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        {/* fibras dentro del haz + hilos que se abren */}
        {hilos.map((h, i) => {
          const [, y, z] = h.pts[0];
          const pts: V3[] = [[0.02, y, z], [sale * 0.5, y, z], ...h.pts.map(([x, yy, zz]) => [x + sale, yy, zz] as V3)];
          return <Tubo key={i} puntos={pts} radio={Rh * 0.12} color={FC[h.tipo]} emisivo={h.tipo === "IIx" ? 0.1 : 0.3} segmentos={80} />;
        })}
      </group>
    </group>
  );
};
