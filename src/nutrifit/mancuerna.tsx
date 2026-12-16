// Mancuerna 3D de NutriFit +1, modelada con las medidas de medidas_mancuernas_3D.md.
// Eje de la barra: X. Discos por lado (centro X / grosor / radio). La tapa lleva "+1" grabado.
import React, { useMemo } from "react";
import * as THREE from "three";

export type Rango = "madera" | "bronce" | "plata" | "oro" | "platino" | "diamante" | "leyenda";
export const RANGOS: Rango[] = ["madera", "bronce", "plata", "oro", "platino", "diamante", "leyenda"];
export const NOMBRE_RANGO: Record<Rango, string> = {
  madera: "Madera",
  bronce: "Bronce",
  plata: "Plata",
  oro: "Oro",
  platino: "Platino",
  diamante: "Diamante",
  leyenda: "Leyenda",
};

type Disco = [number, number, number];
const DISCOS: Record<Rango, Disco[]> = {
  madera: [[0.98, 0.4, 0.6]],
  bronce: [
    [0.92, 0.26, 0.76],
    [1.2, 0.24, 0.56],
  ],
  plata: [
    [0.9, 0.26, 0.86],
    [1.2, 0.26, 0.66],
  ],
  oro: [
    [0.86, 0.26, 0.95],
    [1.16, 0.26, 0.78],
    [1.43, 0.22, 0.56],
  ],
  platino: [
    [0.86, 0.26, 1.0],
    [1.16, 0.26, 0.82],
    [1.43, 0.22, 0.6],
  ],
  diamante: [
    [0.88, 0.32, 1.04],
    [1.25, 0.3, 0.84],
    [1.56, 0.24, 0.6],
  ],
  leyenda: [
    [0.88, 0.32, 1.1],
    [1.25, 0.3, 0.88],
    [1.56, 0.24, 0.62],
  ],
};

const rgb = (r: number, g: number, b: number) => new THREE.Color(r, g, b);

// ---- Texturas de canvas -----------------------------------------------------

const canvasTex = (w: number, h: number, dibuja: (c: CanvasRenderingContext2D) => void, srgb = true) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  dibuja(cv.getContext("2d") as CanvasRenderingContext2D);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** Veta de madera (se repite a lo largo del objeto). */
const texMadera = () =>
  canvasTex(512, 512, (c) => {
    c.fillStyle = "#b8743c";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      const y = (i / 90) * 512 + Math.sin(i * 1.7) * 6;
      c.strokeStyle = i % 3 === 0 ? "rgba(90,45,15,0.55)" : "rgba(150,85,35,0.35)";
      c.lineWidth = 1 + (i % 4);
      c.beginPath();
      for (let x = 0; x <= 512; x += 16) c.lineTo(x, y + Math.sin(x / 60 + i) * 5 + Math.sin(x / 23 + i * 0.3) * 2);
      c.stroke();
    }
  });

/** Moleteado en diamante (relieve para el agarre). */
const texMoleteado = () =>
  canvasTex(
    256,
    256,
    (c) => {
      c.fillStyle = "#808080";
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = "#ffffff";
      c.lineWidth = 3;
      for (let i = -256; i < 512; i += 16) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + 256, 256);
        c.stroke();
        c.strokeStyle = "#000000";
        c.beginPath();
        c.moveTo(i + 256, 0);
        c.lineTo(i, 256);
        c.stroke();
        c.strokeStyle = "#ffffff";
      }
    },
    false,
  );

/** "+1" sobre fondo transparente para la cara de la tapa. */
const texMas1 = (color: string) =>
  canvasTex(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = color;
    c.font = "800 150px Montserrat, Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("+1", 128, 140);
  });

// ---- Geometrias --------------------------------------------------------------

