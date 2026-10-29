import { Request, Response } from "express";
import { dashboardFacade } from "../../modules/MonitoreoTareas/facade/DashboardFacade";
import { repositorioProyecto } from "../../modules/ProyectosRoles/repositories/RepositorioProyecto";

export function leerDashboard(_request: Request, response: Response) {
  response.json(dashboardFacade.obtenerResumenDashboardActual());
}

export function leerTareas(_request: Request, response: Response) {
  const projectId =
    typeof _request.query.proyectoId === "string"
      ? _request.query.proyectoId
      : undefined;
  response.json(dashboardFacade.obtenerTodasLasTareas(projectId));
}

export function crearTarea(request: Request, response: Response) {
  const { proyectoId, titulo, rolAsignado, fechaLimite } = request.body ?? {};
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

  response.json(dashboardFacade.toTaskResponse(task));
}
