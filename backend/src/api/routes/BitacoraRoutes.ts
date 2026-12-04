import { Router } from "express";
import {
  leerBitacoraProyecto,
  leerHistorialElemento,
} from "../controllers/BitacoraController";

const router = Router();

router.get("/proyectos/:id/bitacora", leerBitacoraProyecto);
router.get("/elementos/:id/historial", leerHistorialElemento);

export default router;
