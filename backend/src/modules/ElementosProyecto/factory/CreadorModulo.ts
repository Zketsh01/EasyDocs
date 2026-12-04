import { generarCodigoElemento } from "../../../data/DatosMock";
import { ElementoProyecto } from "../../../shared/models/ElementoProyecto";
import { ModuloSoftware } from "../../../shared/models/ModuloSoftware";
import { CreadorElemento } from "./CreadorElemento";

export class CreadorModulo extends CreadorElemento {
  crearElemento(
    id: string,
    proyectoId: string,
    nombre: string,
    descripcion: string,
  ): ElementoProyecto {
    return new ModuloSoftware(
      id,
      proyectoId,
      generarCodigoElemento("MOD"),
      nombre,
      descripcion,
    );
  }
}
