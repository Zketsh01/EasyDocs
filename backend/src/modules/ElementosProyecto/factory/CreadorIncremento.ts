import { generarCodigoElemento } from "../../../data/DatosMock";
import { ElementoProyecto } from "../../../shared/models/ElementoProyecto";
import { Incremento } from "../../../shared/models/Incremento";
import { CreadorElemento } from "./CreadorElemento";

export class CreadorIncremento extends CreadorElemento {
  crearElemento(
    id: string,
    proyectoId: string,
    nombre: string,
    descripcion: string,
  ): ElementoProyecto {
    return new Incremento(
      id,
      proyectoId,
      generarCodigoElemento("INC"),
      nombre,
      descripcion,
    );
  }
}
