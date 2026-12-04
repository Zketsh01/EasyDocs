import { Cambio } from "../models/Cambio";

export interface ObservadorCambio {
  actualizar(cambio: Cambio): void;
}
