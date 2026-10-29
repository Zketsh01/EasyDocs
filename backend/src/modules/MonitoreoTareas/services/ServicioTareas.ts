import { Tarea } from "../models/Tarea";

export class ServicioTareas {
  constructor(private readonly listaTareas: Tarea[]) {}

  obtenerTareasPendientes(proyectoId: string): Tarea[] {
    return this.listaTareas.filter(
      (tarea) => tarea.proyectoId === proyectoId && tarea.estaPendiente(),
    );
  }

  obtenerTodasLasTareas(proyectoId?: string): Tarea[] {
    return proyectoId
      ? this.listaTareas.filter((tarea) => tarea.proyectoId === proyectoId)
      : [...this.listaTareas];
  }

  agregarTarea(tarea: Tarea): void {
    this.listaTareas.push(tarea);
  }

  completarTarea(tareaId: string): boolean {
    const tarea = this.listaTareas.find(
      (item) => item.getId() === tareaId && item.estaPendiente(),
    );
    if (!tarea) {
      return false;
    }

    tarea.marcarComoCompletada();
    return true;
  }
}
