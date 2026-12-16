// Video promocional NutriFit +1 (1080x1920, 30 fps). Guion y datos: PROMPT_para_Claude_Code.md y
// FICHA_NutriFit_mas_1.pdf. Primero el problema (0–11 s), luego la app. Voz Supertonic M1.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { camara, durVoz, entre, FPS, hashTexto, lineal, mix, V3 } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { bloques } from "../shorts/marco";
import { camViaje, Viaje } from "../shorts/viaje";
import { Celular, EscenaNF, MONT, NF, PisoNF, usePrecarga } from "./estudio";
import { Mancuerna, NOMBRE_RANGO, Rango, RANGOS } from "./mancuerna";
import { T } from "./textos";

// ---- Tiempos --------------------------------------------------------------------
// Cada escena dura lo que su voz (+ un respiro) o un mínimo para que se lea lo que pasa.
const MINIMO = [2.6, 0, 3.4, 5.3, 4.2, 5.2, 0, 0];
const CRUCE = 8; // cuadros de fundido cruzado entre escenas
export const DUR = T.map((t, i) => Math.round(FPS * Math.max(MINIMO[i], durVoz(t) + (i === T.length - 1 ? 0.75 : 0.25)) + (i < T.length - 1 ? CRUCE : 0)));
export const INICIO = DUR.map((_, i) => DUR.slice(0, i).reduce((a, d) => a + d - CRUCE, 0));
export const DURACION = INICIO[INICIO.length - 1] + DUR[DUR.length - 1];

const fuentes = `@font-face { font-family: "Montserrat"; src: url("${staticFile("fonts/Montserrat.ttf")}") format("truetype"); font-weight: 100 900; }`;

// ---- Textos en pantalla (zona segura: 250 arriba, 400 abajo, 120 a la derecha) ---------

const borde = { WebkitTextStroke: "9px #08131d", paintOrder: "stroke fill" as const, textShadow: "0 10px 34px rgba(0,0,0,0.55)" };

const Titulo: React.FC<{ b: number; a?: number; t: React.ReactNode; y?: number; tam?: number }> = ({ b, a = 0, t, y = 270, tam = 92 }) => {
  const k = entre(b, a, a + 0.12);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 120,
        right: 120,
        textAlign: "center",
        fontFamily: MONT,
        fontWeight: 800,
        fontSize: tam,
        lineHeight: 1.08,
        color: NF.tinta,
        opacity: k,
        transform: `translateY(${(1 - k) * 30}px) scale(${0.94 + 0.06 * k})`,
        ...borde,
      }}
    >
      {t}
    </div>
  );
};

const L: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = NF.lima }) => <span style={{ color: c }}>{children}</span>;

const DatosEjemplo: React.FC<{ op: number }> = ({ op }) => (
  <div style={{ position: "absolute", top: 1255, left: 0, right: 120, textAlign: "center", opacity: op }}>
    <span style={{ fontFamily: MONT, fontWeight: 700, fontSize: 28, color: "#F4F7F2", background: "rgba(8,19,29,0.7)", borderRadius: 20, padding: "6px 18px" }}>Datos de ejemplo</span>
  </div>
);

// ---- Subtítulos (siempre) ----------------------------------------------------------

const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const todos = T.flatMap((t, i) => bloques(t, INICIO[i] + 4, durVoz(t) * FPS));
  const act = todos.find((x) => frame >= x.ini && frame < x.fin);
  if (!act) return null;
  const k = Math.min(1, (frame - act.ini) / 4);
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        top: 1330,
        textAlign: "center",
        fontFamily: MONT,
        fontWeight: 800,
        fontSize: 62,
        lineHeight: 1.1,
        color: "#fff",
        WebkitTextStroke: "12px #08131d",
        paintOrder: "stroke fill",
        opacity: k,
        transform: `scale(${0.9 + 0.1 * k})`,
      }}
    >
      <span style={{ background: "rgba(8,19,29,0.55)", borderRadius: 24, padding: "6px 18px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
        {act.partes.map((p, i) => (
          <span key={i} style={{ color: p.res ? NF.lima : "#fff" }}>
            {i ? " " : ""}
            {p.t}
          </span>
        ))}
      </span>
    </div>
  );
};

