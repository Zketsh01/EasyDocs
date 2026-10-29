import { Request, Response } from "express";
import { ServicioTrazabilidad } from "../../modules/TrazabilidadConsistencia/ServicioTrazabilidad";

const servicioTrazabilidad = new ServicioTrazabilidad();

export function leerTrazabilidadProyecto(request: Request, response: Response) {
  const tipo = request.query.tipo;
  if (tipo !== undefined && !servicioTrazabilidad.esTipoMatriz(tipo)) {
    response.status(400).json({ error: "El tipo debe ser RURS o RSCP." });
    return;
  }

  const traceability = servicioTrazabilidad.obtenerTrazabilidadProyecto(
    request.params.id,
    tipo === undefined ? undefined : tipo,
  );
  if (!traceability) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  response.json(traceability);
}

export function leerAlertasProyecto(request: Request, response: Response) {
  const alerts = servicioTrazabilidad.obtenerAlertasProyecto(request.params.id);
  if (!alerts) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  response.json(alerts);
}
