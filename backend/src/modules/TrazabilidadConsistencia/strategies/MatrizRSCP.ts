import {
  casosPrueba,
  relacionesSoftwarePrueba,
  requisitosSoftware,
} from "../../../data/DatosMock";
import { Proyecto } from "../../../shared/models/Proyecto";
import { MatrizTrazabilidad } from "../models/MatrizTrazabilidad";
import { EstrategiaMatriz } from "./EstrategiaMatriz";

export class MatrizRSCP extends EstrategiaMatriz {
  construir(proyecto: Proyecto): MatrizTrazabilidad {
    const filas = requisitosSoftware
      .filter((requisito) => requisito.proyectoId === proyecto.getId())
      .map((requisito) => requisito.codigo);
    const columnas = casosPrueba
      .filter((caso) => caso.proyectoId === proyecto.getId())
      .map((caso) => caso.codigo);

    return new MatrizTrazabilidad(
      "RSCP",
      filas,
      columnas,
      filas.map((fila) =>
        columnas.map((columna) =>
          (relacionesSoftwarePrueba[fila] ?? []).includes(columna),
        ),
      ),
    );
  }
}