const Voz: React.FC = () => (
  <>
    {T.map((t, i) => (
      <Sequence key={i} from={INICIO[i] + 4} durationInFrames={Math.ceil(durVoz(t) * FPS) + 6} layout="none" name={`voz ${i + 1}`}>
        <Audio src={staticFile(`narracion/${hashTexto(t)}.mp3`)} />
      </Sequence>
    ))}
  </>
);

// ---- Calendario 3D ----------------------------------------------------------------

const MESES = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];

const texHoja = (mes: string, anio: string, brilla = false, peso = "") => {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 620;
  const c = cv.getContext("2d") as CanvasRenderingContext2D;
  c.fillStyle = "#f4f7f2";
  c.fillRect(0, 0, 512, 620);
  c.fillStyle = brilla ? NF.lima : NF.turquesa;
  c.fillRect(0, 0, 512, 150);
  c.fillStyle = "#0f1e2c";
  c.font = "800 64px Montserrat, Arial";
  c.textAlign = "center";
  c.fillText(anio, 256, 100);
  c.font = "800 54px Montserrat, Arial";
  c.fillText(mes, 256, 230);
  c.fillStyle = "#c9d3dc";
  for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) c.fillRect(40 + k * 64, 280 + r * 62, 48, 44);
  if (peso) {
    c.fillStyle = "rgba(244,247,242,0.85)";
    c.fillRect(60, 330, 392, 190);
    c.fillStyle = "#0f1e2c";
    c.font = "800 120px Montserrat, Arial";
    c.fillText(peso, 256, 470);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** Calendario de pared: `hoja` (número real) avanza las páginas; la que se va gira hacia arriba. */
const Calendario: React.FC<{ hoja: number; anio?: (i: number) => string; mes?: (i: number) => string; brilla?: number; peso?: string }> = ({
  hoja,
  anio = () => "2026",
  mes = (i) => MESES[i % 12],
  brilla = 0,
  peso = "",
}) => {
  const i = Math.floor(hoja);
  const f = hoja - i;
  const on = brilla > 0.5;
  const actual = useMemo(() => texHoja(mes(i), anio(i), on, peso), [i, mes, anio, on, peso]);
  const sig = useMemo(() => texHoja(mes(i + 1), anio(i + 1), on, peso), [i, mes, anio, on, peso]);
  return (
    <group>
      <mesh position={[0, 0, -0.04]} castShadow>
        <boxGeometry args={[1.86, 2.26, 0.06]} />
        <meshStandardMaterial color="#0c1824" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[1.7, 2.06]} />
        <meshStandardMaterial map={sig} roughness={0.8} />
      </mesh>
      {/* hoja que se va: gira sobre su borde superior */}
      <group position={[0, 1.03, 0.01]} rotation={[-f * Math.PI * 0.95, 0, 0]}>
        <mesh position={[0, -1.03, 0]}>
          <planeGeometry args={[1.7, 2.06]} />
          <meshStandardMaterial map={actual} roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 1.08, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.06, 0.018, 8, 20]} />
          <meshStandardMaterial color="#c0c8d0" metalness={1} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
};

// ---- Escena 0: la mancuerna cae; los meses pasan y el peso no cambia ------------------

const caida = (b: number, a: number, z: number, alto: number) => {
  // caída con rebote corto
  const t = Math.min(1, Math.max(0, (b - a) / (z - a)));
  const y = alto * (1 - t * t);
  const reb = b > z ? Math.abs(Math.sin((b - z) * 22)) * Math.exp(-(b - z) * 14) * 0.18 : 0;
  return y + reb;
};

