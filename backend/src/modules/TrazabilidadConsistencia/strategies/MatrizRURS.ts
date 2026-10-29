import {
  relacionesUsuarioSoftware,
  requisitosSoftware,
  requisitosUsuario,
} from "../../../data/DatosMock";
import { Proyecto } from "../../../shared/models/Proyecto";
import { MatrizTrazabilidad } from "../models/MatrizTrazabilidad";
import { EstrategiaMatriz } from "./EstrategiaMatriz";

export class MatrizRURS extends EstrategiaMatriz {
  construir(proyecto: Proyecto): MatrizTrazabilidad {
    const filas = requisitosUsuario
      .filter((requisito) => requisito.proyectoId === proyecto.getId())
      .map((requisito) => requisito.codigo);
    const columnas = requisitosSoftware
      .filter((requisito) => requisito.proyectoId === proyecto.getId())
      .map((requisito) => requisito.codigo);

    return new MatrizTrazabilidad(
      "RURS",
      filas,
      columnas,
      filas.map((fila) =>
        columnas.map((columna) =>
          (relacionesUsuarioSoftware[fila] ?? []).includes(columna),
        ),
      ),
    );
  }
}
