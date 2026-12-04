import { ElementoProyecto } from "./ElementoProyecto";

export class ModuloSoftware extends ElementoProyecto {
  getTipo(): string {
    return "MOD";
  }

  getCategoria(): string {
    return "Módulos";
  }

  operacion(): string {
    return this.descripcion;
  }
}
