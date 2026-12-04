import { generarCodigoElemento } from "../../../data/DatosMock";
import { ElementoProyecto } from "../../../shared/models/ElementoProyecto";
import { RequisitoSoftware } from "../../../shared/models/RequisitoSoftware";
import { CreadorElemento } from "./CreadorElemento";

export class CreadorRS extends CreadorElemento {
  crearElemento(
    id: string,
    proyectoId: string,
    nombre: string,
    descripcion: string,
  ): ElementoProyecto {
    return new RequisitoSoftware(
      id,
      proyectoId,
      generarCodigoElemento("RS"),
      nombre,
      descripcion,
    );
  }
}
