// Modelos 3D propios del short del enjuague con carbohidratos: vaso de bebida, boca con
// papilas (receptores), cronometro, signo de interrogacion, hojas de estudio, meta y cabeza.
import React from "react";
import * as THREE from "three";
import { mix3, V3 } from "../fisio/motor";
import { Tubo } from "../fisio/modelos/comun";
import { Cadena, Mol } from "../fisio/modelos/energia";
import { K } from "./marco";

export const BEBIDA_C = "#ffb03b";
export const GLU_C = K.amarillo;
export const RECEPTOR_C = K.lima;
export const PLACEBO_C = K.rosa;

/** Punto que recorre una polilinea (u 0..1). */
export const enRuta = (ruta: V3[], u: number): V3 => {
  const n = ruta.length - 1;
  const c = Math.max(0, Math.min(1, u));
  const k = Math.min(n - 1, Math.floor(c * n));
  return mix3(ruta[k], ruta[k + 1], c * n - k);
};

/** Pulsos que recorren una ruta en bucle. */
export const PulsosRuta: React.FC<{ ruta: V3[]; t: number; op: number; color?: string; n?: number; r?: number }> = ({
  ruta,
  t,
  op,
  color = "#ffffff",
  n = 3,
  r = 0.06,
}) =>
  op <= 0.01 ? null : (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <Mol key={i} p={enRuta(ruta, (((t + i / n) % 1) + 1) % 1)} color={color} r={r} brillo={1.6} op={op} />
      ))}
    </>
  );

/** Glucosa: anillo de 6 carbonos. */
export const Glucosa: React.FC<{ p: V3; escala?: number; giro?: number; op?: number }> = ({ p, escala = 1, giro = 0, op = 1 }) => (
  <group position={p} scale={escala} rotation={[giro * 0.7, giro, 0]}>
    <Cadena n={6} anillo color={GLU_C} sep={0.09} brillo={0.6} op={op} />
  </group>
);

/** Vaso de vidrio con bebida (nivel 0..1). inclina = giro en Z (rad). */
export const VasoBebida: React.FC<{ p: V3; escala?: number; nivel?: number; inclina?: number; color?: string; glu?: number }> = ({
  p,
  escala = 1,
  nivel = 0.7,
  inclina = 0,
  color = BEBIDA_C,
  glu = 0,
}) => {
  const alto = 0.8;
  const h = Math.max(0.01, alto * 0.92 * nivel);
  return (
    <group position={p} scale={escala} rotation={[0, 0, inclina]}>
      <mesh position={[0, alto / 2, 0]}>
        <cylinderGeometry args={[0.3, 0.24, alto, 40, 1, true]} />
        <meshPhysicalMaterial color="#dff6ff" transparent opacity={0.22} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 40]} />
        <meshPhysicalMaterial color="#dff6ff" transparent opacity={0.4} roughness={0.05} />
      </mesh>
      <mesh position={[0, alto, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.012, 8, 40]} />
        <meshBasicMaterial color="#e8fbff" transparent opacity={0.7} />
      </mesh>
      {nivel > 0.01 ? (
        <mesh position={[0, 0.04 + h / 2, 0]}>
          <cylinderGeometry args={[0.24 + 0.055 * (h / alto), 0.235, h, 40]} />
          <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.35} transparent opacity={0.8} roughness={0.15} clearcoat={0.6} />
        </mesh>
      ) : null}
      {glu > 0
        ? [
            [-0.08, 0.2, 0.08],
            [0.1, 0.38, -0.05],
            [-0.04, 0.5, -0.1],
          ].map((q, i) => (q[1] < h ? <Glucosa key={i} p={q as V3} escala={0.7} giro={i * 1.3} op={glu} /> : null))
        : null}
    </group>
  );
};

// ---- Boca ----------------------------------------------------------------------------------

/** Arco de la mandibula (vista desde arriba): a -1..1 de un lado al otro. Frente = +Z. */
const arco = (a: number, y: number, R = 0.62, P = 0.58): V3 => {
  const t = a * (Math.PI / 2) * 0.92;
  return [Math.sin(t) * R, y, Math.cos(t) * P - 0.08];
};

