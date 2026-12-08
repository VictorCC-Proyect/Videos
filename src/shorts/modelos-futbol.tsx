// Modelos 3D del short "¿Qué fibras necesita un futbolista?": cancha estilizada (pasto con franjas
// y líneas, portería simple), balón, conos, cajón de saltos, futbolista con poses (cabeceo, salto al
// cajón, sentadilla con barra), medidor de frecuencia cardiaca, ruta recorrida y libro de Holway.
// Sin escudos, logos ni marcas.
import React, { useMemo } from "react";
import * as THREE from "three";
import { entre, mix, V3 } from "../fisio/motor";
import { Humano } from "../fisio/modelos/cuerpo";
import { Tubo } from "../fisio/modelos/comun";
import { F2Barra } from "./modelos-fibras";
import { K } from "./marco";

const cl = (v: number) => Math.min(1, Math.max(0, v));
const PASTO_A = "#1e6a39";
const PASTO_B = "#185a30";
const LINEA = "#eef5ee";

// ---- Cancha ------------------------------------------------------------------------------

/** Rectángulo de líneas (sobre el plano XZ, centrado en cx, cz). */
const Rect: React.FC<{ cx: number; cz: number; w: number; d: number; g?: number }> = ({ cx, cz, w, d, g = 0.06 }) => (
  <group>
    {[
      [cx, cz - d / 2, w + g, g],
      [cx, cz + d / 2, w + g, g],
      [cx - w / 2, cz, g, d],
      [cx + w / 2, cz, g, d],
    ].map(([x, z, a, b], i) => (
      <mesh key={i} position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[a, b]} />
        <meshBasicMaterial color={LINEA} transparent opacity={0.85} />
      </mesh>
    ))}
  </group>
);

/**
 * Cancha estilizada sobre y = 0 (largo en Z; la portería del fondo en z = -largo/2).
 * desplaza = corrimiento de las franjas del pasto en Z (para simular carrera sin mover al jugador).
 * lineas = dibuja líneas y portería; si es false solo hay pasto con franjas.
 */
export const Cancha: React.FC<{ ancho?: number; largo?: number; franja?: number; desplaza?: number; lineas?: boolean; porteria?: boolean }> = ({
  ancho = 20,
  largo = 32,
  franja = 2,
  desplaza = 0,
  lineas = true,
  porteria = true,
}) => {
  const off = ((desplaza % (2 * franja)) + 2 * franja) % (2 * franja);
  const total = largo + 12;
  const n = Math.ceil(total / franja) + 2;
  const anilloCentro = useMemo(() => new THREE.RingGeometry(2.6, 2.66, 96), []);
  const arcoArea = useMemo(() => new THREE.RingGeometry(1.6, 1.66, 48, 1, 0.75, Math.PI - 1.5), []);
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const z = -total / 2 + (i - 1 + 0.5) * franja + off;
        return (
          <mesh key={i} position={[0, -0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[ancho + 12, franja]} />
            <meshStandardMaterial color={i % 2 ? PASTO_A : PASTO_B} roughness={0.95} />
          </mesh>
        );
      })}
      {lineas ? (
        <>
          <Rect cx={0} cz={0} w={ancho} d={largo} />
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[ancho, 0.06]} />
            <meshBasicMaterial color={LINEA} transparent opacity={0.85} />
          </mesh>
          <mesh geometry={anilloCentro} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <meshBasicMaterial color={LINEA} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.1, 20]} />
            <meshBasicMaterial color={LINEA} />
          </mesh>
          {/* área grande, área chica, punto penal y arco del área (fondo) */}
          <Rect cx={0} cz={-largo / 2 + 2.4} w={10} d={4.8} />
          <Rect cx={0} cz={-largo / 2 + 0.9} w={4.6} d={1.8} />
          <mesh position={[0, 0.005, -largo / 2 + 3.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.08, 16]} />
            <meshBasicMaterial color={LINEA} />
          </mesh>
          <mesh geometry={arcoArea} position={[0, 0.004, -largo / 2 + 3.4]} rotation={[-Math.PI / 2, 0, Math.PI]}>
            <meshBasicMaterial color={LINEA} transparent opacity={0.85} />
          </mesh>
          {porteria ? (
            <group position={[0, 0, -largo / 2]}>
              <Porteria />
            </group>
          ) : null}
        </>
      ) : null}
    </group>
  );
};