const E0: React.FC<{ b: number }> = ({ b }) => {
  const golpe = entre(b, 0.2, 0.23) * (1 - entre(b, 0.23, 0.4));
  const tiembla = golpe * 0.05 * Math.sin(b * 220);
  const cam = camara(
    [
      { b: 0, p: [0.4, 1.0, 5.6], l: [0, 0.85, 0], fov: 40 },
      { b: 1, p: [-0.3, 0.95, 5.1], l: [0, 0.85, 0], fov: 40 },
    ],
    b,
  );
  cam.p = [cam.p[0] + tiembla, cam.p[1] + tiembla, cam.p[2]];
  const y = 0.43 + caida(b, 0, 0.22, 3.0);
  const hoja = lineal(b, 0.3, 1) * 8.95;
  return (
    <>
      <EscenaNF cam={cam}>
        <group position={[0.15, 0.62, -2.6]} scale={0.6}>
          <Calendario hoja={hoja} peso="20 kg" />
        </group>
        <group position={[0, y, 0.4]} rotation={[0.1, -0.5 + b * 0.3, 0]} scale={0.5}>
          <Mancuerna rango="plata" />
        </group>
        {golpe > 0 ? (
          <mesh position={[0, 0.01, 0.4]} rotation={[-Math.PI / 2, 0, 0]} scale={0.5 + entre(b, 0.22, 0.4) * 1.5}>
            <ringGeometry args={[0.8, 1.0, 64]} />
            <meshBasicMaterial color={NF.turquesa} transparent opacity={golpe * 0.6} toneMapped={false} />
          </mesh>
        ) : null}
        <PisoNF />
      </EscenaNF>
      <Titulo b={b} a={0} t={<>¿Llevas <L>meses</L> cargando lo mismo?</>} tam={104} />
    </>
  );
};

// ---- Escena 1: dentro del músculo, misma carga, la fibra deja de reaccionar -------------

const E1: React.FC<{ b: number }> = ({ b }) => {
  const t = mix(0.0, 0.44, entre(b, 0, 0.45));
  const cam = camViaje(t);
  const golpes = [0.5, 0.64, 0.78, 0.92];
  return (
    <>
      <EscenaNF cam={cam}>
        <Viaje t={t} b={b} ej="curl" k={Math.sin(b * 14) * 0.5 + 0.5} fase={b * 10} colorBrillo={NF.lima} />
        {b > 0.46
          ? golpes.map((g, i) => {
              const k = Math.min(1, Math.max(0, (b - g) / 0.1));
              if (k <= 0 || k >= 1) return null;
              const resp = 1 - i * 0.3; // cada vez reacciona menos
              const p = cam.l;
              return (
                <group key={i} position={[p[0], p[1], p[2]]}>
                  <mesh position={[0, 0.9 - k * 0.9, 0.2]} rotation={[Math.PI, 0, 0]}>
                    <coneGeometry args={[0.12, 0.3, 20]} />
                    <meshBasicMaterial color={NF.turquesa} transparent opacity={1 - k} toneMapped={false} />
                  </mesh>
                  <mesh scale={0.4 + k * 1.2 * resp}>
                    <ringGeometry args={[0.6, 0.7, 64]} />
                    <meshBasicMaterial color={NF.lima} transparent opacity={(1 - k) * Math.max(0.08, resp)} toneMapped={false} side={THREE.DoubleSide} />
                  </mesh>
                </group>
              );
            })
          : null}
        <Polvo b={b} radio={5} />
      </EscenaNF>
      <Titulo b={b} a={0.08} t={<>Mismo reto, <L>mismo resultado</L></>} />
      {b > 0.5 ? (
        <div style={{ position: "absolute", top: 1100, left: 0, right: 120, display: "flex", justifyContent: "center", opacity: entre(b, 0.5, 0.56) }}>
          <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: "#08131d", background: NF.turquesa, padding: "12px 30px", borderRadius: 999 }}>
            MISMA CARGA, CADA SEMANA
          </span>
        </div>
      ) : null}
    </>
  );
};

// ---- Escena 2: números de peso que flotan y se borran ----------------------------------

const NUMS = [
  { t: "22.5 kg", x: 230, y: 560, a: 0.0 },
  { t: "20 kg", x: 700, y: 640, a: 0.08 },
  { t: "¿25 kg?", x: 380, y: 820, a: 0.16 },
  { t: "17.5 kg", x: 760, y: 930, a: 0.24 },
  { t: "¿?", x: 520, y: 1040, a: 0.32 },
];

