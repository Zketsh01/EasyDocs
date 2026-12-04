import { ElementoProyecto } from "./ElementoProyecto";

export class Incremento extends ElementoProyecto {
  getTipo(): string {
    return "INC";
  }

  getCategoria(): string {
    return "Hitos / Incrementos";
  }

  operacion(): string {
    return this.descripcion;
  }
}
