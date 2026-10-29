import { ElementoProyecto } from "./ElementoProyecto";

export class RequisitoUsuario extends ElementoProyecto {
  getTipo(): string {
    return "RU";
  }

  getCategoria(): string {
    return "Requisitos de usuario";
  }

  operacion(): string {
    return this.descripcion;
  }
}
