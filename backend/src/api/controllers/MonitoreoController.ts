import { Request, Response } from "express";
import { guardarEstadoJson } from "../../data/DatosMock";
import { Cambio } from "../../modules/BitacoraVersionado/models/Cambio";
import { gestorCambios } from "../../modules/BitacoraVersionado/services/ServicioBitacora";
import { dashboardFacade } from "../../modules/MonitoreoTareas/facade/DashboardFacade";
import { repositorioProyecto } from "../../modules/ProyectosRoles/repositories/RepositorioProyecto";

export function leerDashboard(request: Request, response: Response) {
  const proyectoId =
    typeof request.query.proyectoId === "string" && request.query.proyectoId.trim()
      ? request.query.proyectoId.trim()
      : undefined;

  if (!proyectoId) {
    response.json(dashboardFacade.obtenerResumenDashboardActual());
    return;
  }

  const proyecto = repositorioProyecto.obtenerProyecto(proyectoId);
  if (!proyecto) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  const resumen = dashboardFacade.obtenerResumenDashboard(proyecto);
  response.json({
    project: resumen.proyecto,
    indicators: {
      requirements: dashboardFacade.parseAvance(resumen.avanceRequisitos),
      modules: dashboardFacade.parseAvance(resumen.avanceModulos),
      testCases: dashboardFacade.parseAvance(resumen.avancePruebas),
      activeAlerts: resumen.alertasActivas,
    },
    pendingTasks: resumen.tareasPendientes.map((tarea) =>
      dashboardFacade.toTaskResponse(tarea),
    ),
  });
}

export function leerTareas(_request: Request, response: Response) {
  const projectId =
    typeof _request.query.proyectoId === "string"
      ? _request.query.proyectoId
      : undefined;
  response.json(dashboardFacade.obtenerTodasLasTareas(projectId));
}

export function crearTarea(request: Request, response: Response) {
  const { proyectoId, titulo, rolAsignado, fechaLimite, autor } = request.body ?? {};
  if (
    typeof proyectoId !== "string" ||
    typeof titulo !== "string" ||
    !titulo.trim() ||
    typeof rolAsignado !== "string" ||
    !rolAsignado.trim() ||
    typeof fechaLimite !== "string" ||
    !Number.isFinite(Date.parse(fechaLimite))
  ) {
    response.status(400).json({
      error:
        "Se requieren proyectoId, titulo, rolAsignado y una fechaLimite válida.",
    });
    return;
  }

  if (!repositorioProyecto.obtenerProyecto(proyectoId)) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  const task = dashboardFacade.crearTarea({
    proyectoId,
    titulo: titulo.trim(),
    rolAsignado: rolAsignado.trim(),
    fechaLimite: new Date(fechaLimite),
  });
  guardarEstadoJson();

  gestorCambios.notificar(
    new Cambio(
      `TAREA-${task.getId().slice(0, 6)}`,
      "Tarea",
      typeof autor === "string" && autor.trim() ? autor.trim() : "Equipo EasyDocs",
      new Date(),
      `Creación de tarea "${task.getTitulo()}" asignada al rol ${task.getRolAsignado()}.`,
      proyectoId,
    ),
  );

  response.status(201).json(dashboardFacade.toTaskResponse(task));
}

export function marcarTareaCompletada(request: Request, response: Response) {
  const task = dashboardFacade.obtenerTarea(request.params.id);
  if (!task) {
    response.status(404).json({ error: "Tarea no encontrada." });
    return;
  }

  if (!dashboardFacade.completarTarea(request.params.id)) {
    response.status(409).json({ error: "La tarea ya está completada." });
    return;
  }

  guardarEstadoJson();

  const autor =
    typeof request.body?.autor === "string" && request.body.autor.trim()
      ? request.body.autor.trim()
      : "Equipo EasyDocs";

  gestorCambios.notificar(
    new Cambio(
      `TAREA-${task.getId().slice(0, 6)}`,
      "Tarea",
      autor,
      new Date(),
      `Tarea completada: "${task.getTitulo()}".`,
      task.proyectoId,
    ),
  );

  response.json(dashboardFacade.toTaskResponse(task));
}
