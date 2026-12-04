import { generarCodigoElemento } from "../../../data/DatosMock";
import { ElementoProyecto } from "../../../shared/models/ElementoProyecto";
import { TipoUsuario } from "../../../shared/models/TipoUsuario";
import { CreadorElemento } from "./CreadorElemento";

export class CreadorTipoUsuario extends CreadorElemento {
  crearElemento(
    id: string,
    proyectoId: string,
    nombre: string,
    descripcion: string,
  ): ElementoProyecto {
    return new TipoUsuario(
      id,
      proyectoId,
      generarCodigoElemento("TU"),
      nombre,
      descripcion,
    );
  }
}
