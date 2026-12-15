// Short (formato 2): ¿Cuánto músculo pierdes si dejas el gym 2 semanas?
// Fuentes: Hwang 2017 (doi 10.1519/JSC.0000000000001807): 2 semanas sin entrenar conservan fuerza y masa magra. Holway, Tomo 1, 1.5.3 (1 g glucógeno ≈ 3 g agua). Bruusgaard 2010 (doi 10.1073/pnas.0913935107) y Cumming 2024 (doi 10.1113/JP285675): los mionúcleos se conservan al desentrenar. Taaffe 1997 (doi 10.1111/j.1365-2281.1997.tb00010.x): se recupera rápido al reentrenar.
import React from "react";
import { AbsoluteFill } from "remotion";
import { camara, entre, lineal, mix, PlanoDef, useBeat, V3 } from "../fisio/motor";
import { Polvo } from "../fisio/modelos/comun";
import { Humano } from "../fisio/modelos/cuerpo";
import { Mol } from "../fisio/modelos/energia";
import { Escena3D, Etiquetas } from "../fisio/ui";
import { EscenaCompartir } from "./cierre";
import { Chip, Dato, Destello, K, ShortDef, Titular } from "./marco";
import { Atleta, Piso, Proteina } from "./modelos";
import { FibraMemoria, FibraReserva, GymFondo, NUC_BASE, NUC_C, NUC_NUEVOS, posGotaUnidad, posGranulo, posNucleo, UnidadGlucogeno } from "./modelos-desentrenar1";
import { SentadillaBarra } from "./modelos-futbol";
import { H_SATELITE } from "./modelos-hipertrofia";
import { CalendarioSemanas } from "./modelos-principiante";
import { Rotulos } from "./modelos-sueno";
import { Igual } from "./modelos-ventana";
import { camViaje, cortesViaje, Viaje } from "./viaje";

const GLU_C = "#b49bff";

// 0 · Gancho: sentadilla en el rack; deja la barra y se va; calendario de 2 semanas ----------------
const G1 = 0.44;

