import { guardarEstadoJson, registrosVersion } from "../../../data/DatosMock";
import { RegistroVersion } from "../models/RegistroVersion";

export class RegistryVersiones {
  private readonly registros: RegistroVersion[];

  constructor(registrosIniciales: RegistroVersion[] = registrosVersion) {
    this.registros = registrosIniciales;
  }

  guardar(registro: RegistroVersion): void {
    this.registros.push(registro);
    guardarEstadoJson();
  }

  buscarPorElemento(elementoId: string): RegistroVersion[] {
    return this.registros
      .filter((registro) => registro.getElementoId() === elementoId)
      .sort((a, b) => b.getVersion() - a.getVersion());
  }

  obtenerVersionVigente(elementoId: string): RegistroVersion | undefined {
    return this.registros.find(
      (registro) =>
        registro.getElementoId() === elementoId && registro.esVigente(),
    );
  }

  listarTodos(proyectoId?: string): RegistroVersion[] {
    return this.registros
      .filter(
        (registro) =>
          proyectoId === undefined || registro.getProyectoId() === proyectoId,
      )
      .sort((a, b) => b.getFecha().getTime() - a.getFecha().getTime());
  }
}