/** Portería simple (de cara a +Z, base en y = 0): postes, travesaño y red. */
export const Porteria: React.FC<{ ancho?: number; alto?: number; fondo?: number }> = ({ ancho = 5.2, alto = 2.0, fondo = 1.2 }) => {
  const poste = <meshStandardMaterial color="#f4f7f2" emissive="#ffffff" emissiveIntensity={0.15} roughness={0.4} />;
  const red = <meshBasicMaterial color="#dfe9e6" transparent opacity={0.28} depthWrite={false} />;
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * ancho) / 2, alto / 2, 0]}>
          <cylinderGeometry args={[0.06, 0.06, alto, 14]} />
          {poste}
        </mesh>
      ))}
      <mesh position={[0, alto, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, ancho + 0.12, 14]} />
        {poste}
      </mesh>
      {/* red: verticales y horizontales del fondo + techo */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={`v${i}`} position={[-ancho / 2 + (i * ancho) / 13, alto / 2, -fondo]}>
          <boxGeometry args={[0.012, alto, 0.012]} />
          {red}
        </mesh>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`h${i}`} position={[0, (i * alto) / 5, -fondo]}>
          <boxGeometry args={[ancho, 0.012, 0.012]} />
          {red}
        </mesh>
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={`t${i}`} position={[0, alto, -(i * fondo) / 4]}>
          <boxGeometry args={[ancho, 0.012, 0.012]} />
          {red}
        </mesh>
      ))}
      {[-1, 1].map((s) =>
        Array.from({ length: 5 }).map((_, i) => (
          <mesh key={`l${s}${i}`} position={[(s * ancho) / 2, (i * alto) / 4, -fondo / 2]}>
            <boxGeometry args={[0.012, 0.012, fondo]} />
            {red}
          </mesh>
        )),
      )}
    </group>
  );
};

// ---- Balón -------------------------------------------------------------------------------

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO: THREE.Quaternion[] = [
  [0, 1, PHI],
  [0, 1, -PHI],
  [0, -1, PHI],
  [0, -1, -PHI],
  [1, PHI, 0],
  [1, -PHI, 0],
  [-1, PHI, 0],
  [-1, -PHI, 0],
  [PHI, 0, 1],
  [PHI, 0, -1],
  [-PHI, 0, 1],
  [-PHI, 0, -1],
].map(([x, y, z]) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize()));

/** Balón clásico (blanco con 12 parches oscuros). giro = rotación acumulada (rueda). */
export const Balon: React.FC<{ p: V3; r?: number; giro?: V3; brillo?: number }> = ({ p, r = 0.11, giro = [0, 0, 0], brillo = 0 }) => (
  <group position={p} rotation={giro}>
    <mesh>
      <sphereGeometry args={[r, 32, 24]} />
      <meshPhysicalMaterial color="#f6f7f4" emissive="#ffffff" emissiveIntensity={0.08 + brillo * 0.4} roughness={0.35} clearcoat={0.6} />
    </mesh>
    {ICO.map((q, i) => (
      <mesh key={i} quaternion={q}>
        <sphereGeometry args={[r * 1.004, 12, 3, 0, Math.PI * 2, 0, 0.36]} />
        <meshStandardMaterial color="#1b2226" roughness={0.5} />
      </mesh>
    ))}
  </group>
);

// ---- Material de entrenamiento -----------------------------------------------------------

/** Cono de entrenamiento. */
export const Cono: React.FC<{ p: V3; escala?: number; color?: string; brillo?: number }> = ({ p, escala = 1, color = K.naranja, brillo = 0.2 }) => (
  <group position={p} scale={escala}>
    <mesh position={[0, 0.012, 0]}>
      <boxGeometry args={[0.24, 0.024, 0.24]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo * 0.6} roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.17, 0]}>
      <coneGeometry args={[0.09, 0.3, 24, 1, true]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} roughness={0.5} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.13, 0]}>
      <cylinderGeometry args={[0.064, 0.072, 0.05, 24, 1, true]} />
      <meshStandardMaterial color="#ffffff" roughness={0.5} />
    </mesh>
  </group>
);

