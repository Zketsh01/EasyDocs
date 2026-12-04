import { Request, Response } from "express";
import { actualizarRelacionTrazabilidad } from "../../data/DatosMock";
import { Cambio } from "../../modules/BitacoraVersionado/models/Cambio";
import { gestorCambios } from "../../modules/BitacoraVersionado/services/ServicioBitacora";
import { servicioElementos } from "../../modules/ElementosProyecto/ServicioElementos";
import { repositorioProyecto } from "../../modules/ProyectosRoles/repositories/RepositorioProyecto";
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

export function actualizarVinculoTrazabilidad(
  request: Request,
  response: Response,
) {
  const proyectoId = request.params.id;
  if (!repositorioProyecto.obtenerProyecto(proyectoId)) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  const { tipo, origen, destino, activo, autor } = request.body ?? {};
  if (
    !servicioTrazabilidad.esTipoMatriz(tipo) ||
    typeof origen !== "string" ||
    !origen.trim() ||
    typeof destino !== "string" ||
    !destino.trim() ||
    typeof activo !== "boolean"
  ) {
    response.status(400).json({
      error:
        "Se requieren tipo (RURS o RSCP), origen, destino y activo (booleano).",
    });
    return;
  }

  const elementosVigentes = servicioElementos.listarElementos(proyectoId, false);
  const codigosVigentes = new Set(elementosVigentes.map((el) => el.getCodigo()));
  if (!codigosVigentes.has(origen) || !codigosVigentes.has(destino)) {
    response.status(404).json({
      error: "Los elementos origen y destino deben existir y estar vigentes en el proyecto.",
    });
    return;
  }

  actualizarRelacionTrazabilidad(tipo, origen, destino, activo);

  gestorCambios.notificar(
    new Cambio(
      origen,
      "Trazabilidad",
      typeof autor === "string" && autor.trim() ? autor.trim() : "Equipo EasyDocs",
      new Date(),
      `${activo ? "Activación" : "Desactivación"} de vínculo ${tipo}: ${origen} ↔ ${destino}.`,
      proyectoId,
    ),
  );

  response.json({
    matrix: servicioTrazabilidad.obtenerTrazabilidadProyecto(proyectoId, tipo),
    alerts: servicioTrazabilidad.obtenerAlertasProyecto(proyectoId) ?? [],
  });
}
