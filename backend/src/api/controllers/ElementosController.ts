import { randomUUID } from "node:crypto";
import { Request, Response } from "express";
import { servicioElementos } from "../../modules/ElementosProyecto/ServicioElementos";
import { repositorioProyecto } from "../../modules/ProyectosRoles/repositories/RepositorioProyecto";

export function leerElementosProyecto(request: Request, response: Response) {
  if (!repositorioProyecto.obtenerProyecto(request.params.id)) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  const incluirInactivos = request.query.incluirInactivos === "true";
  response.json(
    servicioElementos.listarElementos(request.params.id, incluirInactivos),
  );
}

export function leerElemento(request: Request, response: Response) {
  const element = servicioElementos.obtenerElemento(request.params.id);
  if (!element) {
    response.status(404).json({ error: "Elemento no encontrado." });
    return;
  }

  response.json(element);
}

export function crearElementoProyecto(request: Request, response: Response) {
  const proyectoId = request.params.id;
  if (!repositorioProyecto.obtenerProyecto(proyectoId)) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  const { tipo, nombre, descripcion, autor } = request.body ?? {};
  if (
    typeof tipo !== "string" ||
    typeof nombre !== "string" ||
    !nombre.trim() ||
    typeof descripcion !== "string" ||
    !descripcion.trim()
  ) {
    response.status(400).json({
      error: "Se requieren tipo, nombre y descripcion válidos.",
    });
    return;
  }

  const creador = servicioElementos.obtenerCreadorPorTipo(tipo);
  if (!creador) {
    response.status(400).json({
      error: "Tipo de elemento inválido. Use RU, RS, MOD, CP, TU o INC.",
    });
    return;
  }

  const elemento = servicioElementos.crearElemento(
    creador,
    randomUUID().slice(0, 8),
    proyectoId,
    nombre,
    descripcion,
    typeof autor === "string" && autor.trim() ? autor.trim() : "Equipo EasyDocs",
  );
  response.status(201).json(elemento);
}

export function editarElementoProyecto(request: Request, response: Response) {
  const { nombre, descripcion, autor } = request.body ?? {};
  if (
    typeof nombre !== "string" ||
    !nombre.trim() ||
    typeof descripcion !== "string" ||
    !descripcion.trim()
  ) {
    response.status(400).json({
      error: "Se requieren nombre y descripcion válidos.",
    });
    return;
  }

  const actualizado = servicioElementos.editarElemento(
    request.params.id,
    nombre,
    descripcion,
    typeof autor === "string" && autor.trim() ? autor.trim() : "Equipo EasyDocs",
  );
  if (!actualizado) {
    response.status(404).json({ error: "Elemento vigente no encontrado." });
    return;
  }

  response.json(servicioElementos.obtenerElemento(request.params.id));
}

export function desactivarElementoProyecto(request: Request, response: Response) {
  const { autor } = request.body ?? {};
  const desactivado = servicioElementos.desactivarElemento(
    request.params.id,
    typeof autor === "string" && autor.trim() ? autor.trim() : "Equipo EasyDocs",
  );
  if (!desactivado) {
    response.status(404).json({ error: "Elemento vigente no encontrado." });
    return;
  }

  response.json(servicioElementos.obtenerElemento(request.params.id));
}
