import { Router } from "express";
import {
  assignProjectRoles,
  createProject,
  readProject,
  readProjects,
  readProjectTeam,
  readRoles,
  readUsers,
} from "../controllers/ProyectosController";

const router = Router();

router.get("/alumno/proyectos", readProjects);
router.post("/alumno/proyectos", createProject);
router.get("/alumno/proyectos/:id", readProject);
router.get("/alumno/proyectos/:id/roles", readProjectTeam);
router.post("/alumno/proyectos/:id/roles", assignProjectRoles);
router.get("/alumno/usuarios", readUsers);
router.get("/alumno/roles", readRoles);

export default router;
