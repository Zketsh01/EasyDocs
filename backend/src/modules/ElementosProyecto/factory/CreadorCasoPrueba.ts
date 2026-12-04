import { generarCodigoElemento } from "../../../data/DatosMock";
import { CasoPrueba } from "../../../shared/models/CasoPrueba";
import { ElementoProyecto } from "../../../shared/models/ElementoProyecto";
import { CreadorElemento } from "./CreadorElemento";

export class CreadorCasoPrueba extends CreadorElemento {
  crearElemento(
    id: string,
    proyectoId: string,
    nombre: string,
    descripcion: string,
  ): ElementoProyecto {
    return new CasoPrueba(
      id,
      proyectoId,
      generarCodigoElemento("CP"),
      nombre,
      descripcion,
    );
  }
}