const E2: React.FC<{ b: number }> = ({ b }) => {
  const cam = camara([{ b: 0, p: [0, 1.0, 4.6], l: [0, 0.9, 0], fov: 40 }, { b: 1, p: [0.5, 1.1, 4.2], l: [0, 0.9, 0], fov: 40 }], b);
  return (
    <>
      <EscenaNF cam={cam} fondo="#16304a">
        <group position={[0, 0.85, -0.6]} rotation={[0.3, b * 1.6, 0.15]} scale={0.42}>
          <Mancuerna rango="plata" />
        </group>
        <PisoNF y={-0.2} />
      </EscenaNF>
      {NUMS.map((n) => {
        const k = entre(b, n.a + 0.05, n.a + 0.2);
        const se = entre(b, n.a + 0.45, n.a + 0.7);
        return (
          <div
            key={n.t}
            style={{
              position: "absolute",
              left: n.x - 200,
              width: 400,
              top: n.y - 40 * se,
              textAlign: "center",
              fontFamily: MONT,
              fontWeight: 800,
              fontSize: 78,
              color: NF.tinta,
              opacity: k * (1 - se),
              filter: `blur(${se * 14}px)`,
              ...borde,
            }}
          >
            {n.t}
          </div>
        );
      })}
      <Titulo b={b} a={0.05} t={<>¿Cuánto cargaste <L>hace 2 semanas</L>?</>} />
    </>
  );
};

// ---- Escena 3: entra el celular con "Registrar ejercicio" ------------------------------

const H_CEL = (1.0 * 2182) / 1100;
const enCel = (px: number, py: number): V3 => [px / 1100 - 0.5, (0.5 - py / 2182) * H_CEL, 0];
// el celular va a escala CEL_K y bajado CEL_Y para no chocar con el título
const CEL_K = 0.85;
const CEL_Y = -0.22;
const mundo = (p: V3): V3 => [p[0] * CEL_K, p[1] * CEL_K + CEL_Y, 0];

const E3: React.FC<{ b: number }> = ({ b }) => {
  const entra = entre(b, 0, 0.22);
  const hoy = mundo(enCel(800, 863));
  const sube = mundo(enCel(300, 1007));
  const cam = camara(
    [
      { b: 0, p: [0, 0, 4.6], l: [0, 0, 0], fov: 36 },
      { b: 0.22, p: [0, 0, 4.3], l: [0, 0, 0], fov: 36 },
      { b: 0.4, p: [hoy[0] * 0.6, hoy[1] - 0.12, 1.75], l: [hoy[0] * 0.6, hoy[1] - 0.12, 0], fov: 36 },
      { b: 0.66, p: [hoy[0] * 0.5, hoy[1] - 0.14, 1.7], l: [hoy[0] * 0.5, hoy[1] - 0.14, 0], fov: 36 },
      { b: 0.78, p: [sube[0] * 0.5, sube[1] + 0.06, 1.75], l: [sube[0] * 0.5, sube[1] + 0.06, 0], fov: 36 },
      { b: 1, p: [sube[0] * 0.45, sube[1] + 0.06, 1.85], l: [sube[0] * 0.45, sube[1] + 0.06, 0], fov: 36 },
    ],
    b,
  );
  // durante el acercamiento el texto de arriba se oculta para no tapar la pantalla
  const tituloOp = 1 - entre(b, 0.3, 0.38) + entre(b, 0.92, 1) * 0;
  return (
    <>
      <EscenaNF cam={cam}>
        <group position={[mix(2.5, 0, entra), mix(-0.8, CEL_Y, entra), 0]} rotation={[0, mix(-1.2, 0, entra), mix(0.25, 0, entra)]} scale={CEL_K}>
          <Celular pantalla="nutrifit/02_registrar_ejercicio.png" />
        </group>
      </EscenaNF>
      <div style={{ opacity: tituloOp }}>
        <Titulo b={b} a={0.05} t={<>Te dice cuánto <L>usar hoy</L></>} />
      </div>
      <div style={{ opacity: entre(b, 0.4, 0.46) * (1 - entre(b, 0.68, 0.72)) }}>
        <Titulo b={1} t={<>Hoy usa <L>27.5 kg</L></>} y={270} tam={84} />
      </div>
      <div style={{ opacity: entre(b, 0.78, 0.84) }}>
        <Titulo b={1} t={<L c={NF.sube}>Sube el peso</L>} y={270} tam={84} />
      </div>
      <DatosEjemplo op={entra} />
    </>
  );
};

