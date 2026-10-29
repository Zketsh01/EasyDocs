import { Request, Response } from "express";
import { servicioElementos } from "../../modules/ElementosProyecto/ServicioElementos";
import { repositorioProyecto } from "../../modules/ProyectosRoles/repositories/RepositorioProyecto";

export function leerElementosProyecto(request: Request, response: Response) {
  if (!repositorioProyecto.obtenerProyecto(request.params.id)) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  response.json(servicioElementos.listarElementos(request.params.id));
}

export function leerElemento(request: Request, response: Response) {
  const element = servicioElementos.obtenerElemento(request.params.id);
  if (!element) {
    response.status(404).json({ error: "Elemento no encontrado." });
    return;
  }

  response.json(element);
}
