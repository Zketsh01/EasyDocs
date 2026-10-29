import { Router } from "express";
import {
  readProject,
  readProjects,
} from "../controllers/ProyectosController";

const router = Router();

router.get("/alumno/proyectos", readProjects);
router.get("/alumno/proyectos/:id", readProject);

export default router;
