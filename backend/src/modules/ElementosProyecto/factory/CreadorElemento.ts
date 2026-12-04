import { ElementoProyecto } from "../../../shared/models/ElementoProyecto";

export abstract class CreadorElemento {
  abstract crearElemento(
    id: string,
    proyectoId: string,
    nombre: string,
    descripcion: string,
  ): ElementoProyecto;
}
