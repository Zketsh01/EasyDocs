import {
  casosPrueba,
  relacionesUsuarioPrueba,
  requisitosUsuario,
} from "../../data/DatosMock";
import { Proyecto } from "../../shared/models/Proyecto";
import { Alerta } from "./models/Alerta";
import { MatrizTrazabilidad } from "./models/MatrizTrazabilidad";
import { RepositorioProyecto } from "../ProyectosRoles/repositories/RepositorioProyecto";
import { EstrategiaMatriz } from "./strategies/EstrategiaMatriz";
import { MatrizRSCP } from "./strategies/MatrizRSCP";
import { MatrizRURS } from "./strategies/MatrizRURS";

export class ServicioTrazabilidad {
  constructor(
    private estrategia: EstrategiaMatriz = new MatrizRURS(),
    private readonly repositorioProyecto = new RepositorioProyecto(),
  ) {}

  cambiarEstrategia(estrategia: EstrategiaMatriz): void {
    this.estrategia = estrategia;
  }

  generarMatriz(
    idProyecto: string,
    estrategia: EstrategiaMatriz = this.estrategia,
  ): MatrizTrazabilidad | undefined {
    const proyecto = this.repositorioProyecto.obtenerProyecto(idProyecto);
    return proyecto ? estrategia.construir(proyecto) : undefined;
  }

  detectarInconsistencias(idProyecto: string): Alerta[] {
    const proyecto = this.repositorioProyecto.obtenerProyecto(idProyecto);
    if (!proyecto) {
      return [];
    }

    const matrices = [
      new MatrizRURS().construir(proyecto),
      new MatrizRSCP().construir(proyecto),
    ];
    const alertas = matrices.flatMap((matriz) => this.alertasDeMatriz(matriz));

    const matrizRequisitoPrueba = this.matrizUsuarioPrueba(proyecto);
    return [
      ...alertas,
      ...this.alertasDeMatriz(matrizRequisitoPrueba),
    ].filter(
      (alerta, index, todas) =>
        todas.findIndex(
          (otra) =>
            otra.tipo === alerta.tipo &&
            otra.codigoElemento === alerta.codigoElemento,
        ) === index,
    );
  }

  obtenerTrazabilidadProyecto(idProyecto: string, tipo?: "RURS" | "RSCP") {
    const proyecto = this.repositorioProyecto.obtenerProyecto(idProyecto);
    if (!proyecto) {
      return undefined;
    }

    if (!tipo) {
      return {
        projectId: idProyecto,
        testCases: casosPrueba
          .filter((caso) => caso.proyectoId === idProyecto)
          .map((caso) => caso.codigo),
        links: Object.entries(relacionesUsuarioPrueba).map(
          ([requirementCode, linkedCases]) => ({
            requirementCode,
            testCases: linkedCases,
          }),
        ),
      };
    }

    const estrategia = tipo === "RURS" ? new MatrizRURS() : new MatrizRSCP();
    const matriz = this.generarMatriz(idProyecto, estrategia);
    return matriz ? this.serializarMatriz(idProyecto, matriz) : undefined;
  }

  obtenerAlertasProyecto(idProyecto: string) {
    if (!this.repositorioProyecto.obtenerProyecto(idProyecto)) {
      return undefined;
    }

    return this.detectarInconsistencias(idProyecto).map((alerta) => ({
      type: alerta.tipo,
      message: alerta.mensaje,
      elementCode: alerta.codigoElemento,
    }));
  }

  esTipoMatriz(value: unknown): value is "RURS" | "RSCP" {
    return value === "RURS" || value === "RSCP";
  }

  serializarMatriz(idProyecto: string, matriz: MatrizTrazabilidad) {
    return {
      projectId: idProyecto,
      type: matriz.tipo,
      rows: matriz.filas,
      columns: matriz.columnas,
      cells: matriz.celdas,
    };
  }

  alertasDeMatriz(matriz: MatrizTrazabilidad): Alerta[] { //para generar datos del html
    return matriz.filas.flatMap((fila, index) =>
      matriz.celdas[index].some(Boolean)
        ? []
        : [
            new Alerta(
              "SIN_TRAZABILIDAD",
              `El elemento ${fila} no tiene relaciones en la matriz ${matriz.tipo}.`,
              fila,
            ),
          ],
    );
  }

  matrizUsuarioPrueba(proyecto: Proyecto): MatrizTrazabilidad {
    const filas = requisitosUsuario
      .filter((requisito) => requisito.proyectoId === proyecto.getId())
      .map((requisito) => requisito.codigo);
    const columnas = casosPrueba
      .filter((caso) => caso.proyectoId === proyecto.getId())
      .map((caso) => caso.codigo);
    return new MatrizTrazabilidad(
      "RUCP",
      filas,
      columnas,
      filas.map((fila) =>
        columnas.map((columna) =>
          (relacionesUsuarioPrueba[fila] ?? []).includes(columna),
        ),
      ),
    );
  }
}