const NDIENTES = 14;
const LENGUA = { c: [0, 0.07, -0.02] as V3, rx: 0.42, ry: 0.13, rz: 0.5 };
/** Papilas sobre la lengua (posiciones fijas). */
export const PAPILAS: V3[] = (() => {
  const out: V3[] = [];
  for (let i = -4; i <= 4; i++) {
    for (let j = -4; j <= 4; j++) {
      const x = (i / 4.6) * LENGUA.rx;
      const z = (j / 4.6) * LENGUA.rz + (j % 2 ? 0.02 : 0);
      const q = 1 - (x / LENGUA.rx) ** 2 - (z / LENGUA.rz) ** 2;
      if (q < 0.12) continue;
      out.push([LENGUA.c[0] + x, LENGUA.c[1] + LENGUA.ry * Math.sqrt(q) + 0.005, LENGUA.c[2] + z]);
    }
  }
  return out;
})();

/**
 * Boca abierta estilizada vista de frente (abertura hacia +Z): labios, dientes, lengua con
 * papilas (receptores) y fondo de la cavidad. act 0..1 = receptores encendidos; pulso = tiempo.
 * traga 0..1 = marca roja de "no se traga" en la garganta.
 */
export const Boca: React.FC<{ p?: V3; escala?: number; act?: number; pulso?: number; traga?: number; abre?: number }> = ({
  p = [0, 0, 0],
  escala = 1,
  act = 0,
  pulso = 0,
  traga = 0,
  abre = 1,
}) => {
  const ySup = 0.38 + 0.3 * abre;
  const encia = (y: number) => Array.from({ length: 15 }).map((_, i) => arco(-1 + (i / 14) * 2, y));
  return (
    <group position={p} scale={escala}>
      {/* cavidad */}
      <mesh position={[0, ySup / 2, -0.12]} scale={[0.78, ySup / 2 + 0.2, 0.7]}>
        <sphereGeometry args={[1, 40, 30]} />
        <meshStandardMaterial color="#5a1624" side={THREE.BackSide} roughness={0.8} />
      </mesh>
      {/* garganta */}
      <mesh position={[0, ySup * 0.45, -0.72]}>
        <circleGeometry args={[0.16, 32]} />
        <meshBasicMaterial color="#1a0508" />
      </mesh>
      {traga > 0 ? (
        <group position={[0, ySup * 0.45, -0.66]} scale={traga}>
          {[1, -1].map((s) => (
            <mesh key={s} rotation={[0, 0, (s * Math.PI) / 4]}>
              <boxGeometry args={[0.42, 0.07, 0.04]} />
              <meshStandardMaterial color={K.rojo} emissive={K.rojo} emissiveIntensity={0.9} />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* encias */}
      <Tubo puntos={encia(0.0)} radio={0.07} color="#e07f8c" />
      <Tubo puntos={encia(ySup + 0.08)} radio={0.07} color="#e07f8c" />
      {/* dientes */}
      {Array.from({ length: NDIENTES }).map((_, i) => {
        const a = -1 + (i / (NDIENTES - 1)) * 2;
        const q = arco(a, 0, 0.6, 0.56);
        const ang = a * (Math.PI / 2) * 0.92;
        const ancho = Math.abs(a) < 0.35 ? 0.085 : 0.11;
        return (
          <group key={i}>
            <mesh position={[q[0], 0.08, q[2]]} rotation={[0, ang, 0]}>
              <boxGeometry args={[ancho, 0.12, 0.08]} />
              <meshPhysicalMaterial color="#f7f3ea" roughness={0.25} clearcoat={0.8} />
            </mesh>
            <mesh position={[q[0], ySup, q[2]]} rotation={[0, ang, 0]}>
              <boxGeometry args={[ancho, 0.12, 0.08]} />
              <meshPhysicalMaterial color="#f7f3ea" roughness={0.25} clearcoat={0.8} />
            </mesh>
          </group>
        );
      })}
      {/* lengua */}
      <mesh position={LENGUA.c} scale={[LENGUA.rx, LENGUA.ry, LENGUA.rz]}>
        <sphereGeometry args={[1, 40, 24]} />
        <meshPhysicalMaterial color="#e2717f" roughness={0.6} clearcoat={0.3} />
      </mesh>
      {PAPILAS.map((q, i) => {
        const on = act * (0.55 + 0.45 * Math.sin(pulso * 9 + i * 1.7));
        return (
          <mesh key={i} position={q}>
            <sphereGeometry args={[0.022 + 0.012 * act, 10, 8]} />
            <meshStandardMaterial color={on > 0.05 ? RECEPTOR_C : "#f29aa6"} emissive={RECEPTOR_C} emissiveIntensity={on * 1.4} />
          </mesh>
        );
      })}
      {/* labios */}
      <mesh position={[0, ySup / 2 + 0.04, 0.5]} scale={[1, (ySup / 2 + 0.17) / 0.78, 1]}>
        <torusGeometry args={[0.78, 0.09, 16, 60]} />
        <meshPhysicalMaterial color="#d35d6e" roughness={0.45} clearcoat={0.5} />
      </mesh>
    </group>
  );
};

/** Cabeza translucida de perfil (frente = +Z), para ver cerebro y boca adentro. */
export const Cabeza: React.FC<{ op?: number }> = ({ op = 0.14 }) => {
  const mat = <meshPhysicalMaterial color="#f1c7a8" transparent opacity={op} roughness={0.4} clearcoat={0.4} depthWrite={false} />;
  return (
    <group>
      <mesh position={[0, 0.05, 0.05]} scale={[1.2, 1.25, 1.45]}>
        <sphereGeometry args={[1, 48, 32]} />
        {mat}
      </mesh>
      <mesh position={[0, -1.15, 0.45]} scale={[0.95, 0.85, 1.05]}>
        <sphereGeometry args={[1, 40, 28]} />
        {mat}
      </mesh>
      <mesh position={[0, -2.1, -0.25]}>
        <cylinderGeometry args={[0.55, 0.62, 1.2, 32, 1, true]} />
        {mat}
      </mesh>
    </group>
  );
};

// ---- Cronometro ------------------------------------------------------------------------------

/**
 * Cronometro de cara a +Z. f = vueltas de la aguja (0..1 = una vuelta, en el sentido del reloj).
 * desde/hasta = sector resaltado (fracciones de vuelta desde las 12).
 */
export const Cronometro: React.FC<{ p: V3; r?: number; f: number; desde?: number; hasta?: number; color?: string; resalta?: number }> = ({
  p,
  r = 0.5,
  f,
  desde = 0,
  hasta = 0,
  color = K.lima,
  resalta = 1,
}) => {
  const largo = (hasta - desde) * Math.PI * 2;
  return (
    <group position={p}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 1.1, r * 1.1, 0.1, 48]} />
        <meshPhysicalMaterial color="#c9d3dc" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.055]}>
        <circleGeometry args={[r, 48]} />
        <meshStandardMaterial color="#0b1d21" />
      </mesh>
      {largo > 0.001 && resalta > 0 ? (
        <mesh position={[0, 0, 0.06]}>
          <ringGeometry args={[r * 0.35, r * 0.95, 48, 1, Math.PI / 2 - hasta * Math.PI * 2, largo]} />
          <meshBasicMaterial color={color} transparent opacity={0.55 * resalta} />
        </mesh>
      ) : null}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * r * 0.84, Math.cos(a) * r * 0.84, 0.065]} rotation={[0, 0, -a]}>
            <boxGeometry args={[0.03 * (r / 0.5), (i % 3 === 0 ? 0.11 : 0.05) * (r / 0.5), 0.01]} />
            <meshBasicMaterial color="#e8f4f2" />
          </mesh>
        );
      })}
      <group rotation={[0, 0, -f * Math.PI * 2]} position={[0, 0, 0.075]}>
        <mesh position={[0, r * 0.4, 0]}>
          <boxGeometry args={[0.035 * (r / 0.5), r * 0.8, 0.02]} />
          <meshStandardMaterial color={K.rojo} emissive={K.rojo} emissiveIntensity={0.7} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.09]}>
        <sphereGeometry args={[0.04 * (r / 0.5), 12, 10]} />
        <meshBasicMaterial color={K.rojo} />
      </mesh>
      {/* corona y boton */}
      <mesh position={[0, r * 1.22, 0]}>
        <cylinderGeometry args={[r * 0.09, r * 0.09, r * 0.2, 16]} />
        <meshPhysicalMaterial color="#c9d3dc" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, r * 1.36, 0]}>
        <cylinderGeometry args={[r * 0.2, r * 0.2, r * 0.1, 20]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
};

