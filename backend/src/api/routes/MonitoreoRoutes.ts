import { Router } from "express";
import {
  crearTarea,
  marcarTareaCompletada,
  leerDashboard,
  leerTareas,
} from "../controllers/MonitoreoController";

const router = Router();

router.get("/dashboard", leerDashboard);
router.get("/tareas", leerTareas);
router.post("/tareas", crearTarea);
router.patch("/tareas/:id/completar", marcarTareaCompletada);

export default router;
