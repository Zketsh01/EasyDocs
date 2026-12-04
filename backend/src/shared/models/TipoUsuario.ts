import { ElementoProyecto } from "./ElementoProyecto";

export class TipoUsuario extends ElementoProyecto {
  getTipo(): string {
    return "TU";
  }

  getCategoria(): string {
    return "Tipos de usuario";
  }

  operacion(): string {
    return this.descripcion;
  }
}
