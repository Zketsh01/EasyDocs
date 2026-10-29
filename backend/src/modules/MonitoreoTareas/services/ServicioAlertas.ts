import { ServicioTrazabilidad } from "../../TrazabilidadConsistencia/ServicioTrazabilidad";

export class ServicioAlertas {
  constructor(
    private readonly servicioTrazabilidad: ServicioTrazabilidad,
  ) {}

  obtenerAlertasActivas(proyectoId: string): number {
    return this.servicioTrazabilidad.detectarInconsistencias(proyectoId).length;
  }
}
