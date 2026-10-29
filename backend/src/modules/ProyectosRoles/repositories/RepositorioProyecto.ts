import { projects } from "../../../data/DatosMock";
import { Proyecto } from "../../../shared/models/Proyecto";
import { Participacion } from "../models/Participacion";

export class RepositorioProyecto {
  private readonly participaciones: Participacion[] = [];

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

    return proyecto;
  }

  guardarParticipacion(participacion: Participacion): Participacion {
    this.participaciones.push(participacion);
    return participacion;
  }

  listarParticipaciones(proyectoId?: string): Participacion[] {
    return this.participaciones.filter(
      (participacion) =>
        proyectoId === undefined || participacion.proyectoId === proyectoId,
    );
  }
}

export const repositorioProyecto = new RepositorioProyecto();
