import { projectElements } from "../../data/DatosMock";
import { ElementoProyecto } from "../../shared/models/ElementoProyecto";
import { repositorioProyecto } from "../ProyectosRoles/repositories/RepositorioProyecto";

export class ServicioElementos {
  obtenerElemento(id: string): ElementoProyecto | undefined {
    return projectElements.find((elemento) => elemento.getId() === id);
  }

  listarElementos(proyectoId: string): ElementoProyecto[] {
    if (!repositorioProyecto.obtenerProyecto(proyectoId)) {
      return [];
    }

    return projectElements.filter(
      (elemento) => elemento.proyectoId === proyectoId,
    );
  }
}

export const servicioElementos = new ServicioElementos();
