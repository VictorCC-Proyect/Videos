// Modelos 3D del short "¿Por qué te estancas? Chocar contra el muro":
// gráfica de supercompensación (línea base punteada), muro de ladrillos, Milón de Crotona con
// un ternero que crece hasta buey, y bloques de 4 semanas con semana de descarga.
import React from "react";
import { mix, V3 } from "../fisio/motor";
import { rnd, Tubo } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { Esfera } from "../fisio/modelos/energia";
import { K } from "./marco";

const cl = (v: number) => Math.min(1, Math.max(0, v));
const suave = (t: number) => t * t * (3 - 2 * t);

// ---- Curvas -------------------------------------------------------------------------------

export type Curva = (u: number) => number;

/** Curva suave que pasa por los puntos [u, y] (u creciente, 0..1). */
export const porPuntos =
  (pts: [number, number][]): Curva =>
  (u) => {
    if (u <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [u1, y1] = pts[i];
      if (u <= u1) {
        const [u0, y0] = pts[i - 1];
        return mix(y0, y1, suave((u - u0) / (u1 - u0)));
      }
    }
    return pts[pts.length - 1][1];
  };

/** Fases del ciclo de supercompensación (en u). */
export const FASES = { carga: [0.12, 0.34], recupera: [0.34, 0.58], supera: [0.58, 0.82] } as const;

/** Ciclo completo: base, cae (carga), vuelve a la base (recuperación), la sobrepasa (supercompensación). */
export const CICLO = porPuntos([
  [0, 0],
  [0.12, 0],
  [0.34, -0.62],
  [0.58, 0],
  [0.8, 0.42],
  [1, 0.36],
]);

/** Misma carga siempre: la curva casi no se mueve de la base. */
export const PLANO: Curva = (u) => 0.04 * Math.sin(u * Math.PI * 12) * Math.min(1, u * 8);

/** Cargas muy seguidas sin recuperarse: cada caída empieza antes de volver a la base. */
export const SOBRE = porPuntos([
  [0, 0],
  [0.08, 0],
  [0.2, -0.45],
  [0.27, -0.2],
  [0.39, -0.62],
  [0.46, -0.4],
  [0.58, -0.82],
  [0.65, -0.62],
  [0.77, -1.02],
  [0.84, -0.84],
  [1, -1.18],
]);

/** Progreso que sube y choca contra el muro (u ≈ 0.6). */
export const CONTRA_MURO = porPuntos([
  [0, -0.85],
  [0.22, -0.2],
  [0.42, 0.22],
  [0.58, 0.4],
  [1, 0.42],
]);

export const puntoGrafica = (f: Curva, u: number, ancho = 3.4, alto = 1): V3 => [-ancho / 2 + u * ancho, f(u) * alto, 0];

/** Bandas de color detrás de la gráfica (a..z en u). */
export type Banda = { a: number; z: number; color: string; op: number };

/**
 * Gráfica 3D (de cara a +Z): eje horizontal abajo, curva dibujada hasta prog, línea base punteada en y = 0.
 * alto escala la curva; piso = altura del eje (en unidades de alto).
 */