/** Cajón de saltos (base en y = 0). */
export const Cajon: React.FC<{ p?: V3; ancho?: number; alto?: number; fondo?: number; color?: string; brillo?: number }> = ({
  p = [0, 0, 0],
  ancho = 0.6,
  alto = 0.6,
  fondo = 0.5,
  color = K.naranja,
  brillo = 0.3,
}) => (
  <group position={p}>
    <mesh position={[0, alto / 2, 0]}>
      <boxGeometry args={[ancho, alto, fondo]} />
      <meshStandardMaterial color="#3a2a1e" roughness={0.7} />
    </mesh>
    <mesh position={[0, alto + 0.008, 0]}>
      <boxGeometry args={[ancho + 0.02, 0.016, fondo + 0.02]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[(s * ancho) / 2, alto / 2, fondo / 2 + 0.002]}>
        <boxGeometry args={[0.03, alto, 0.01]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={brillo} />
      </mesh>
    ))}
  </group>
);

// ---- Futbolista con poses ----------------------------------------------------------------

type HumanoProps = React.ComponentProps<typeof Humano>;

/** Cuánto baja la cadera (Humano: muslo 0.44, pierna 0.43) con flexión de cadera h y rodilla r. */
const bajaCadera = (h: number, r: number) => 0.87 - (0.44 * Math.cos(h) + 0.43 * Math.cos(r - h));

/** Humano en cuclillas k 0..1 con brazos (hombro en X) y elevación y; mira a +Z, pies en y = 0. */
export const Flexion: React.FC<{ k: number; brazos?: number; y?: number; lean?: number } & Omit<HumanoProps, "pose">> = ({ k, brazos = 0, y = 0, lean = 0.3, ...rest }) => {
  const h = 1.2 * k;
  const r = 2.0 * k;
  const baja = bajaCadera(h, r);
  const pie = 0.44 * Math.sin(h) - 0.43 * Math.sin(r - h);
  return (
    <group position={[0, y - baja, -pie]}>
      <group rotation={[lean * k, 0, 0]}>
        <Humano
          {...rest}
          pose={{
            caderaD: [-h, 0, 0.06],
            caderaI: [-h, 0, -0.06],
            rodillaD: r,
            rodillaI: r,
            hombroD: [brazos, 0, 0.18],
            hombroI: [brazos, 0, -0.18],
            codoD: -0.35,
            codoI: -0.35,
          }}
        />
      </group>
    </group>
  );
};

/** Altura del salto del cabeceo (u 0..1 del ciclo). */
export const alturaCabeceo = (u: number) => (u > 0.32 && u < 0.72 ? 0.5 * Math.sin((Math.PI * (u - 0.32)) / 0.4) : 0);

/** Cabeceo: cuclillas, salto con brazos arriba y caída (u 0..1). Mira a +Z. */
export const Cabeceo: React.FC<{ u: number } & Omit<HumanoProps, "pose">> = ({ u, ...rest }) => {
  const agacha = u < 0.32 ? entre(u, 0.05, 0.28) * 0.55 : u < 0.72 ? 0.12 : 0.45 * (1 - entre(u, 0.78, 0.98)) * entre(u, 0.72, 0.76);
  const arriba = entre(u, 0.26, 0.4) * (1 - entre(u, 0.66, 0.85));
  const brazos = mix(0.7 * entre(u, 0.05, 0.28), -2.7, arriba);
  return <Flexion k={agacha} brazos={brazos} y={alturaCabeceo(u)} lean={0.35} {...rest} />;
};

/** Salto al cajón (u 0..1): cuclillas, salto hacia +Z y aterrizaje sobre el cajón (alto, a dz). */
export const SaltoCajon: React.FC<{ u: number; alto?: number; dz?: number } & Omit<HumanoProps, "pose">> = ({ u, alto = 0.6, dz = 0.62, ...rest }) => {
  const vuelo = entre(u, 0.3, 0.56);
  const agacha = u < 0.3 ? entre(u, 0.04, 0.28) * 0.6 : u < 0.56 ? 0.35 : 0.55 * (1 - entre(u, 0.6, 0.85));
  const y = vuelo * alto + Math.sin(Math.PI * vuelo) * 0.3;
  const brazos = u < 0.3 ? 0.8 * entre(u, 0.04, 0.28) : mix(0.8, -1.4, entre(u, 0.3, 0.42)) * (1 - entre(u, 0.6, 0.85));
  return (
    <group position={[0, 0, vuelo * dz]}>
      <Flexion k={agacha} brazos={brazos} y={y} lean={0.4} {...rest} />
    </group>
  );
};

