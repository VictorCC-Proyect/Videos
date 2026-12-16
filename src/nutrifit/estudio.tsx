// Estudio 3D de NutriFit +1: fondo noche, mapa de entorno con un panel arriba, dos tiras
// verticales a los lados y una luz suave detrás (para reflejos de metal y cristal), sombras.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import { Cam } from "../fisio/motor";

export const NF = {
  noche: "#142536",
  noche2: "#1d3a52",
  lima: "#85F050",
  turquesa: "#26BEC8",
  sube: "#2fbf62",
  bien: "#F0B323",
  estancado: "#E5483F",
  tinta: "#F4F7F2",
  suave: "#9db4c4",
};
export const MONT = '"Montserrat", "InterV", Arial, sans-serif';

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...cam.p);
  c.lookAt(new THREE.Vector3(...cam.l));
  if (c.fov !== cam.fov) {
    c.fov = cam.fov;
    c.updateProjectionMatrix();
  }
  return null;
};

/** Entorno de estudio generado una vez con PMREM. */
const Entorno: React.FC<{ intensidad?: number }> = ({ intensidad = 1 }) => {
  const { gl, scene } = useThree();
  const env = useMemo(() => {
    const s = new THREE.Scene();
    s.background = new THREE.Color("#5a5f66");
    const luz = (w: number, h: number, p: THREE.Vector3Tuple, c: string, k: number, rot: THREE.Vector3Tuple = [0, 0, 0]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(...p);
      m.rotation.set(...rot);
      s.add(m);
    };
    luz(10, 10, [0, 6, 0], "#ffffff", 4, [Math.PI / 2, 0, 0]); // panel grande arriba
    luz(1.6, 10, [-5, 1, 1], "#e8f6ff", 5, [0, Math.PI / 2, 0]); // tira izquierda
    luz(1.6, 10, [5, 1, 1], "#e8f6ff", 5, [0, -Math.PI / 2, 0]); // tira derecha
    luz(12, 6, [0, 1, 7], "#9fb4c8", 0.9, [0, Math.PI, 0]); // rebote frontal suave
    luz(10, 6, [0, 1, -7], "#26BEC8", 0.6); // suave detrás
    luz(10, 3, [0, -4, 4], "#85F050", 0.1, [-Math.PI / 3, 0, 0]);
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(s, 0.02);
    pm.dispose();
    return rt.texture;
  }, [gl]);
  scene.environment = env;
  scene.environmentIntensity = intensidad;
  return null;
};

export const EscenaNF: React.FC<{ cam: Cam; children: React.ReactNode; fondo?: string; luz?: number }> = ({ cam, children, fondo = NF.noche2, luz = 1 }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${fondo} 0%, ${NF.noche} 70%)` }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: cam.fov, near: 0.01, far: 500 }} gl={{ antialias: true }} shadows>
        <Rig cam={cam} />
        <Entorno intensidad={1.3 * luz} />
        <ambientLight intensity={0.25 * luz} />
        <directionalLight position={[2, 8, 4]} intensity={2.2 * luz} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
        <directionalLight position={[-5, 2, -4]} intensity={1.0 * luz} color={NF.turquesa} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Piso que solo recibe sombra (más un brillo suave). */
export const PisoNF: React.FC<{ y?: number; brillo?: string }> = ({ y = 0, brillo = NF.turquesa }) => (
  <group position={[0, y, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <shadowMaterial opacity={0.45} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
      <circleGeometry args={[2.6, 64]} />
      <meshBasicMaterial color={brillo} transparent opacity={0.08} toneMapped={false} />
    </mesh>
  </group>
);

/** Carga una imagen de public/ como textura nítida (espera a que cargue antes de renderizar). */
const CACHE: Record<string, THREE.Texture> = {};

/**
 * Carga de antemano (fuera del canvas) las imágenes de public/ que usarán los celulares.
 * Devuelve true cuando todas están listas; mientras tanto el render espera (delayRender).
 */
export const usePrecarga = (rutas: string[]) => {
  const faltan = rutas.filter((r) => !CACHE[r]);
  const [listo, setListo] = useState(faltan.length === 0);
  const [h] = useState(() => (faltan.length ? delayRender("capturas", { timeoutInMilliseconds: 60000 }) : null));
  useEffect(() => {
    if (h === null) return;
    const loader = new THREE.TextureLoader();
    Promise.all(
      rutas.map(
        (r) =>
          new Promise<void>((ok) =>
            loader.load(
              staticFile(r),
              (t) => {
                t.colorSpace = THREE.SRGBColorSpace;
                t.anisotropy = 16;
                t.minFilter = THREE.LinearMipmapLinearFilter;
                CACHE[r] = t;
                ok();
              },
              undefined,
              () => ok(),
            ),
          ),
      ),
    ).then(() => {
      setListo(true);
      continueRender(h);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h]);
  return listo;
};

const useTextura = (ruta: string) => CACHE[ruta] ?? null;

/** Celular 3D sencillo sin marca. La captura (1100x2182) va como textura sin deformar. */
export const Celular: React.FC<{ pantalla: string; pantalla2?: string; mezcla?: number }> = ({ pantalla, pantalla2, mezcla = 0 }) => {
  const t1 = useTextura(pantalla);
  const t2 = useTextura(pantalla2 ?? pantalla);
  const W = 1.0;
  const H = (W * 2182) / 1100;
  const cuerpo = useMemo(() => {
    const w = W + 0.1;
    const h = H + 0.12;
    const r = 0.14;
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 6, curveSegments: 16 });
    g.translate(0, 0, -0.08);
    return g;
  }, [H]);
  const pantallaGeo = useMemo(() => {
    // rectángulo con esquinas redondeadas y UV 0..1
    const r = 0.08;
    const s = new THREE.Shape();
    const w = W;
    const h = H;
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ShapeGeometry(s, 16);
    const pos = g.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = pos.getX(i) / w + 0.5;
      uv[i * 2 + 1] = pos.getY(i) / h + 0.5;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return g;
  }, [H]);
  return (
    <group>
      <mesh geometry={cuerpo} castShadow>
        <meshPhysicalMaterial color="#0d1218" metalness={0.6} roughness={0.25} clearcoat={1} />
      </mesh>
      {t1 ? (
        <mesh geometry={pantallaGeo} position={[0, 0, 0.003]}>
          <meshBasicMaterial map={t1} toneMapped={false} />
        </mesh>
      ) : null}
      {t2 && pantalla2 && mezcla > 0 ? (
        <mesh geometry={pantallaGeo} position={[0, 0, 0.005]}>
          <meshBasicMaterial map={t2} toneMapped={false} transparent opacity={mezcla} />
        </mesh>
      ) : null}
      {/* reflejo sutil del vidrio */}
      <mesh geometry={pantallaGeo} position={[0, 0, 0.008]}>
        <meshPhysicalMaterial transparent opacity={0.06} roughness={0.05} metalness={0} clearcoat={1} color="#ffffff" />
      </mesh>
    </group>
  );
};

/** Alto del celular (unidades) para encuadrar. */
export const ALTO_CEL = (1.0 * 2182) / 1100;