export const GraficaSC: React.FC<{
  f: Curva;
  prog: number;
  ancho?: number;
  alto?: number;
  base?: number;
  piso?: number;
  bandas?: Banda[];
  color?: string;
  punta?: number;
}> = ({ f, prog, ancho = 3.4, alto = 1, base = 1, piso = -1.0, bandas = [], color = K.lima, punta = 1 }) => {
  const p = Math.max(0.01, cl(prog));
  const n = Math.max(3, Math.round(120 * p));
  const pts: V3[] = Array.from({ length: n }).map((_, i) => puntoGrafica(f, (i / (n - 1)) * p, ancho, alto));
  const yEje = piso * alto;
  const top = 0.75 * alto;
  return (
    <group>
      {/* ejes */}
      <mesh position={[0, yEje, 0]}>
        <boxGeometry args={[ancho + 0.25, 0.035, 0.035]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      <mesh position={[ancho / 2 + 0.16, yEje, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.06, 0.16, 12]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      <mesh position={[-ancho / 2 - 0.08, (yEje + top) / 2, 0]}>
        <boxGeometry args={[0.035, top - yEje, 0.035]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      <mesh position={[-ancho / 2 - 0.08, top + 0.08, 0]}>
        <coneGeometry args={[0.06, 0.16, 12]} />
        <meshStandardMaterial color="#cfe0dc" />
      </mesh>
      {/* bandas de fase */}
      {bandas.map((bd, i) =>
        bd.op > 0.01 ? (
          <mesh key={i} position={[-ancho / 2 + ((bd.a + bd.z) / 2) * ancho, (yEje + top) / 2, -0.06]}>
            <planeGeometry args={[(bd.z - bd.a) * ancho, top - yEje]} />
            <meshBasicMaterial color={bd.color} transparent opacity={0.2 * bd.op} depthWrite={false} />
          </mesh>
        ) : null,
      )}
      {/* linea base punteada */}
      {base > 0.01
        ? Array.from({ length: 22 }).map((_, i) => (
            <mesh key={`b${i}`} position={[-ancho / 2 + ((i + 0.5) / 22) * ancho, 0, -0.02]}>
              <boxGeometry args={[(ancho / 22) * 0.55, 0.025, 0.025]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.85 * base} />
            </mesh>
          ))
        : null}
      <Tubo puntos={pts} radio={0.05} color={color} emisivo={0.7} segmentos={Math.max(16, n * 2)} />
      {punta > 0.01 ? <Esfera p={pts[pts.length - 1]} r={0.1} color="#ffffff" brillo={1.2} op={punta} /> : null}
    </group>
  );
};

// ---- Muro de ladrillos --------------------------------------------------------------------

const LAD_W = 0.42;
const LAD_H = 0.19;

/** Muro de ladrillos (de cara a +Z, base en y = 0, centrado en X). tiembla 0..1; golpe = brillo del impacto. */
export const Muro: React.FC<{ filas?: number; cols?: number; tiembla?: number; golpe?: number; b?: number }> = ({ filas = 12, cols = 5, tiembla = 0, golpe = 0, b = 0 }) => (
  <group>
    {Array.from({ length: filas }).map((_, f) =>
      Array.from({ length: cols + 1 }).map((_, c) => {
        const des = f % 2 ? LAD_W / 2 : 0;
        const x = -((cols - 1) * LAD_W) / 2 + c * LAD_W - des;
        const ext = (cols * LAD_W) / 2;
        // recortar ladrillos a los bordes
        const x0 = Math.max(-ext, x - LAD_W / 2 + 0.012);
        const x1 = Math.min(ext, x + LAD_W / 2 - 0.012);
        if (x1 - x0 < 0.05) return null;
        const tono = 0.82 + rnd(`lad${f}-${c}`) * 0.3;
        const sac = tiembla * 0.015 * Math.sin(b * 90 + f * 1.7 + c);
        return (
          <mesh key={`${f}-${c}`} position={[(x0 + x1) / 2 + sac, LAD_H / 2 + f * LAD_H, 0]}>
            <boxGeometry args={[x1 - x0, LAD_H - 0.024, 0.24]} />
            <meshStandardMaterial
              color={`rgb(${Math.round(176 * tono)},${Math.round(78 * tono)},${Math.round(58 * tono)})`}
              roughness={0.85}
              emissive="#ff6a3a"
              emissiveIntensity={golpe * 0.35}
            />
          </mesh>
        );
      }),
    )}
    {/* mortero */}
    <mesh position={[0, (filas * LAD_H) / 2, -0.02]}>
      <boxGeometry args={[cols * LAD_W, filas * LAD_H, 0.2]} />
      <meshStandardMaterial color="#8b8278" roughness={1} />
    </mesh>
  </group>
);

export const altoMuro = (filas = 12) => filas * LAD_H;

// ---- Ternero / buey estilizado ------------------------------------------------------------

/** Bovino estilizado a lo largo de X (cabeza en +X), patas hacia -Y. crece 0..1: ternero -> buey. */
export const Bovino: React.FC<{ crece: number }> = ({ crece }) => {
  const c = cl(crece);
  const piel = "#9a5a32";
  const claro = "#d9b48a";
  const cuerno = c > 0.25 ? (c - 0.25) / 0.75 : 0;
  const largo = mix(0.55, 0.95, c);
  const grueso = mix(0.15, 0.27, c);
  const pata = mix(0.32, 0.36, c);
  return (
    <group>
      {/* cuerpo */}
      <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1.05]}>
        <capsuleGeometry args={[grueso, largo, 10, 24]} />
        <meshPhysicalMaterial color={piel} roughness={0.6} clearcoat={0.2} />
      </mesh>
      {/* mancha */}
      <mesh position={[-largo * 0.1, grueso * 0.35, grueso * 0.75]} scale={[grueso * 1.1, grueso * 0.8, 0.05]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={claro} roughness={0.8} />
      </mesh>
      {/* cuello y cabeza */}
      <group position={[largo / 2 + grueso * 0.7, grueso * 0.35, 0]} rotation={[0, 0, -0.5]}>
        <mesh scale={[grueso * 0.95, grueso * 1.1, grueso * 0.85]}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshPhysicalMaterial color={piel} roughness={0.6} />
        </mesh>
        <mesh position={[grueso * 0.85, -grueso * 0.25, 0]} scale={[grueso * 0.55, grueso * 0.5, grueso * 0.55]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color={claro} roughness={0.8} />
        </mesh>
        {/* orejas */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[-grueso * 0.2, grueso * 0.55, s * grueso * 0.85]} rotation={[s * 0.9, 0, 0]} scale={[grueso * 0.25, grueso * 0.12, grueso * 0.45]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color={piel} />
          </mesh>
        ))}
        {/* cuernos */}
        {cuerno > 0.02
          ? [1, -1].map((s) => (
              <mesh key={`c${s}`} position={[0, grueso * 0.85, s * grueso * 0.6]} rotation={[s * -0.7, 0, 0]}>
                <coneGeometry args={[0.035 * cuerno + 0.01, 0.28 * cuerno, 10]} />
                <meshStandardMaterial color="#efe3c4" roughness={0.5} />
              </mesh>
            ))
          : null}
        {/* ojos */}
        {[1, -1].map((s) => (
          <mesh key={`o${s}`} position={[grueso * 0.55, grueso * 0.25, s * grueso * 0.55]}>
            <sphereGeometry args={[0.022, 8, 6]} />
            <meshBasicMaterial color="#111" />
          </mesh>
        ))}
      </group>
      {/* patas */}
      {[
        [largo / 2, 1],
        [largo / 2, -1],
        [-largo / 2, 1],
        [-largo / 2, -1],
      ].map(([x, s], i) => (
        <group key={i} position={[x, -grueso * 0.6, s * grueso * 0.5]}>
          <mesh position={[0, -pata / 2, 0]}>
            <cylinderGeometry args={[grueso * 0.24, grueso * 0.18, pata, 10]} />
            <meshStandardMaterial color={piel} roughness={0.6} />
          </mesh>
          <mesh position={[0, -pata, 0]}>
            <cylinderGeometry args={[grueso * 0.2, grueso * 0.22, 0.05, 10]} />
            <meshStandardMaterial color="#2b1d14" />
          </mesh>
        </group>
      ))}
      {/* cola */}
      <mesh position={[-largo / 2 - grueso * 0.95, 0, 0]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.015, 0.02, grueso * 1.6, 6]} />
        <meshStandardMaterial color={piel} />
      </mesh>
    </group>
  );
};

