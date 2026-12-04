import { Cambio } from "../models/Cambio";
import { ObservadorCambio } from "./ObservadorCambio";

export class GestorCambios {
  private observadores: ObservadorCambio[] = [];

  agregarObservador(observador: ObservadorCambio): void {
    if (!this.observadores.includes(observador)) {
      this.observadores.push(observador);
    }
  }

  eliminarObservador(observador: ObservadorCambio): void {
    this.observadores = this.observadores.filter((obs) => obs !== observador);
  }

  notificar(cambio: Cambio): void {
    for (const observador of this.observadores) {
      observador.actualizar(cambio);
    }
  }
}
