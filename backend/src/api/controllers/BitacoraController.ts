import { Request, Response } from "express";
import { servicioBitacora } from "../../modules/BitacoraVersionado/services/ServicioBitacora";
import { repositorioProyecto } from "../../modules/ProyectosRoles/repositories/RepositorioProyecto";

export function leerBitacoraProyecto(request: Request, response: Response) {
  const proyectoId = request.params.id;
  if (!repositorioProyecto.obtenerProyecto(proyectoId)) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  const elementoId =
    typeof request.query.elementoId === "string" && request.query.elementoId.trim()
      ? request.query.elementoId.trim()
      : undefined;

  if (elementoId) {
    response.json(
      servicioBitacora
        .obtenerHistorial(elementoId)
        .filter((registro) => registro.getProyectoId() === proyectoId),
    );
    return;
  }

  response.json(servicioBitacora.obtenerHistorialGeneral(proyectoId));
}

export function leerHistorialElemento(request: Request, response: Response) {
  const elementoId = request.params.id;
  response.json(servicioBitacora.obtenerHistorial(elementoId));
}