// ---- Escena 4: semáforo de avance y gráfica de fuerza ----------------------------------

const MASCARA: { x0: number; x1: number; y0: number; y1: number } = { x0: 125, x1: 1000, y0: 640, y1: 1000 };

const E4: React.FC<{ b: number }> = ({ b }) => {
  const giro = entre(b, 0.46, 0.58);
  const linea = lineal(b, 0.6, 0.9);
  const cam = camara(
    [
      { b: 0, p: [0, 0, 4.3], l: [0, 0, 0], fov: 36 },
      { b: 0.44, p: [0.2, 0.02, 4.0], l: [0, 0, 0], fov: 36 },
      { b: 0.6, p: [0, 0.02, 2.5], l: [0, 0.02, 0], fov: 36 },
      { b: 1, p: [0, 0.02, 2.35], l: [0, 0.02, 0], fov: 36 },
    ],
    b,
  );
  // la pantalla cambia a mitad del giro (de frente -> de lado -> de frente)
  const segunda = giro > 0.5;
  const rotY = giro < 0.5 ? giro * Math.PI : (giro - 1) * Math.PI;
  const m0 = enCel(MASCARA.x0 + (MASCARA.x1 - MASCARA.x0) * linea, MASCARA.y0);
  const m1 = enCel(MASCARA.x1, MASCARA.y1);
  return (
    <>
      <EscenaNF cam={cam}>
        <group rotation={[0, rotY, 0]} position={[0, CEL_Y, 0]} scale={CEL_K}>
          <Celular pantalla={segunda ? "nutrifit/03_grafica_de_fuerza.png" : "nutrifit/04_semaforo_de_avance.png"} />
          {segunda && linea < 1 ? (
            <mesh position={[(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, 0.006]}>
              <planeGeometry args={[Math.max(0.001, m1[0] - m0[0]), m0[1] - m1[1]]} />
              <meshBasicMaterial color="#ffffff" toneMapped={false} />
            </mesh>
          ) : null}
        </group>
      </EscenaNF>
      <div style={{ position: "absolute", top: 270, left: 120, right: 120, display: "flex", justifyContent: "center", gap: 18, opacity: entre(b, 0.04, 0.14) }}>
        {[
          ["Sube", NF.sube],
          ["Vas bien", NF.bien],
          ["Estancado", NF.estancado],
        ].map(([t, c], i) => (
          <span
            key={t}
            style={{
              fontFamily: MONT,
              fontWeight: 800,
              fontSize: 44,
              color: "#08131d",
              background: c,
              padding: "12px 26px",
              borderRadius: 999,
              opacity: entre(b, 0.06 + i * 0.08, 0.14 + i * 0.08),
              transform: `scale(${0.85 + 0.15 * entre(b, 0.06 + i * 0.08, 0.14 + i * 0.08)})`,
            }}
          >
            {t}
          </span>
        ))}
      </div>
      <DatosEjemplo op={1} />
    </>
  );
};

// ---- Escena 5: la llama se enciende y la mancuerna evoluciona ---------------------------

// Momento (0..1 de la escena) en que aparece cada rango. Diamante y Leyenda duran más.
const CAMBIOS = [0.12, 0.24, 0.34, 0.44, 0.54, 0.64, 0.8];

const E5: React.FC<{ b: number }> = ({ b }) => {
  let idx = 0;
  CAMBIOS.forEach((c, i) => {
    if (b >= c) idx = i;
  });
  const r: Rango = RANGOS[idx];
  const desde = CAMBIOS[idx];
  const destello = Math.max(0, 1 - (b - desde) / 0.04) * (b >= CAMBIOS[0] ? 1 : 0);
  const llama = entre(b, 0, 0.1);
  const cam = camara([{ b: 0, p: [0, 1.15, 5.2], l: [0, 1.0, 0], fov: 38 }, { b: 1, p: [0, 1.2, 4.9], l: [0, 1.0, 0], fov: 38 }], b);
  return (
    <>
      <EscenaNF cam={cam} fondo={r === "leyenda" ? "#2c1f52" : r === "diamante" ? "#173c58" : NF.noche2}>
        <group position={[0, 0.98, 0]} rotation={[0.25, -0.7 + b * 1.4, 0.1]} scale={0.34 * (1 + destello * 0.08)}>
          <Mancuerna rango={r} brillo={0.4} />
        </group>
        <PisoNF y={-0.1} brillo={r === "leyenda" ? "#b56cff" : NF.turquesa} />
      </EscenaNF>
      <AbsoluteFill style={{ background: "#ffffff", opacity: destello * 0.55, mixBlendMode: "screen" }} />
      <Img
        src={staticFile("nutrifit/llama.png")}
        style={{ position: "absolute", top: 520, left: 435 + 105 * (1 - llama), width: 210 * llama, opacity: llama, transform: `scale(${1 + 0.05 * Math.sin(b * 40)})` }}
      />
      <Titulo b={b} a={0} t={<>De <L c="#d9a066">Madera</L> a <L c="#c79bff">Leyenda</L></>} />
      <div
        style={{
          position: "absolute",
          top: 1225,
          left: 0,
          right: 120,
          textAlign: "center",
          fontFamily: MONT,
          fontWeight: 800,
          fontSize: 76,
          color: r === "leyenda" ? "#d6b3ff" : r === "diamante" ? "#a9e4ff" : NF.tinta,
          opacity: b >= CAMBIOS[0] ? 1 : 0,
          transform: `scale(${1 + destello * 0.15})`,
          ...borde,
        }}
      >
        {NOMBRE_RANGO[r]}
      </div>
    </>
  );
};

// ---- Escena 6: 2026 -> 2027, la mancuerna cae y el "+1" se ilumina -----------------------

const E6: React.FC<{ b: number }> = ({ b }) => {
  const hoja = mix(0, 1, entre(b, 0.08, 0.3));
  const flash = entre(b, 0.26, 0.3) * (1 - entre(b, 0.3, 0.42));
  const y = 0.5 + caida(b, 0.36, 0.5, 2.4);
  const brillo = entre(b, 0.55, 0.7);
  const cam = camara(
    [
      { b: 0, p: [0, 1.25, 5.6], l: [0, 1.05, -1.8], fov: 40 },
      { b: 0.4, p: [0.2, 1.1, 5.0], l: [0, 0.85, -0.8], fov: 40 },
      { b: 1, p: [0.35, 1.0, 4.1], l: [0, 0.65, 0], fov: 40 },
    ],
    b,
  );
  return (
    <>
      <EscenaNF cam={cam}>
        <group position={[0, 0.55, -2.4]} scale={0.62}>
          <Calendario hoja={hoja} anio={(i) => (i === 0 ? "2026" : "2027")} mes={(i) => (i === 0 ? "DICIEMBRE" : "ENERO")} brilla={hoja} />
        </group>
        {b > 0.34 ? (
          <group position={[0, y, 0.2]} rotation={[0, -0.2, 0]} scale={0.4}>
            <Mancuerna rango="leyenda" brillo={brillo} />
          </group>
        ) : null}
        <PisoNF />
      </EscenaNF>
      <AbsoluteFill style={{ background: "#ffffff", opacity: flash * 0.8, mixBlendMode: "screen" }} />
      <Titulo b={b} a={0.4} t={<>En 2027, que cada entrenamiento sume <L>+1</L></>} tam={84} />
    </>
  );
};

// ---- Escena 7: logo, nombre, precio y cómo comprar -------------------------------------

const E7: React.FC<{ b: number }> = ({ b }) => {
  const k = (a: number) => entre(b, a, a + 0.12);
  const cam = camara([{ b: 0, p: [0, 0.3, 5.2], l: [0, 0.3, 0], fov: 38 }], b);
  return (
    <>
      <EscenaNF cam={cam} fondo="#1a3247">
        <group position={[0, -1.25, -0.8]} rotation={[0.35, b * 1.4, 0]} scale={0.32}>
          <Mancuerna rango="platino" brillo={0.8} />
        </group>
      </EscenaNF>
      <div style={{ position: "absolute", top: 290, left: 0, right: 120, display: "flex", justifyContent: "center", opacity: k(0), transform: `scale(${0.85 + 0.15 * k(0)})` }}>
        <Img src={staticFile("nutrifit/logo_fondo_oscuro.png")} style={{ width: 380, height: 380, borderRadius: 48, boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }} />
      </div>
      <div style={{ position: "absolute", top: 700, left: 120, right: 120, textAlign: "center", opacity: k(0.06), fontFamily: MONT, color: NF.tinta }}>
        <div style={{ fontWeight: 800, fontSize: 110, lineHeight: 1 }}>
          NutriFit <span style={{ color: NF.lima }}>+1</span>
        </div>
        <div style={{ fontWeight: 500, fontSize: 36, color: NF.suave, marginTop: 14 }}>por NutriFit con Ciencia</div>
      </div>
      <div style={{ position: "absolute", top: 930, left: 120, right: 120, textAlign: "center", opacity: k(0.2), fontFamily: MONT, fontWeight: 800, fontSize: 50, color: NF.tinta }}>
        Desde <span style={{ color: NF.lima }}>$129</span> por 12 meses
      </div>
      <div style={{ position: "absolute", top: 1040, left: 120, right: 120, display: "flex", justifyContent: "center", opacity: k(0.36) }}>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 44, color: "#08131d", background: NF.lima, padding: "18px 34px", borderRadius: 999, boxShadow: `0 0 50px ${NF.lima}88` }}>
          Escríbeme “+1” por mensaje
        </div>
      </div>
      <div style={{ position: "absolute", top: 1170, left: 120, right: 120, textAlign: "center", opacity: k(0.4), fontFamily: MONT, fontWeight: 700, fontSize: 34, color: NF.turquesa }}>
        @nutrifit.conciencia
      </div>
    </>
  );
};

