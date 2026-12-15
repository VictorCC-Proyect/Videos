// Modelos 3D del carrusel de mitos del gym: señal de prohibido, burbujas de "mito" rotas,
// burbujas de comentario con numero y un atleta pensando.
import React from "react";
import * as THREE from "three";
import { V3 } from "../fisio/motor";
import { useGeo } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { K } from "../shorts/marco";

// ---- Texturas de texto (canvas) ---------------------------------------------------------

const texCache: Record<string, THREE.CanvasTexture> = {};
const texTexto = (t: string, color: string, w = 512, h = 256, tam = 190) => {
  const clave = `${t}|${color}|${w}|${h}|${tam}`;
  if (texCache[clave]) return texCache[clave];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${tam}px Anton, Impact, 'Arial Black', sans-serif`;
  ctx.fillStyle = color;
  ctx.fillText(t, w / 2, h / 2 + tam * 0.04);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  texCache[clave] = tx;
  return tx;
};

// ---- Señal de prohibido -------------------------------------------------------------------

/** Señal 🚫 roja (aro + barra diagonal) de cara a +Z, con disco oscuro translucido. */
export const SenalProhibido: React.FC<{ p: V3; r?: number; rot?: V3; brillo?: number }> = ({ p, r = 1, rot = [0, 0, 0], brillo = 0.8 }) => (
  <group position={p} rotation={rot}>
    <mesh position={[0, 0, -0.06]}>
      <circleGeometry args={[r * 0.86, 64]} />
      <meshBasicMaterial color="#1a0608" transparent opacity={0.45} depthWrite={false} />
    </mesh>
    <mesh>
      <torusGeometry args={[r, r * 0.13, 24, 80]} />
      <meshPhysicalMaterial color={K.rojo} emissive={K.rojo} emissiveIntensity={brillo} roughness={0.25} clearcoat={0.8} />
    </mesh>
    <mesh rotation={[0, 0, Math.PI / 4]}>
      <boxGeometry args={[r * 0.24, r * 1.9, r * 0.22]} />
      <meshPhysicalMaterial color={K.rojo} emissive={K.rojo} emissiveIntensity={brillo} roughness={0.25} clearcoat={0.8} />
    </mesh>
    {/* halo */}
    <mesh position={[0, 0, -0.1]}>
      <ringGeometry args={[r * 1.1, r * 1.55, 64]} />
      <meshBasicMaterial color={K.rojo} transparent opacity={0.12 * brillo} depthWrite={false} />
    </mesh>
  </group>
);

// ---- Burbuja de comentario ----------------------------------------------------------------

const formaBurbuja = (w: number, h: number, rad: number, cola: number) => {
  const s = new THREE.Shape();
  const x0 = -w / 2;
  const y0 = -h / 2;
  s.moveTo(x0 + rad, y0);
  s.lineTo(x0 + w * 0.32, y0);
  s.lineTo(x0 + w * 0.18, y0 - cola);
  s.lineTo(x0 + w * 0.5, y0);
  s.lineTo(x0 + w - rad, y0);
  s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + rad);
  s.lineTo(x0 + w, y0 + h - rad);
  s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - rad, y0 + h);
  s.lineTo(x0 + rad, y0 + h);
  s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - rad);
  s.lineTo(x0, y0 + rad);
  s.quadraticCurveTo(x0, y0, x0 + rad, y0);
  return s;
};

/** Burbuja de comentario 3D con un texto corto al frente (de cara a +Z). */
export const BurbujaTexto: React.FC<{ p: V3; t: string; color: string; escala?: number; rot?: V3; w?: number; h?: number }> = ({
  p,
  t,
  color,
  escala = 1,
  rot = [0, 0, 0],
  w = 1,
  h = 0.8,
}) => {
  const geo = useGeo(() => {
    const g = new THREE.ExtrudeGeometry(formaBurbuja(w, h, 0.2, 0.26), { depth: 0.14, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4 });
    g.translate(0, 0, -0.07);
    return g;
  }, [w, h]);
  return (
    <group position={p} rotation={rot} scale={escala}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.3} roughness={0.3} clearcoat={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.115]}>
        <planeGeometry args={[w * 0.95, w * 0.475]} />
        <meshBasicMaterial map={texTexto(t, "#061317")} transparent depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Mitad de una burbuja rota en zigzag: lado -1 (izq) o 1 (der). */
const formaMitad = (w: number, h: number, lado: -1 | 1) => {
  const s = new THREE.Shape();
  const zig: [number, number][] = [
    [0.04, h / 2],
    [-0.07, h * 0.22],
    [0.08, 0],
    [-0.05, -h * 0.25],
    [0.03, -h / 2],
  ];
  const borde = lado * (w / 2);
  s.moveTo(zig[0][0], zig[0][1]);
  s.lineTo(borde - lado * 0.15, h / 2);
  s.quadraticCurveTo(borde, h / 2, borde, h / 2 - 0.15);
  s.lineTo(borde, -h / 2 + 0.15);
  s.quadraticCurveTo(borde, -h / 2, borde - lado * 0.15, -h / 2);
  if (lado === -1) {
    s.lineTo(-w * 0.22, -h / 2);
    s.lineTo(-w * 0.34, -h / 2 - 0.24);
    s.lineTo(-w * 0.04, -h / 2);
  }
  s.lineTo(zig[4][0], zig[4][1]);
  for (let i = 3; i >= 0; i--) s.lineTo(zig[i][0], zig[i][1]);
  return s;
};

/** Burbuja "MITO" partida en dos (las mitades separadas y giradas). */
export const BurbujaRota: React.FC<{ p: V3; escala?: number; rot?: V3; abre?: number; t?: string; color?: string }> = ({
  p,
  escala = 1,
  rot = [0, 0, 0],
  abre = 1,
  t = "MITO",
  color = "#f4f7f2",
}) => {
  const w = 1.5;
  const h = 0.75;
  const geos = useGeo(
    () =>
      ([-1, 1] as const).map((l) => {
        const g = new THREE.ExtrudeGeometry(formaMitad(w, h, l), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 });
        g.translate(0, 0, -0.06);
        return g;
      }),
    [],
  );
  const texs = useGeo(
    () =>
      ([-1, 1] as const).map((l) => {
        const tx = texTexto(t, K.rojo, 512, 256, 200).clone();
        tx.repeat.set(0.5, 1);
        tx.offset.set(l === -1 ? 0 : 0.5, 0);
        tx.needsUpdate = true;
        return tx;
      }),
    [t],
  );
  return (
    <group position={p} rotation={rot} scale={escala}>
      {([-1, 1] as const).map((l, i) => {
        const tx = texs[i];
        return (
          <group key={l} position={[l * 0.16 * abre, l * 0.05 * abre, 0]} rotation={[0, l * 0.18 * abre, -l * 0.2 * abre]}>
            <mesh geometry={geos[i]}>
              <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.12} roughness={0.35} clearcoat={0.7} />
            </mesh>
            <mesh position={[(l * w) / 4, 0, 0.1]}>
              <planeGeometry args={[w / 2, w / 2]} />
              <meshBasicMaterial map={tx} transparent depthWrite={false} />
            </mesh>
          </group>
        );
      })}
      {/* chispas de la ruptura */}
      {[
        [0.02, 0.5],
        [-0.05, -0.55],
        [0.1, 0.1],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.05]} rotation={[0, 0, i]}>
          <octahedronGeometry args={[0.05, 0]} />
          <meshBasicMaterial color={K.amarillo} />
        </mesh>
      ))}
    </group>
  );
};

// ---- Ficha 3D con numero ------------------------------------------------------------------

/** Ficha redondeada con un numero grande al frente (de cara a +Z). */
export const FichaNumero: React.FC<{ p: V3; n: number; color: string; escala?: number; rot?: V3 }> = ({ p, n, color, escala = 1, rot = [0, 0, 0] }) => (
  <group position={p} rotation={rot} scale={escala}>
    <BurbujaTexto p={[0, 0, 0]} t={String(n)} color={color} w={0.8} h={0.8} />
  </group>
);

// ---- Atleta pensando ----------------------------------------------------------------------

/** Atleta de pie con la mano derecha en la barbilla y el otro brazo cruzado. */
export const AtletaPensando: React.FC<{ brilla?: number; colorBrillo?: string }> = ({ brilla = 0.3, colorBrillo = K.lima }) => (
  <Humano
    musculo={0.8}
    brilla={brilla}
    colorBrillo={colorBrillo}
    pose={{
      hombroD: [-1.05, 0, 0.15],
      codoD: -2.35,
      hombroI: [-0.45, 0, -0.08],
      codoI: -1.55,
      caderaD: [0, 0, 0.06],
      caderaI: [0, 0, -0.06],
      rodillaD: 0,
      rodillaI: 0,
    }}
  />
);

/** Arco translucido sobre la esfera de un reloj (ventana de tiempo), de a0 a a1 en horas. */
export const ArcoVentana: React.FC<{ p: V3; r: number; h0: number; h1: number; color?: string; grosor?: number }> = ({
  p,
  r,
  h0,
  h1,
  color = K.lima,
  grosor = 0.12,
}) => {
  // horas -> angulo en el plano (12 arriba, sentido horario)
  const a0 = Math.PI / 2 - (h1 / 12) * Math.PI * 2;
  const largo = ((h1 - h0) / 12) * Math.PI * 2;
  return (
    <group position={p}>
      <mesh rotation={[0, 0, a0]}>
        <torusGeometry args={[r, grosor, 16, 96, largo]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} transparent opacity={0.9} />
      </mesh>
      <mesh rotation={[0, 0, a0]} position={[0, 0, 0.02]}>
        <ringGeometry args={[r * 0.15, r - grosor, 64, 1, 0, largo]} />
        <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