const Gancho: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const sale = b >= G1;
  const k = 0.45 + 0.45 * Math.sin(b * 16);
  const anda = lineal(b, G1, 0.95);
  const pos: V3 = [mix(0.2, 2.4, anda), 0, mix(0.05, -0.15, anda)];
  const cal = entre(b, 0.5, 0.6);
  const dias = lineal(b, 0.56, 0.86);
  const cam = sale
    ? camara(
        [
          { b: G1, p: [-0.5, 1.5, 5.4], l: [0.15, 0.95, 0], fov: 38 },
          { b: 1, p: [-0.9, 1.4, 4.9], l: [0.1, 0.95, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: 0, p: [1.1, 1.35, 4.4], l: [0, 0.95, 0], fov: 38 },
          { b: G1, p: [0.7, 1.2, 3.8], l: [0, 0.95, 0], fov: 38 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} fondo="#1b3a44">
        <GymFondo barraEnRack={sale} />
        {sale ? (
          <group position={pos} rotation={[0, 1.35, 0]}>
            <Humano fase={b * 34} marcha={0.6} musculo={0.85} brilla={0.1} />
          </group>
        ) : (
          <SentadillaBarra k={k} musculo={0.85} brilla={0.25 + 0.25 * k} colorBrillo={K.lima} />
        )}
        {cal > 0.01 ? (
          <group position={[0.05, 1.0, 0.6]} scale={0.8 * cal}>
            <CalendarioSemanas semanas={2} marca={dias} color={K.cian} cab={K.naranja} />
          </group>
        ) : null}
      </Escena3D>
      <Destello b={b} en={[G1]} />
      <Chip b={b} a={0.56} z={1.1} t={dias >= 0.99 ? "2 SEMANAS SIN GYM" : "2 SEMANAS"} x={540} y={1100} color={K.cian} />
      <Titular b={b} a={0.64} z={1.1} y={250} tam={104} t={<>Mucho <span style={{ color: K.lima }}>menos</span> de lo que crees</>} />
    </AbsoluteFill>
  );
};

// 1 · Estudio: antes vs 2 semanas después, casi iguales; fuerza y masa magra se conservan -------------
const XA = -0.9;
const XD = 0.9;

const Estudio: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const k = 0.5 + 0.5 * Math.sin(b * 10);
  const fz = entre(b, 0.55, 0.62) * (1 - entre(b, 0.7, 0.76));
  const mm = entre(b, 0.74, 0.8);
  const cal = entre(b, 0.32, 0.42);
  const ig = entre(b, 0.84, 0.92);
  const cam = camara(
    [
      { b: 0, p: [XA + 0.4, 1.2, 5.2], l: [XA, 0.85, 0], fov: 38 },
      { b: 0.26, p: [XA - 0.1, 1.15, 4.9], l: [XA, 0.85, 0], fov: 38 },
      { b: 0.42, p: [0.25, 1.3, 8.1], l: [0, 0.9, 0], fov: 40 },
      { b: 1, p: [-0.3, 1.2, 7.7], l: [0, 0.9, 0], fov: 40 },
    ],
    b,
  );
  const brillo = { brilla: 0.15 + 0.5 * Math.max(fz, mm), colorBrillo: mm > fz ? K.lima : K.naranja };
  return (
    <AbsoluteFill>
      <Escena3D cam={cam}>
        <group position={[XA, 0, 0]}>
          <Atleta ej="flex" k={k} musculo={0.85} {...brillo} />
          <Piso color={K.suave} brillo={0.3} />
        </group>
        <group position={[XD, 0, 0]}>
          <Atleta ej="flex" k={k} musculo={0.84} {...brillo} />
          <Piso color={K.cian} brillo={0.3 + 0.3 * cal} />
        </group>
        {cal > 0.01 ? (
          <group position={[0, 1.6, 0.1]} scale={0.42 * cal}>
            <CalendarioSemanas semanas={2} marca={1} color={K.cian} cab={K.naranja} />
          </group>
        ) : null}
        {ig > 0.01 ? <Igual p={[0, 0.95, 0.2]} escala={1.1 * ig} color={K.lima} /> : null}
      </Escena3D>
      <Destello b={b} en={[0.55, 0.74]} color={mm > 0 ? K.lima : K.naranja} />
      <Rotulos
        cam={cam}
        b={b}
        items={[
          { p: [XA, 1.92, 0], t: "ANTES", a: 0.32, z: 1.1, color: K.suave, tam: 50, anton: true, ancla: "centro" },
          { p: [XD, 1.92, 0], t: "2 SEMANAS DESPUÉS", a: 0.36, z: 1.1, color: K.cian, tam: 38, anton: true, ancla: "centro" },
        ]}
      />
      <Dato b={b} a={0.04} z={1.1} t="2 semanas sin pesas" color={K.cian} y={250} tam={76} />
      <Chip b={b} a={0.56} z={1.1} t="FUERZA ✓" x={290} y={1100} color={K.naranja} />
      <Chip b={b} a={0.75} z={1.1} t="MASA MAGRA ✓" x={760} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 2 · Viaje a la fibra: se gasta el glucógeno y con él sale agua; la fibra se "deshincha" --------------
const VI = 0.3;
const IG = Array.from({ length: 15 })
  .map((_, i) => i)
  .sort((x, y) => posGranulo(y, 0)[2] - posGranulo(x, 0)[2])[0];

const Desinflado: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < VI;
  const t = lineal(b, 0, VI) * 0.72;
  const vacia = lineal(b, 0.42, 0.95);
  const des = entre(b, 0.5, 0.95);
  const cam = fuera
    ? camViaje(t)
    : camara(
        [
          { b: VI, p: [0, 3.4, 5.9], l: [0, 0.35, 0], fov: 40 },
          { b: 0.62, p: [0.8, 3.0, 5.6], l: [0, 0.3, 0], fov: 40 },
          { b: 1, p: [-0.6, 2.4, 6.0], l: [0, 0.2, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={fuera ? undefined : [7, 20]}>
        {fuera ? <Viaje t={t} b={b} ej="flex" colorBrillo={GLU_C} /> : <FibraReserva b={b} vacia={vacia} desinfla={des} />}
        {!fuera ? <Polvo b={b} radio={5} /> : null}
      </Escena3D>
      <Destello b={b} en={[...cortesViaje(0, VI / 0.72).slice(0, 2), VI]} color={GLU_C} />
      {!fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: posGranulo(IG, des), t: "Glucógeno", a: 0.36, z: 0.6, o: [-60, -170], color: GLU_C },
          ]}
        />
      ) : null}
      {!fuera ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[{ p: [1.55, 0.9, 0.9], t: "agua", a: 0.66, z: 1.1, color: K.cian, tam: 56, anton: true, ancla: "centro" }]}
        />
      ) : null}
      <Titular b={b} a={0.03} z={VI} y={250} tam={120} t={<>¿Te ves <span style={{ color: K.cian }}>desinflado</span>?</>} />
      <Dato b={b} a={VI + 0.04} z={0.66} t="Menos glucógeno" sub="el azúcar de reserva" color={GLU_C} y={250} tam={84} />
      <Dato b={b} a={0.66} z={1.1} t="…y con él se va agua" color={K.cian} y={250} tam={84} />
    </AbsoluteFill>
  );
};

