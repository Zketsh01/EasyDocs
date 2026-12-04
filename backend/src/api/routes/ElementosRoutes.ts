import { Router } from "express";
import {
  crearElementoProyecto,
  desactivarElementoProyecto,
  editarElementoProyecto,
  leerElemento,
  leerElementosProyecto,
} from "../controllers/ElementosController";

const router = Router();

router.get("/proyectos/:id/elementos", leerElementosProyecto);
router.post("/proyectos/:id/elementos", crearElementoProyecto);
router.get("/elementos/:id", leerElemento);
router.put("/elementos/:id", editarElementoProyecto);
router.patch("/elementos/:id/desactivar", desactivarElementoProyecto);

export default router;
