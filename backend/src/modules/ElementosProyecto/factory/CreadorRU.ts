import { generarCodigoElemento } from "../../../data/DatosMock";
import { ElementoProyecto } from "../../../shared/models/ElementoProyecto";
import { RequisitoUsuario } from "../../../shared/models/RequisitoUsuario";
import { CreadorElemento } from "./CreadorElemento";

export class CreadorRU extends CreadorElemento {
  crearElemento(
    id: string,
    proyectoId: string,
    nombre: string,
    descripcion: string,
  ): ElementoProyecto {
    return new RequisitoUsuario(
      id,
      proyectoId,
      generarCodigoElemento("RU"),
      nombre,
      descripcion,
    );
  }
}