// ---- Milón de Crotona -----------------------------------------------------------------------

/**
 * Figura antigua estilizada: Humano con túnica y corona de laurel, cargando un bovino sobre los hombros.
 * crece 0..1 = ternero -> buey; fuerza 0..1 = brillo de los músculos.
 */
export const Milon: React.FC<{ crece: number; fuerza?: number; musculo?: number }> = ({ crece, fuerza = 0, musculo = 0.8 }) => {
  const c = cl(crece);
  const alza = mix(0.27, 0.36, c);
  return (
    <group>
      <Humano
        musculo={musculo}
        brilla={0.15 + fuerza * 0.5}
        colorBrillo={K.amarillo}
        pose={{
          hombroD: [0, 0, 2.5],
          hombroI: [0, 0, -2.5],
          codoD: -1.9,
          codoI: -1.9,
          caderaD: [0, 0, 0.1],
          caderaI: [0, 0, -0.1],
          rodillaD: 0,
          rodillaI: 0,
        }}
      />
      {/* tunica */}
      <mesh position={[0, 0.83, 0]}>
        <cylinderGeometry args={[0.2, 0.27, 0.36, 28, 1, true]} />
        <meshPhysicalMaterial color="#efe6cf" roughness={0.75} side={2} />
      </mesh>
      <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.025, 8, 28]} />
        <meshStandardMaterial color="#c9a227" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* corona de laurel */}
      <group position={[0, 1.72, 0]}>
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.125, 0, Math.cos(a) * 0.125]} rotation={[0.6, a, 0]} scale={[0.02, 0.045, 0.012]}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshStandardMaterial color="#6fae3a" emissive="#4d8a1f" emissiveIntensity={0.3} />
            </mesh>
          );
        })}
      </group>
      {/* el animal, atravesado sobre los hombros (de frente: cabeza a un lado) */}
      <group position={[0, 1.55 + alza * mix(0.75, 1, c), -0.05]} scale={mix(0.7, 1, c)}>
        <Bovino crece={c} />
      </group>
    </group>
  );
};

// ---- Bloques de 4 semanas (3:1) -------------------------------------------------------------

export const SEM_CARGA = [0.55, 0.75, 0.95, 0.4];

/** 4 bloques (de cara a +Z, base y = 0) que aparecen en orden; el cuarto (descarga) en cian. */
export const SemanasCarga: React.FC<{ aparece: number; resalta?: number; sep?: number }> = ({ aparece, resalta = 0, sep = 0.62 }) => (
  <group>
    {SEM_CARGA.map((h, i) => {
      const s = cl(aparece * 4 - i);
      if (s <= 0.01) return null;
      const desc = i === 3;
      const col = desc ? K.cian : K.naranja;
      const hh = h * suave(s);
      return (
        <group key={i} position={[(i - 1.5) * sep, 0, 0]}>
          <mesh position={[0, hh / 2, 0]}>
            <boxGeometry args={[0.44, Math.max(0.01, hh), 0.36]} />
            <meshPhysicalMaterial color={col} emissive={col} emissiveIntensity={0.3 + (desc ? resalta * 0.6 : 0)} roughness={0.35} clearcoat={0.6} />
          </mesh>
        </group>
      );
    })}
    <mesh position={[0, -0.02, 0]}>
      <boxGeometry args={[4 * sep + 0.1, 0.03, 0.5]} />
      <meshStandardMaterial color="#cfe0dc" />
    </mesh>
  </group>
);

export const xSemana = (i: number, sep = 0.62) => (i - 1.5) * sep;
