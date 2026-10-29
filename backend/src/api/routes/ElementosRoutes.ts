import { Router } from "express";
import {
  leerElemento,
  leerElementosProyecto,
} from "../controllers/ElementosController";

const router = Router();

router.get("/proyectos/:id/elementos", leerElementosProyecto);
router.get("/elementos/:id", leerElemento);

export default router;
