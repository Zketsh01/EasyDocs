import { randomUUID } from "node:crypto";
import { Cambio } from "../models/Cambio";
import { RegistroVersion } from "../models/RegistroVersion";
import { GestorCambios } from "../observer/GestorCambios";
import { ObservadorCambio } from "../observer/ObservadorCambio";
import { RegistryVersiones } from "../registry/RegistryVersiones";

export class ServicioBitacora implements ObservadorCambio {
  constructor(private readonly registry: RegistryVersiones) {}

  actualizar(cambio: Cambio): void {
    this.registrarVersion(cambio);
  }

  registrarVersion(cambio: Cambio): void {
    const elementoId = cambio.getElementoId();
    const versionActual = this.registry.obtenerVersionVigente(elementoId);
    if (versionActual) {
      versionActual.marcarNoVigente();
    }

    const siguienteVersion = versionActual ? versionActual.getVersion() + 1 : 1;
    const nuevaVersion = new RegistroVersion(
      randomUUID(),
      elementoId,
      cambio.getTipoElemento(),
      cambio.getAutor(),
      cambio.getFecha(),
      siguienteVersion,
      true,
      cambio.getDescripcion(),
      cambio.getProyectoId(),
    );

    this.registry.guardar(nuevaVersion);
  }

  obtenerHistorial(elementoId: string): RegistroVersion[] {
    return this.registry.buscarPorElemento(elementoId);
  }

  obtenerHistorialGeneral(proyectoId?: string): RegistroVersion[] {
    return this.registry.listarTodos(proyectoId);
  }
}

export const registryVersiones = new RegistryVersiones();
export const servicioBitacora = new ServicioBitacora(registryVersiones);
export const gestorCambios = new GestorCambios();
gestorCambios.agregarObservador(servicioBitacora);
