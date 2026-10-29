import { Proyecto } from "../../../shared/models/Proyecto";
import { MatrizTrazabilidad } from "../models/MatrizTrazabilidad";

export abstract class EstrategiaMatriz {
  abstract construir(proyecto: Proyecto): MatrizTrazabilidad;
}