// 3 · 1 g de glucógeno ≈ 3 g de agua; al vaciarse se van juntos; las miofibrillas siguen ahí ----------
const P1 = 0.46;

const Proporcion: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const cerca = b < P1;
  const gotas = [entre(b, 0.15, 0.22), entre(b, 0.23, 0.3), entre(b, 0.31, 0.38)];
  const vacia = lineal(b, 0.5, 0.8);
  const des = entre(b, 0.52, 0.82);
  const resalta = entre(b, 0.8, 0.88);
  const cam = cerca
    ? camara(
        [
          { b: 0, p: [0, -0.3, 5.4], l: [0, -0.56, 0], fov: 40 },
          { b: P1, p: [0.45, -0.4, 5.9], l: [0, -0.56, 0], fov: 40 },
        ],
        b,
      )
    : camara(
        [
          { b: P1, p: [0, 3.4, 5.9], l: [0, 0.35, 0], fov: 40 },
          { b: 0.78, p: [0.7, 3.0, 5.5], l: [0, 0.3, 0], fov: 40 },
          { b: 1, p: [0.3, 2.0, 5.0], l: [0, 0.15, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[7, 20]}>
        {cerca ? (
          <group scale={0.78}>
            <UnidadGlucogeno b={b} gotas={gotas} brilla={entre(b, 0.02, 0.1)} />
          </group>
        ) : (
          <FibraReserva b={b} vacia={vacia} desinfla={des} resalta={resalta} />
        )}
        <Polvo b={b} radio={5} />
      </Escena3D>
      <Destello b={b} en={[P1]} color={GLU_C} />
      {cerca ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [0, 0.82, 0], t: "1 g GLUCÓGENO", a: 0.04, z: 0.4, color: GLU_C, tam: 54, anton: true, ancla: "centro" },
            ...[0, 1, 2].map((j) => {
              const q = posGotaUnidad(j);
              return { p: [q[0] * 0.78, q[1] * 0.78 + 0.02, 0.5] as V3, t: "1 g", a: 0.17 + j * 0.08, z: 0.5, color: K.tinta, tam: 40, anton: true, ancla: "centro" as const };
            }),
          ]}
        />
      ) : null}
      {!cerca ? (
        <Etiquetas cam={cam} b={b} items={[{ p: [0.15, 1.3, 0.25], t: "Miofibrillas", a: 0.82, z: 1.1, o: [60, -150], color: K.lima }]} />
      ) : null}
      <Dato b={b} a={0.38} z={1.1} t={<>1 g glucógeno <span style={{ color: K.tinta }}>≈</span> <span style={{ color: K.cian }}>3 g agua</span></>} color={GLU_C} y={250} tam={70} />
      <Chip b={b} a={0.55} z={0.8} t="SE VAN JUNTOS" x={540} y={1100} color={K.cian} />
      <Chip b={b} a={0.8} z={1.1} t="EL MÚSCULO SIGUE AHÍ" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 4 · Memoria muscular: al entrenar, células satélite aportan núcleos nuevos que mandan a hacer proteína ---
const M1 = 0.24;
const R_M = (b: number) => mix(0.72, 0.85, entre(b, 0.5, 0.68));
/** Sitio donde se arma la proteína junto al núcleo nuevo i. */
const sitioProt = (i: number, R: number): V3 => {
  const q = posNucleo(NUC_NUEVOS[i], R);
  return [q[0] + 0.32, q[1] * 0.55 + 0.12, q[2] * 0.7];
};

