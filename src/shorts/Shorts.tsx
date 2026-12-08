import React from "react";
import { AGUJETAS } from "./agujetas";
import { ARDOR } from "./ardor";
import { CREATINA } from "./creatina";
import { CONTINUUM } from "./continuum";
import { ENERGIA1 } from "./energia1";
import { ENERGIA2 } from "./energia2";
import { FIBRAS1 } from "./fibras1";
import { FIBRAS2 } from "./fibras2";
import { FIBRAS3 } from "./fibras3";
import { SOMATOTIPOS } from "./somatotipos";
import { AYUNAS } from "./ayunas";
import { CALAMBRES } from "./calambres";
import { SUENO } from "./sueno";
import { VENTANA } from "./ventana";
import { MTOR } from "./mtor";
import { INTERFERENCIA } from "./interferencia";
import { BCAA } from "./bcaa";
import { CARNITINA } from "./carnitina";
import { FRUCTOSA } from "./fructosa";
import { NEAT } from "./neat";
import { RESPUESTA } from "./respuesta";
import { PRINCIPIANTE } from "./principiante";
import { AGUA } from "./agua";
import { DORMIR5 } from "./dormir5";
import { VELOCISTA } from "./velocista";
import { VACACIONES } from "./vacaciones";
import { PHELPS } from "./phelps";
import { REPETICIONES } from "./repeticiones";
import { FUTBOL } from "./futbol";
import { ESTANCAMIENTO } from "./estancamiento";
import { ENJUAGUE } from "./enjuague";
import { TESTFIBRAS } from "./testfibras";
import { FATMAX } from "./fatmax";
import { FATIGA } from "./fatiga";
import { HIPERTROFIA } from "./hipertrofia";
import { CONTRACCION1 } from "./contraccion1";
import { CONTRACCION2 } from "./contraccion2";
import { AYUNO } from "./ayuno";
import { GLUCOSA } from "./glucosa";
import { DEFICIT } from "./deficit";
import { MICROBIOTA } from "./microbiota";
import { MAGNESIO } from "./magnesio";
import { COLAGENO } from "./colageno";
import { CORTISOL } from "./cortisol";
import { CAFEINA } from "./cafeina";

import { PROTEINA } from "./proteina";
import { durShort, ShortDef, ShortVista } from "./marco";

export const SHORTS: ShortDef[] = [CREATINA, ARDOR, AGUJETAS, PROTEINA, CONTINUUM, CONTRACCION1, CONTRACCION2, ENERGIA1, ENERGIA2, FIBRAS1, FIBRAS2, FIBRAS3, SOMATOTIPOS, HIPERTROFIA, FATIGA, AYUNAS, CALAMBRES, SUENO, VENTANA, MTOR, INTERFERENCIA, BCAA, CARNITINA, FRUCTOSA, NEAT, RESPUESTA, PRINCIPIANTE, AGUA, DORMIR5, VELOCISTA, VACACIONES, PHELPS, REPETICIONES, FUTBOL, ESTANCAMIENTO, ENJUAGUE, TESTFIBRAS, FATMAX, AYUNO, GLUCOSA, DEFICIT, MICROBIOTA, MAGNESIO, COLAGENO, CORTISOL, CAFEINA];

export { durShort };

export const ShortView: React.FC<{ shortId: string }> = ({ shortId }) => {
  const s = SHORTS.find((x) => x.id === shortId) ?? SHORTS[0];
  return <ShortVista short={s} />;
};
