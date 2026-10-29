import { Request, Response } from "express";
import { repositorioProyecto } from "../../modules/ProyectosRoles/repositories/RepositorioProyecto";

export function readProjects(_request: Request, response: Response) {
  response.json(repositorioProyecto.listarProyectos());
}

export function readProject(request: Request, response: Response) {
  const project = repositorioProyecto.obtenerProyecto(request.params.id);
  if (!project) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  response.json(project);
}