// ---- Otros ------------------------------------------------------------------------------------

const PREGUNTA: V3[] = [
  [-0.27, 0.42, 0],
  [-0.2, 0.62, 0],
  [0, 0.7, 0],
  [0.2, 0.62, 0],
  [0.27, 0.42, 0],
  [0.17, 0.24, 0],
  [0.02, 0.12, 0],
  [0, -0.05, 0],
  [0, -0.12, 0],
];

/** Signo de interrogacion en 3D. */
export const Interrogacion: React.FC<{ p: V3; escala?: number; color?: string; giro?: number }> = ({ p, escala = 1, color = K.amarillo, giro = 0 }) => (
  <group position={p} scale={escala} rotation={[0, giro, 0]}>
    <Tubo puntos={PREGUNTA} radio={0.075} color={color} emisivo={0.6} />
    <mesh position={[0, -0.34, 0]}>
      <sphereGeometry args={[0.09, 20, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
    </mesh>
  </group>
);

/** Hoja de estudio (de cara a +Z). */
export const Hoja: React.FC<{ p: V3; escala?: number; giro?: number; color?: string; op?: number }> = ({ p, escala = 1, giro = 0, color = K.cian, op = 1 }) => (
  <group position={p} scale={escala} rotation={[0, 0, giro]}>
    <mesh>
      <boxGeometry args={[0.3, 0.4, 0.012]} />
      <meshStandardMaterial color="#eef4f2" transparent={op < 1} opacity={op} />
    </mesh>
    <mesh position={[0, 0.14, 0.008]}>
      <boxGeometry args={[0.22, 0.04, 0.004]} />
      <meshBasicMaterial color={color} transparent={op < 1} opacity={op} />
    </mesh>
    {[0.06, 0.0, -0.06, -0.12].map((y) => (
      <mesh key={y} position={[0, y, 0.008]}>
        <boxGeometry args={[0.22, 0.018, 0.004]} />
        <meshBasicMaterial color="#8aa3a8" transparent={op < 1} opacity={op} />
      </mesh>
    ))}
  </group>
);

/** Arco de meta con banda a cuadros (cruza el eje X; ancho en X). */
export const Meta: React.FC<{ p: V3; ancho?: number; alto?: number }> = ({ p, ancho = 2.2, alto = 1.9 }) => (
  <group position={p}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[(s * ancho) / 2, alto / 2, 0]}>
        <cylinderGeometry args={[0.04, 0.04, alto, 12]} />
        <meshStandardMaterial color="#e8f0ee" />
      </mesh>
    ))}
    {Array.from({ length: 22 }).map((_, i) => {
      const fila = i % 2;
      const col = Math.floor(i / 2);
      return (
        <mesh key={i} position={[-ancho / 2 + (col + 0.5) * (ancho / 11), alto - 0.08 - fila * 0.14, 0]}>
          <boxGeometry args={[ancho / 11, 0.14, 0.03]} />
          <meshStandardMaterial color={(col + fila) % 2 ? "#111" : "#f4f7f2"} />
        </mesh>
      );
    })}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
      <planeGeometry args={[ancho, 0.12]} />
      <meshBasicMaterial color="#f4f7f2" />
    </mesh>
  </group>
);

/** Rombo (estimacion de un metaanalisis). */
export const Rombo: React.FC<{ p: V3; escala?: number; color?: string; brillo?: number }> = ({ p, escala = 1, color = K.naranja, brillo = 0.6 }) => (
  <mesh position={p} scale={[escala * 0.16, escala * 0.24, escala * 0.1]}>
    <octahedronGeometry args={[1, 0]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} />
  </mesh>
);