/** Perfil de disco para LatheGeometry (eje Y): bordes redondeados y canal en cada cara. */
const perfilDisco = (r0: number, R: number, grosor: number, bisel: number): THREE.Vector2[] => {
  const h = grosor / 2;
  const p: THREE.Vector2[] = [];
  const canal = R * 0.66;
  const cw = Math.min(0.03, R * 0.04);
  const cd = 0.012;
  // cara inferior (y = -h), de dentro hacia fuera, con canal
  p.push(new THREE.Vector2(r0, -h));
  p.push(new THREE.Vector2(canal - cw, -h));
  p.push(new THREE.Vector2(canal - cw * 0.5, -h + cd));
  p.push(new THREE.Vector2(canal + cw * 0.5, -h + cd));
  p.push(new THREE.Vector2(canal + cw, -h));
  // esquina redondeada inferior
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
    p.push(new THREE.Vector2(R - bisel + Math.cos(a) * bisel, -h + bisel + Math.sin(a) * bisel));
  }
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    p.push(new THREE.Vector2(R - bisel + Math.cos(a) * bisel, h - bisel + Math.sin(a) * bisel));
  }
  p.push(new THREE.Vector2(canal + cw, h));
  p.push(new THREE.Vector2(canal + cw * 0.5, h - cd));
  p.push(new THREE.Vector2(canal - cw * 0.5, h - cd));
  p.push(new THREE.Vector2(canal - cw, h));
  p.push(new THREE.Vector2(r0, h));
  return p;
};

const geoDisco = (R: number, grosor: number, octagonal: boolean) => {
  const bisel = octagonal ? Math.min(0.09, grosor * 0.3) : 0.045;
  const g = new THREE.LatheGeometry(perfilDisco(0.15, R, grosor, bisel), octagonal ? 8 : 72, octagonal ? Math.PI / 8 : 0);
  g.rotateZ(-Math.PI / 2); // eje Y -> eje X
  g.computeVertexNormals();
  return g;
};

// ---- Materiales ---------------------------------------------------------------

type Mats = { disco: THREE.Material; barra: THREE.Material; agarre: THREE.Material; tapa: THREE.Material; mas1: string; aro?: boolean; resplandor?: string };

const metal = (c: THREE.Color, rough: number, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: rough, clearcoat: 0.3, ...extra });

const cristal = (c: THREE.Color) =>
  new THREE.MeshPhysicalMaterial({
    color: c,
    metalness: 0,
    roughness: 0.04,
    transmission: 1,
    thickness: 0.6,
    ior: 1.6,
    attenuationColor: c,
    attenuationDistance: 0.9,
    clearcoat: 1,
    specularIntensity: 1,
    envMapIntensity: 1.6,
    side: THREE.DoubleSide,
  });

const conAgarre = (base: THREE.MeshPhysicalMaterial, bump: THREE.Texture) => {
  const m = base.clone();
  m.bumpMap = bump;
  m.bumpScale = 2.5;
  m.roughness = Math.min(1, base.roughness + 0.15);
  return m;
};

const materiales = (r: Rango): Mats => {
  const mol = texMoleteado();
  mol.wrapS = mol.wrapT = THREE.RepeatWrapping;
  mol.repeat.set(6, 2);
  const plata = metal(rgb(0.93, 0.94, 0.96), 0.2);
  const oro = metal(rgb(1.0, 0.7, 0.26), 0.13);
  switch (r) {
    case "madera": {
      const t = texMadera();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      const m = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 });
      return { disco: m, barra: m, agarre: m, tapa: metal(rgb(0.55, 0.56, 0.58), 0.35), mas1: "#111111" };
    }
    case "bronce": {
      const m = metal(rgb(0.84, 0.4, 0.2), 0.2);
      return { disco: m, barra: m, agarre: conAgarre(m, mol), tapa: m, mas1: "#111111" };
    }
    case "plata":
      return { disco: plata, barra: plata, agarre: conAgarre(plata, mol), tapa: plata, mas1: "#111111" };
    case "oro":
      return { disco: oro, barra: oro, agarre: conAgarre(oro, mol), tapa: oro, mas1: "#111111" };
    case "platino": {
      const m = metal(rgb(0.84, 0.93, 0.95), 0.07);
      const negra = metal(rgb(0.08, 0.09, 0.1), 0.25);
      return { disco: m, barra: negra, agarre: conAgarre(negra, mol), tapa: m, mas1: "#26BEC8", aro: true };
    }
    case "diamante":
      return { disco: cristal(rgb(0.55, 0.85, 1.0)), barra: plata, agarre: conAgarre(plata, mol), tapa: plata, mas1: "#111111" };
    case "leyenda":
      return { disco: cristal(rgb(0.62, 0.3, 0.95)), barra: oro, agarre: conAgarre(oro, mol), tapa: oro, mas1: "#111111", resplandor: "#b56cff" };
  }
};

