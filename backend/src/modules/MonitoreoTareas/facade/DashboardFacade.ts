import { randomUUID } from "node:crypto";
import { projects, tasks } from "../../../data/DatosMock";
import { Proyecto } from "../../../shared/models/Proyecto";
import { Tarea } from "../models/Tarea";
import { ResumenDashboard } from "../models/ResumenDashboard";
import { ServicioAlertas } from "../services/ServicioAlertas";
import { ServicioMetricas } from "../services/ServicioMetricas";
import { ServicioTareas } from "../services/ServicioTareas";
import { ServicioTrazabilidad } from "../../TrazabilidadConsistencia/ServicioTrazabilidad";

export class DashboardFacade {
  constructor(
    private readonly servicioMetricas: ServicioMetricas,
    private readonly servicioAlertas: ServicioAlertas,
    private readonly servicioTareas: ServicioTareas,
  ) {}

  obtenerResumenDashboard(proyecto: Proyecto): ResumenDashboard {
    return new ResumenDashboard(
      proyecto,
      this.servicioMetricas.obtenerAvanceRequisitos(proyecto.getId()),
      this.servicioMetricas.obtenerAvanceModulos(proyecto.getId()),
      this.servicioMetricas.obtenerAvancePruebas(proyecto.getId()),
      this.servicioAlertas.obtenerAlertasActivas(proyecto.getId()),
      this.obtenerTareasPendientes(proyecto.getId()),
    );
  }

  obtenerTareasPendientes(proyectoId: string): Tarea[] {
    return this.servicioTareas.obtenerTareasPendientes(proyectoId);
  }

  agregarTarea(tarea: Tarea): void {
    this.servicioTareas.agregarTarea(tarea);
  }

  completarTarea(tareaId: string): boolean {
    return this.servicioTareas.completarTarea(tareaId);
  }

  obtenerResumenDashboardActual() {
    const proyecto = projects[0];
    if (!proyecto) {
      return {
        project: null,
        indicators: {
          requirements: { completed: 0, total: 0 },
          modules: { completed: 0, total: 0 },
          testCases: { completed: 0, total: 0 },
          activeAlerts: 0,
        },
        pendingTasks: [],
      };
    }

    const resumen = this.obtenerResumenDashboard(proyecto);
    return {
      project: resumen.proyecto,
      indicators: {
        requirements: this.parseAvance(resumen.avanceRequisitos),
        modules: this.parseAvance(resumen.avanceModulos),
        testCases: this.parseAvance(resumen.avancePruebas),
        activeAlerts: resumen.alertasActivas,
      },
      pendingTasks: resumen.tareasPendientes.map((tarea) =>
        this.toTaskResponse(tarea),
      ),
    };
  }

  obtenerTodasLasTareas(proyectoId?: string) {
    return this.servicioTareas
      .obtenerTodasLasTareas(proyectoId)
      .map((tarea) => this.toTaskResponse(tarea));
  }

  obtenerTarea(tareaId: string): Tarea | undefined {
    return this.servicioTareas
      .obtenerTodasLasTareas()
      .find((tarea) => tarea.getId() === tareaId);
  }

  crearTarea(input: {
    proyectoId: string;
    titulo: string;
    rolAsignado: string;
    fechaLimite: Date;
  }): Tarea {
    const tarea = new Tarea(
      randomUUID(),
      input.proyectoId,
      input.titulo,
      input.rolAsignado,
      input.fechaLimite,
    );
    this.agregarTarea(tarea);
    return tarea;
  }

  toTaskResponse(tarea: Tarea) {
    return {
      id: tarea.getId(),
      projectId: tarea.proyectoId,
      title: tarea.getTitulo(),
      role: tarea.getRolAsignado(),
      timeRemaining: tarea.calcularTiempoRestante(),
      status: tarea.estaPendiente() ? "pendiente" : "completada",
      dueDate: tarea.fechaLimite.toISOString(),
      critical: tarea.esCritica(),
    };
  }

  parseAvance(avance: string) {
    const [completed, total] = avance.split("/").map(Number);
    return { completed, total };
  }
}

const servicioTareasCompartido = new ServicioTareas(tasks);

export const dashboardFacade = new DashboardFacade(
  new ServicioMetricas(),
  new ServicioAlertas(new ServicioTrazabilidad(), servicioTareasCompartido),
  servicioTareasCompartido,
);