const Memoria: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const fuera = b < M1;
  const k = 0.5 + 0.5 * Math.sin(b * 22);
  const R = R_M(b);
  const nuevos = [entre(b, 0.4, 0.52), entre(b, 0.45, 0.57), entre(b, 0.5, 0.62)];
  const prot = lineal(b, 0.7, 0.98);
  const pulso = 0.5 + 0.5 * Math.sin(b * 30);
  const n1 = posNucleo(NUC_NUEVOS[1], R);
  const cam = fuera
    ? camara(
        [
          { b: 0, p: [0.6, 1.35, 3.8], l: [0, 1.05, 0], fov: 38 },
          { b: M1, p: [0.45, 1.3, 1.7], l: [0.2, 1.15, 0], fov: 38 },
        ],
        b,
      )
    : camara(
        [
          { b: M1, p: [0, 0.25, 6.4], l: [0, -0.05, 0], fov: 40 },
          { b: 0.64, p: [-0.3, 0.3, 5.4], l: [0, -0.05, 0], fov: 40 },
          { b: 0.76, p: [n1[0] + 0.5, n1[1] + 0.35, n1[2] + 3.3], l: [n1[0] + 0.15, n1[1] - 0.2, n1[2]], fov: 40 },
          { b: 1, p: [n1[0] + 0.8, n1[1] + 0.4, n1[2] + 3.0], l: [n1[0] + 0.2, n1[1] - 0.2, n1[2]], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={fuera ? undefined : [6, 20]}>
        {fuera ? (
          <>
            <Atleta ej="curl" k={k} musculo={0.85} brilla={0.2 + 0.4 * k} colorBrillo={K.lima} />
            <Piso color={K.lima} brillo={0.35} />
          </>
        ) : (
          <>
            <FibraMemoria R={R} nuevos={nuevos} brillo={0} brilloNuevos={entre(b, 0.66, 0.72) * (0.4 + 0.6 * pulso)} />
            {prot > 0
              ? [0, 1, 2].map((i) => {
                  const q = posNucleo(NUC_NUEVOS[i], R);
                  const s = sitioProt(i, R);
                  return (
                    <group key={i}>
                      {[0, 1, 2].map((m) => {
                        const f = (b * 7 + m / 3 + i * 0.2) % 1;
                        return <Mol key={m} p={[mix(q[0], s[0], f), mix(q[1], s[1], f), mix(q[2], s[2], f) + 0.05]} color={K.cian} r={0.035} op={Math.sin(f * Math.PI)} />;
                      })}
                      <Proteina p={s} n={Math.max(1, Math.round(prot * 10))} escala={0.32} giro={b * 3 + i} seed={`d1p${i}`} />
                    </group>
                  );
                })
              : null}
            <Polvo b={b} radio={6} />
          </>
        )}
      </Escena3D>
      <Destello b={b} en={[M1]} color={NUC_C} />
      {!fuera ? (
        <Etiquetas
          cam={cam}
          b={b}
          items={[
            { p: posNucleo(NUC_BASE[1], R), t: "Núcleo", a: M1 + 0.03, z: 0.42, o: [-40, -170], color: NUC_C },
            { p: posNucleo(NUC_NUEVOS[2], R, nuevos[2]), t: "Célula satélite", a: 0.3, z: 0.5, o: [-60, 190], color: H_SATELITE },
            { p: posNucleo(NUC_NUEVOS[0], R), t: "Núcleo nuevo", a: 0.56, z: 0.72, o: [-40, -190], color: NUC_C },
            { p: sitioProt(1, R), t: "Proteína", a: 0.8, z: 1.1, o: [60, -170], color: K.lima },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.03} z={1.1} t="MEMORIA MUSCULAR" color={K.lima} y={250} tam={92} />
      <Chip b={b} a={0.5} z={0.74} t="+ NÚCLEOS NUEVOS" x={540} y={1100} color={K.morado} />
      <Chip b={b} a={0.76} z={1.1} t="MANDAN A HACER PROTEÍNA" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

// 5 · Al desentrenar la fibra adelgaza pero los núcleos se quedan; al volver crece más rápido -------------
const Q1 = 0.46;
const TODOS = [1, 1, 1];

const Quedan: React.FC<{ textos: string[] }> = ({ textos }) => {
  const b = useBeat(textos);
  const antes = b < Q1;
  const pulso = 0.5 + 0.5 * Math.sin(b * 26);
  const brillo = entre(b, 0.2, 0.3) * (0.55 + 0.45 * pulso);
  const R0 = mix(0.85, 0.64, entre(b, 0.04, 0.3));
  const Rmem = mix(0.64, 0.85, entre(b, 0.52, 0.66));
  const R1 = mix(0.64, 0.85, lineal(b, 0.52, 0.98));
  const nuevos1 = [entre(b, 0.62, 0.7), entre(b, 0.74, 0.82), entre(b, 0.86, 0.94)];
  const YT = 0.8;
  const cam = antes
    ? camara(
        [
          { b: 0, p: [0, 0.3, 6.3], l: [0, -0.05, 0], fov: 40 },
          { b: 0.3, p: [0.35, 0.25, 4.6], l: [0.1, -0.05, 0.2], fov: 40 },
          { b: Q1, p: [-0.2, 0.3, 4.2], l: [0, -0.05, 0.2], fov: 40 },
        ],
        b,
      )
    : camara(
        [
          { b: Q1, p: [0.25, -0.3, 9.0], l: [0, -0.55, 0], fov: 40 },
          { b: 1, p: [-0.3, -0.35, 8.6], l: [0, -0.55, 0], fov: 40 },
        ],
        b,
      );
  return (
    <AbsoluteFill>
      <Escena3D cam={cam} niebla={[6, 24]}>
        {antes ? (
          <FibraMemoria R={R0} nuevos={TODOS} brillo={brillo} />
        ) : (
          <>
            <group position={[0, YT, 0]} scale={0.75}>
              <FibraMemoria R={R1} nuevos={nuevos1.map((f) => (f > 0.01 ? f : -1))} brillo={0} />
            </group>
            <group position={[0, -YT, 0]} scale={0.75}>
              <FibraMemoria R={Rmem} nuevos={TODOS} brillo={0.5 + 0.5 * pulso} />
            </group>
          </>
        )}
        <Polvo b={b} radio={6} />
      </Escena3D>
      <Destello b={b} en={[Q1]} color={NUC_C} />
      {!antes ? (
        <Rotulos
          cam={cam}
          b={b}
          items={[
            { p: [-1.45, YT + 0.05, 0.9], t: "1ª VEZ", a: Q1 + 0.02, z: 1.1, color: K.tinta, tam: 50, anton: true, ancla: "izq" },
            { p: [-1.45, -YT + 0.05, 0.9], t: "CON MEMORIA", a: Q1 + 0.04, z: 1.1, color: K.lima, tam: 50, anton: true, ancla: "izq" },
          ]}
        />
      ) : null}
      <Dato b={b} a={0.03} z={Q1} t="Sin entrenar" sub="la fibra adelgaza" color={K.cian} y={250} tam={84} />
      <Chip b={b} a={0.24} z={Q1} t="LOS NÚCLEOS SE QUEDAN" x={540} y={1100} color={K.morado} />
      <Dato b={b} a={Q1 + 0.02} z={1.1} t="Volver cuesta menos" color={K.lima} y={250} tam={80} />
      <Chip b={b} a={0.74} z={1.1} t="MEMORIA MUSCULAR" x={540} y={1100} color={K.lima} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ textos: string[] }> = ({ textos }) => (
  <EscenaCompartir
    textos={textos}
    pregunta={<>¿Qué se pierde primero: la <span style={{ color: K.naranja }}>fuerza</span> o el <span style={{ color: K.cian }}>cardio</span>? 👉 Parte 2 mañana</>}
    escribe="Yo digo que…"
    cta="Sígueme para la Parte 2 y mándaselo a quien deja el gym en vacaciones"
  />
);

const T = [
  "¿Cuánto músculo pierdes si dejas el gym dos semanas? Mucho menos de lo que crees.",
  "En un estudio, hombres entrenados dejaron las pesas **dos semanas** y conservaron su **fuerza** y su masa magra.",
  "Entonces, ¿por qué te ves **desinflado**? Porque tu músculo guarda menos **glucógeno**, el azúcar de reserva, y con él se va **agua**.",
  "Cada gramo de glucógeno se guarda con unos **tres gramos de agua**: la fibra se ve más delgada, pero el músculo sigue ahí.",
  "Y lo mejor: la **memoria muscular**. Al entrenar, tus fibras ganan **núcleos** nuevos, los que mandan a construir proteína.",
  "Al dejar de entrenar, esos núcleos **se quedan**. Por eso volver a ganar lo perdido suele costarte **menos** que la primera vez.",
  "¿Qué se pierde primero: la fuerza o el cardio? Parte dos, mañana. **Sígueme** y mándaselo a quien deja el gym en vacaciones.",
];

const ESCENAS = [Gancho, Estudio, Desinflado, Proporcion, Memoria, Quedan, Final];

export const DESENTRENAR1: ShortDef = {
  id: "Short-Desentrenar1",
  titulo: "¿Cuánto músculo pierdes si dejas el gym 2 semanas?",
  gancho: <>¿Cuánto <span style={{ color: K.lima }}>músculo</span> pierdes si dejas el gym 2 semanas?</>,
  planos: ESCENAS.map((Escena, i) => ({ id: `desentrenar1-${i}`, seccion: "", textos: [T[i]], Escena })) as PlanoDef[],
};
