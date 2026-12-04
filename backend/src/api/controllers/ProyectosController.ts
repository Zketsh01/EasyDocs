import { Request, Response } from "express";
import { servicioProyectosRoles } from "../../modules/ProyectosRoles/facade/ServicioProyectosRoles";

export function readProjects(_request: Request, response: Response) {
  response.json(servicioProyectosRoles.listarProyectos());
}

export function readProject(request: Request, response: Response) {
  const project = servicioProyectosRoles.consultarProyecto(request.params.id);
  if (!project) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  response.json(project);
}

export function createProject(request: Request, response: Response) {
  const { nombre, descripcion, autor } = request.body ?? {};
  if (typeof nombre !== "string" || typeof descripcion !== "string") {
    response.status(400).json({
      error: "Se requieren nombre y descripcion de texto válidos.",
    });
    return;
  }

  try {
    const project = servicioProyectosRoles.crearProyecto(
      nombre,
      descripcion,
      typeof autor === "string" && autor.trim() ? autor.trim() : "Administrador",
    );
    response.status(201).json(project);
  } catch (error) {
    response.status(400).json({
      error: error instanceof Error ? error.message : "No se pudo crear el proyecto.",
    });
  }
}

export function readProjectTeam(request: Request, response: Response) {
  const team = servicioProyectosRoles.obtenerEquipoProyecto(request.params.id);
  if (!team) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  response.json(team);
}

export function assignProjectRoles(request: Request, response: Response) {
  const { idUsuario, idsRoles, autor } = request.body ?? {};
  if (typeof idUsuario !== "string" || !Array.isArray(idsRoles)) {
    response.status(400).json({
      error: "Se requieren idUsuario y una lista de idsRoles.",
    });
    return;
  }

  try {
    servicioProyectosRoles.asignarRoles(
      request.params.id,
      idUsuario,
      idsRoles.map(String),
      typeof autor === "string" && autor.trim() ? autor.trim() : "Administrador",
    );
    const team = servicioProyectosRoles.obtenerEquipoProyecto(request.params.id);
    response.status(200).json(team ?? []);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudieron asignar los roles.";
    const status = message.includes("no encontrado") ? 404 : 400;
    response.status(status).json({ error: message });
  }
}

export function readUsers(_request: Request, response: Response) {
  response.json(servicioProyectosRoles.listarUsuarios());
}

export function readRoles(_request: Request, response: Response) {
  response.json(servicioProyectosRoles.listarRoles());
}
