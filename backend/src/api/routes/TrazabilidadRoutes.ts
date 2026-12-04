import { Router } from "express";
import {
  actualizarVinculoTrazabilidad,
  leerAlertasProyecto,
  leerTrazabilidadProyecto,
} from "../controllers/TrazabilidadController";

const router = Router();

router.get("/proyectos/:id/trazabilidad", leerTrazabilidadProyecto);
router.patch("/proyectos/:id/trazabilidad/vinculo", actualizarVinculoTrazabilidad);
router.get("/proyectos/:id/alertas", leerAlertasProyecto);

export default router;
