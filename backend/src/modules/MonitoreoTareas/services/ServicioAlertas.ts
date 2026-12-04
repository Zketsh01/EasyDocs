import { ServicioTrazabilidad } from "../../TrazabilidadConsistencia/ServicioTrazabilidad";
import { ServicioTareas } from "./ServicioTareas";

export class ServicioAlertas {
  constructor(
    private readonly servicioTrazabilidad: ServicioTrazabilidad,
    private readonly servicioTareas?: ServicioTareas,
  ) {}

  obtenerAlertasActivas(proyectoId: string): number {
    const inconsistencias =
      this.servicioTrazabilidad.detectarInconsistencias(proyectoId).length;
    const tareasCriticas = this.servicioTareas
      ? this.servicioTareas
          .obtenerTareasPendientes(proyectoId)
          .filter((tarea) => tarea.esCritica()).length
      : 0;
    return inconsistencias + tareasCriticas;
  }
}