/** Sentadilla con barra en la espalda (k 0..1 = profundidad). Mira a +Z. */
export const SentadillaBarra: React.FC<{ k: number } & Omit<HumanoProps, "pose">> = ({ k, ...rest }) => {
  const h = 1.25 * k;
  const r = 2.1 * k;
  const baja = bajaCadera(h, r);
  const pie = 0.44 * Math.sin(h) - 0.43 * Math.sin(r - h);
  return (
    <group position={[0, -baja, -pie]}>
      <group rotation={[0.4 * k, 0, 0]}>
        <Humano
          {...rest}
          pose={{
            caderaD: [-h, 0, 0.08],
            caderaI: [-h, 0, -0.08],
            rodillaD: r,
            rodillaI: r,
            hombroD: [0.2, 0, 1.25],
            hombroI: [0.2, 0, -1.25],
            codoD: -2.1,
            codoI: -2.1,
          }}
        />
        <F2Barra p={[0, 1.5, -0.1]} largo={1.5} />
      </group>
    </group>
  );
};

// ---- Medidor de frecuencia cardiaca --------------------------------------------------------

/**
 * Medidor semicircular (de cara a +Z) de 0 a 100 % de la FC máxima: arco que pasa de cian a rojo,
 * banda resaltada [banda] y aguja en v (0..1). on 0..1 = brillo de la banda.
 */
export const MedidorFC: React.FC<{ v: number; banda?: [number, number]; on?: number }> = ({ v, banda = [0.8, 0.9], on = 1 }) => {
  const n = 24;
  const a0 = Math.PI; // 0 % a la izquierda
  const ang = (f: number) => a0 - f * Math.PI;
  const bandaGeo = useMemo(() => new THREE.RingGeometry(0.5, 0.74, 32, 1, ang(banda[1]), (banda[1] - banda[0]) * Math.PI), [banda[0], banda[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <mesh position={[0, 0, -0.03]}>
        <circleGeometry args={[0.82, 64, 0, Math.PI]} />
        <meshStandardMaterial color="#0d2a2f" side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: n }).map((_, i) => {
        const f = (i + 0.5) / n;
        const col = `#${new THREE.Color(K.cian).lerp(new THREE.Color(K.amarillo), cl(f * 1.6)).lerp(new THREE.Color(K.rojo), cl((f - 0.6) / 0.4)).getHexString()}`;
        const a = ang(f);
        return (
          <mesh key={i} position={[Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0]} rotation={[0, 0, a - Math.PI / 2]}>
            <boxGeometry args={[0.1, 0.12, 0.03]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.35} />
          </mesh>
        );
      })}
      <mesh geometry={bandaGeo} position={[0, 0, 0.03]}>
        <meshBasicMaterial color={K.lima} transparent opacity={0.25 + 0.55 * on} depthWrite={false} />
      </mesh>
      <group rotation={[0, 0, ang(cl(v)) - Math.PI / 2]} position={[0, 0, 0.06]}>
        <mesh position={[0, 0.27, 0]}>
          <boxGeometry args={[0.045, 0.54, 0.02]} />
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

// ---- Ruta recorrida ------------------------------------------------------------------------

/** Recorrido sinuoso de un jugador por la cancha (puntos sobre y = 0.03). */
export const RUTA: V3[] = Array.from({ length: 40 }).map((_, i) => {
  const t = i / 39;
  return [Math.sin(t * 9.4) * 2.6 + Math.sin(t * 3.1) * 1.2, 0.03, -4 + Math.cos(t * 6.3) * 2.8 + t * 3];
});

/** Punto de la ruta en u 0..1 (interpolado). */
export const enRuta = (u: number): V3 => {
  const x = cl(u) * (RUTA.length - 1);
  const i = Math.min(RUTA.length - 2, Math.floor(x));
  const f = x - i;
  return [mix(RUTA[i][0], RUTA[i + 1][0], f), RUTA[i][1], mix(RUTA[i][2], RUTA[i + 1][2], f)];
};

/** Estela de la ruta recorrida hasta u. */
export const Estela: React.FC<{ u: number; color?: string; radio?: number }> = ({ u, color = K.cian, radio = 0.05 }) => {
  if (u < 0.03) return null;
  const nPts = Math.max(2, Math.ceil(u * (RUTA.length - 1)));
  const pts = [...RUTA.slice(0, nPts), enRuta(u)];
  return <Tubo puntos={pts} radio={radio} color={color} emisivo={0.9} segmentos={pts.length * 6} />;
};

// ---- Libro de Holway (portada propia, solo como cita) ------------------------------------

const texCache: Record<string, THREE.CanvasTexture> = {};
const textura = (clave: string, w: number, h: number, pintar: (ctx: CanvasRenderingContext2D) => void) => {
  if (texCache[clave]) return texCache[clave];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  pintar(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache[clave] = t;
  return t;
};

const portadaFut = () =>
  textura("fut-portada", 360, 504, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 360, 504);
    g.addColorStop(0, "#14323a");
    g.addColorStop(1, "#071417");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 360, 504);
    ctx.fillStyle = K.lima;
    ctx.fillRect(28, 40, 304, 8);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f4f7f2";
    ctx.font = "900 70px Anton, Impact, 'Arial Black', sans-serif";
    ctx.fillText("NUTRICIÓN", 180, 140);
    ctx.fillText("SIN", 180, 220);
    ctx.fillText("DOGMAS", 180, 300);
    ctx.fillStyle = K.lima;
    ctx.fillRect(28, 360, 304, 4);
    ctx.fillStyle = "#cfe0dc";
    ctx.font = "800 34px Inter, Arial, sans-serif";
    ctx.fillText("Francis Holway", 180, 410);
    ctx.font = "700 26px Inter, Arial, sans-serif";
    ctx.fillText("Tomo 1", 180, 455);
  });