// ---- Modelo -------------------------------------------------------------------

/**
 * Mancuerna centrada en el origen, a lo largo de X.
 * `brillo` 0..1 enciende el "+1" de la tapa (y el resplandor de Leyenda/Platino).
 */
export const Mancuerna: React.FC<{ rango: Rango; brillo?: number; escala?: number }> = ({ rango, brillo = 0, escala = 1 }) => {
  const octa = rango === "diamante" || rango === "leyenda";
  const discos = DISCOS[rango];
  const mats = useMemo(() => materiales(rango), [rango]);
  const geos = useMemo(() => discos.map(([, g, R]) => geoDisco(R, g, octa)), [discos, octa]);
  const tex1 = useMemo(() => texMas1(mats.mas1), [mats.mas1]);
  const texBrillo = useMemo(() => texMas1(rango === "platino" ? "#7ff6ff" : "#c8ff9a"), [rango]);
  const ultimo = discos[discos.length - 1];
  const tapaR = rango === "madera" ? 0.3 : 0.37;
  const tapaX = ultimo[0] + ultimo[1] / 2 + 0.07;
  const primero = discos[0];
  const collarX = primero[0] - primero[1] / 2 - 0.06;
  const finBarra = tapaX;
  const lados = [1, -1];
  return (
    <group scale={escala}>
      {/* barra: centro (agarre) y extremos más delgados */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={mats.agarre} castShadow>
        <cylinderGeometry args={[0.19, 0.19, 1.12, 48]} />
      </mesh>
      {lados.map((s) => (
        <group key={s} scale={[s, 1, 1]}>
          <mesh position={[(0.56 + finBarra) / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.barra} castShadow>
            <cylinderGeometry args={[0.155, 0.155, finBarra - 0.56, 40]} />
          </mesh>
          {/* collarín */}
          {rango !== "madera" ? (
            <mesh position={[collarX, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.tapa} castShadow>
              <cylinderGeometry args={[0.27, 0.27, 0.12, 48]} />
            </mesh>
          ) : null}
          {discos.map(([x], i) => (
            <mesh key={i} geometry={geos[i]} position={[x, 0, 0]} material={mats.disco} castShadow />
          ))}
          {mats.aro
            ? discos.map(([x, g, R], i) => (
                <mesh key={`a${i}`} position={[x + g / 2 + 0.002, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[R * 0.86, 0.014, 10, 96]} />
                  <meshBasicMaterial color="#5ff3ff" toneMapped={false} />
                </mesh>
              ))
            : null}
          {/* tapa final */}
          <mesh position={[tapaX, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.tapa} castShadow>
            <cylinderGeometry args={[tapaR, tapaR, 0.14, 64]} />
          </mesh>
          {/* "+1" grabado en la cara exterior */}
          <mesh position={[tapaX + 0.071, 0, 0]} rotation={[0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} scale={[s, 1, 1]}>
            <circleGeometry args={[tapaR * 0.92, 48]} />
            <meshBasicMaterial map={tex1} transparent toneMapped={false} depthWrite={false} />
          </mesh>
          {brillo > 0 ? (
            <mesh position={[tapaX + 0.073, 0, 0]} rotation={[0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} scale={[s, 1, 1]}>
              <circleGeometry args={[tapaR * 0.92, 48]} />
              <meshBasicMaterial map={texBrillo} transparent opacity={brillo} blending={THREE.AdditiveBlending} toneMapped={false} depthWrite={false} />
            </mesh>
          ) : null}
        </group>
      ))}
      {mats.resplandor ? (
        <pointLight position={[0, 0, 0.6]} intensity={6} distance={4} color={mats.resplandor} />
      ) : null}
    </group>
  );
};
