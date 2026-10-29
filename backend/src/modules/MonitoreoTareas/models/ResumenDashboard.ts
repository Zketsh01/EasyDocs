import { Tarea } from "./Tarea";
import { Proyecto } from "../../../shared/models/Proyecto";

export class ResumenDashboard {
  constructor(
    public readonly proyecto: Proyecto,
    public readonly avanceRequisitos: string,
    public readonly avanceModulos: string,
    public readonly avancePruebas: string,
    public readonly alertasActivas: number,
    public readonly tareasPendientes: Tarea[],
  ) {}

  mostrarResumen(): void {
    console.log(
      [
        `Proyecto: ${this.proyecto.getNombre()}`,
        `Requisitos: ${this.avanceRequisitos}`,
        `Módulos: ${this.avanceModulos}`,
        `Pruebas: ${this.avancePruebas}`,
        `Alertas activas: ${this.alertasActivas}`,
        `Tareas pendientes: ${this.tareasPendientes.length}`,
      ].join("\n"),
    );
  }
}