const ESCENAS = [E0, E1, E2, E3, E4, E5, E6, E7];

export const CAPTURAS = ["nutrifit/02_registrar_ejercicio.png", "nutrifit/03_grafica_de_fuerza.png", "nutrifit/04_semaforo_de_avance.png", "nutrifit/05_series_por_musculo_PRO.png"];

export const PromoNutriFit: React.FC = () => {
  const frame = useCurrentFrame();
  const listo = usePrecarga(CAPTURAS);
  if (!listo) return <AbsoluteFill style={{ background: NF.noche }} />;
  return (
    <AbsoluteFill style={{ background: NF.noche }}>
      <style>{fuentes}</style>
      {ESCENAS.map((E, i) => {
        const f = frame - INICIO[i];
        if (f < 0 || f >= DUR[i]) return null;
        const b = f / DUR[i];
        const op = i === 0 ? 1 : interpolate(f, [0, CRUCE], [0, 1], { extrapolateRight: "clamp" });
        return (
          <AbsoluteFill key={i} style={{ opacity: op }}>
            <E b={b} />
          </AbsoluteFill>
        );
      })}
      <Subtitulos />
      <Voz />
    </AbsoluteFill>
  );
};

/** Portada (PNG aparte): título grande con la mancuerna. */
export const PortadaNutriFit: React.FC = () => (
  <AbsoluteFill style={{ background: NF.noche }}>
    <style>{fuentes}</style>
    <EscenaNF cam={{ p: [0.3, 1.25, 5.0], l: [0, 1.0, 0], fov: 40 }}>
      <group position={[-0.1, 0.75, 0]} rotation={[0.25, -0.5, 0.08]} scale={0.52}>
        <Mancuerna rango="oro" brillo={0.5} />
      </group>
      <PisoNF />
    </EscenaNF>
    <Titulo b={1} t={<>¿Llevas <L>meses</L> cargando lo mismo?</>} y={280} tam={118} />
    <div style={{ position: "absolute", top: 1420, left: 120, right: 120, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 40, color: NF.turquesa }}>
      @nutrifit.conciencia
    </div>
  </AbsoluteFill>
);

