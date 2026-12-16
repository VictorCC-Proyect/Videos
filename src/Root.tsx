import { Composition, Folder } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { FPS } from "./fisio/motor";
import {
  CAPITULOS,
  CAPITULOS_ACTIVIDAD,
  CAPITULOS_APTITUDES,
  CAPITULOS_CARDIO,
  CAPITULOS_ENERGIA,
  CapituloView,
  durCapitulo,
  VideoActividad,
  VideoAptitudes,
  VideoCardio,
  VideoCompleto,
  VideoEnergia,
} from "./fisio/Video";
import { durShort, SHORTS, ShortView } from "./shorts/Shorts";
import { CARRUSELES, CarruselView } from "./carruseles/Carruseles";
import { DURACION, PortadaNutriFit, PromoNutriFit } from "./nutrifit/promo";

// Cada <Composition> aparece en la barra lateral de Remotion Studio.

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AparatoLocomotor"
        component={VideoCompleto}
        durationInFrames={CAPITULOS.reduce((a, c) => a + durCapitulo(c), 0)}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Folder name="Capitulos">
        {CAPITULOS.map((c) => (
          <Composition
            key={c.id}
            id={c.id}
            component={CapituloView}
            durationInFrames={durCapitulo(c)}
            fps={FPS}
            width={1920}
            height={1080}
            defaultProps={{ capId: c.id }}
          />
        ))}
      </Folder>
      <Composition
        id="SistemasEnergeticos"
        component={VideoEnergia}
        durationInFrames={CAPITULOS_ENERGIA.reduce((a, c) => a + durCapitulo(c), 0)}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Folder name="Capitulos-Energia">
        {CAPITULOS_ENERGIA.map((c) => (
          <Composition
            key={c.id}
            id={c.id}
            component={CapituloView}
            durationInFrames={durCapitulo(c)}
            fps={FPS}
            width={1920}
            height={1080}
            defaultProps={{ capId: c.id }}
          />
        ))}
      </Folder>
      <Composition
        id="EjercicioActividadDeporte"
        component={VideoActividad}
        durationInFrames={CAPITULOS_ACTIVIDAD.reduce((a, c) => a + durCapitulo(c), 0)}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Folder name="Capitulos-Actividad">
        {CAPITULOS_ACTIVIDAD.map((c) => (
          <Composition
            key={c.id}
            id={c.id}
            component={CapituloView}
            durationInFrames={durCapitulo(c)}
            fps={FPS}
            width={1920}
            height={1080}
            defaultProps={{ capId: c.id }}
          />
        ))}
      </Folder>
      <Composition
        id="SistemaCardiovascular"
        component={VideoCardio}
        durationInFrames={CAPITULOS_CARDIO.reduce((a, c) => a + durCapitulo(c), 0)}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Folder name="Capitulos-Cardio">
        {CAPITULOS_CARDIO.map((c) => (
          <Composition
            key={c.id}
            id={c.id}
            component={CapituloView}
            durationInFrames={durCapitulo(c)}
            fps={FPS}
            width={1920}
            height={1080}
            defaultProps={{ capId: c.id }}
          />
        ))}
      </Folder>
      <Composition
        id="AptitudesFisicas"
        component={VideoAptitudes}
        durationInFrames={CAPITULOS_APTITUDES.reduce((a, c) => a + durCapitulo(c), 0)}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Folder name="Capitulos-Aptitudes">
        {CAPITULOS_APTITUDES.map((c) => (
          <Composition
            key={c.id}
            id={c.id}
            component={CapituloView}
            durationInFrames={durCapitulo(c)}
            fps={FPS}
            width={1920}
            height={1080}
            defaultProps={{ capId: c.id }}
          />
        ))}
      </Folder>
      <Folder name="Shorts">
        {SHORTS.map((s) => (
          <Composition
            key={s.id}
            id={s.id}
            component={ShortView}
            durationInFrames={durShort(s)}
            fps={FPS}
            width={1080}
            height={1920}
            defaultProps={{ shortId: s.id }}
          />
        ))}
      </Folder>
      <Folder name="NutriFit">
        <Composition id="NutriFit-Mas-1" component={PromoNutriFit} durationInFrames={DURACION} fps={FPS} width={1080} height={1920} />
        <Composition id="NutriFit-Portada" component={PortadaNutriFit} durationInFrames={1} fps={FPS} width={1080} height={1920} />
      </Folder>
      <Folder name="Carruseles">
        {CARRUSELES.map((c) => (
          <Composition
            key={c.id}
            id={c.id}
            component={CarruselView}
            durationInFrames={c.diapos.length}
            fps={FPS}
            width={1080}
            height={1350}
            defaultProps={{ cId: c.id }}
          />
        ))}
      </Folder>
      <Folder name="Ejemplo">
        <Composition
          id="HelloWorld"
          component={HelloWorld}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
    </>
  );
};