const paginaFut = () =>
  textura("fut-pagina", 360, 504, (ctx) => {
    ctx.fillStyle = "#f3ecd9";
    ctx.fillRect(0, 0, 360, 504);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#1d6f5c";
    ctx.font = "800 26px Inter, Arial, sans-serif";
    ctx.fillText("1.2.5", 30, 50);
    for (let i = 0; i < 17; i++) {
      const w = i % 5 === 4 ? 170 : 300;
      const res = i === 6 || i === 7;
      ctx.fillStyle = res ? "#e7d36a" : "#b7ad94";
      ctx.fillRect(30, 95 + i * 23, w, res ? 12 : 8);
    }
  });

/** Libro de pie (de cara a +Z) que se abre: abre 0..1 gira la portada sobre el lomo. Abierto queda centrado. */
export const LibroFutbol: React.FC<{ abre: number; brillo?: number }> = ({ abre, brillo = 0 }) => {
  const a = cl(abre);
  const ancho = 1.0;
  const alto = 1.4;
  const grosor = 0.2;
  const tapa = <meshPhysicalMaterial color="#0c2328" roughness={0.45} clearcoat={0.6} />;
  return (
    <group position={[mix(-ancho / 2, 0, a), 0, 0]}>
      <mesh position={[ancho / 2, 0, -grosor / 2]}>
        <boxGeometry args={[ancho + 0.04, alto + 0.04, 0.03]} />
        {tapa}
      </mesh>
      <mesh position={[-0.005, 0, 0]}>
        <boxGeometry args={[0.03, alto + 0.04, grosor + 0.03]} />
        {tapa}
      </mesh>
      <mesh position={[ancho / 2 - 0.01, 0, 0]}>
        <boxGeometry args={[ancho - 0.04, alto - 0.04, grosor - 0.03]} />
        <meshStandardMaterial color="#f3ecd9" roughness={0.9} />
      </mesh>
      <mesh position={[ancho / 2 - 0.01, 0, grosor / 2 - 0.014]}>
        <planeGeometry args={[ancho - 0.06, alto - 0.06]} />
        <meshStandardMaterial map={paginaFut()} emissive="#ffffff" emissiveMap={paginaFut()} emissiveIntensity={0.25 + brillo * 0.4} roughness={0.9} />
      </mesh>
      <group position={[0, 0, grosor / 2]} rotation={[0, -a * 2.8, 0]}>
        <mesh position={[ancho / 2, 0, 0.015]}>
          <boxGeometry args={[ancho + 0.04, alto + 0.04, 0.03]} />
          {tapa}
        </mesh>
        <mesh position={[ancho / 2, 0, 0.032]}>
          <planeGeometry args={[ancho, alto]} />
          <meshStandardMaterial map={portadaFut()} emissive="#ffffff" emissiveMap={portadaFut()} emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[ancho / 2, 0, -0.001]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[ancho - 0.04, alto - 0.04]} />
          <meshStandardMaterial color="#efe6cf" roughness={0.9} />
        </mesh>
      </group>
      {brillo > 0.02 ? (
        <mesh position={[ancho / 2, 0, 0.25]}>
          <sphereGeometry args={[alto * 0.75, 24, 16]} />
          <meshBasicMaterial color="#fff3c4" transparent opacity={brillo * 0.08} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};
