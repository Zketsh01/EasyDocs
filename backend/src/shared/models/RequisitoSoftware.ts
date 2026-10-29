import { ElementoProyecto } from "./ElementoProyecto";

export class RequisitoSoftware extends ElementoProyecto {
  getTipo(): string {
    return "RS";
  }

  getCategoria(): string {
    return "Requisitos de software";
  }

  operacion(): string {
    return this.descripcion;
  }
}
