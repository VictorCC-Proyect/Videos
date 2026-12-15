import React from "react";
import { CarruselDef, CarruselVista } from "./marco";
import { FIBRAS } from "./fibras";
import { MITOS } from "./mitos";
import { VACACIONES } from "./vacaciones";

export const CARRUSELES: CarruselDef[] = [FIBRAS, MITOS, VACACIONES];

export const CarruselView: React.FC<{ cId: string }> = ({ cId }) => {
  const c = CARRUSELES.find((x) => x.id === cId) ?? CARRUSELES[0];
  return <CarruselVista c={c} />;
};
