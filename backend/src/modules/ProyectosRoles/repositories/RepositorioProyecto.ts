import {
  guardarEstadoJson,
  projects,
  roles,
  usuarios,
} from "../../../data/DatosMock";
import { Proyecto } from "../../../shared/models/Proyecto";
import { Participacion } from "../models/Participacion";
import { Rol } from "../models/Rol";
import { Usuario } from "../models/Usuario";

export class RepositorioProyecto {
  listarProyectos(): Proyecto[] {
    return [...projects];
  }

  obtenerProyecto(id: string): Proyecto | undefined {
    return projects.find((proyecto) => proyecto.getId() === id);
  }

  guardarProyecto(proyecto: Proyecto): Proyecto {
    const index = projects.findIndex(
      (existente) => existente.getId() === proyecto.getId(),
    );
    if (index === -1) {
      projects.push(proyecto);
    } else {
      projects[index] = proyecto;
    }

    guardarEstadoJson();
    return proyecto;
  }

  guardarParticipacion(participacion: Participacion): Participacion {
    guardarEstadoJson();
    return participacion;
  }

  listarParticipaciones(proyectoId?: string): Participacion[] {
    if (proyectoId !== undefined) {
      const proyecto = this.obtenerProyecto(proyectoId);
      return proyecto ? proyecto.getParticipaciones() : [];
    }

    return projects.flatMap((proyecto) => proyecto.getParticipaciones());
  }

  listarUsuarios(): Usuario[] {
    return [...usuarios];
  }

  obtenerUsuario(id: string): Usuario | undefined {
    return usuarios.find((usuario) => usuario.getId() === id);
  }

  listarRoles(): Rol[] {
    return [...roles];
  }

  obtenerRol(id: string): Rol | undefined {
    return roles.find((rol) => rol.getId() === id);
  }
}

export const repositorioProyecto = new RepositorioProyecto();
