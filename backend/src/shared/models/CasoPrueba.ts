import { ElementoProyecto } from "./ElementoProyecto";

export class CasoPrueba extends ElementoProyecto {
  getTipo(): string {
    return "CP";
  }

  getCategoria(): string {
    return "Casos de prueba";
  }

  operacion(): string {
    return this.descripcion;
  }
}
