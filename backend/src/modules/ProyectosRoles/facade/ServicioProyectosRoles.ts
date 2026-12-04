import { randomUUID } from "node:crypto";
import { Proyecto } from "../../../shared/models/Proyecto";
import { Cambio } from "../../BitacoraVersionado/models/Cambio";
import { gestorCambios } from "../../BitacoraVersionado/services/ServicioBitacora";
import { Participacion } from "../models/Participacion";
import { Rol } from "../models/Rol";
import { Usuario } from "../models/Usuario";
import {
  RepositorioProyecto,
  repositorioProyecto,
} from "../repositories/RepositorioProyecto";

export interface ParticipacionDetallada {
  id: string;
  proyectoId: string;
  usuario: {
    id: string;
    nombre: string;
    correo: string;
  };
  roles: Array<{
    id: string;
    nombre: string;
  }>;
}

export class ServicioProyectosRoles {
  constructor(
    private readonly repositorio: RepositorioProyecto = repositorioProyecto,
  ) {}

  listarProyectos(): Proyecto[] {
    return this.repositorio.listarProyectos();
  }

  crearProyecto(
    nombre: string,
    descripcion: string,
    autor = "Administrador",
  ): Proyecto {
    const nombreLimpio = nombre.trim();
    const descripcionLimpia = descripcion.trim();

    if (!nombreLimpio || !descripcionLimpia) {
      throw new Error("El nombre y la descripción del proyecto son obligatorios.");
    }

    const proyecto = new Proyecto(
      randomUUID().slice(0, 8),
      nombreLimpio,
      descripcionLimpia,
    );
    const guardado = this.repositorio.guardarProyecto(proyecto);

    gestorCambios.notificar(
      new Cambio(
        guardado.getId(),
        "Proyecto",
        autor,
        new Date(),
        `Creación del proyecto "${guardado.getNombre()}".`,
        guardado.getId(),
      ),
    );

    return guardado;
  }

  consultarProyecto(idProyecto: string): Proyecto | undefined {
    return this.repositorio.obtenerProyecto(idProyecto);
  }

  asignarRoles(
    idProyecto: string,
    idUsuario: string,
    idsRoles: string[],
    autor = "Administrador",
  ): Participacion {
    const proyecto = this.repositorio.obtenerProyecto(idProyecto);
    if (!proyecto) {
      throw new Error("Proyecto no encontrado.");
    }

    const usuario = this.repositorio.obtenerUsuario(idUsuario);
    if (!usuario) {
      throw new Error("Usuario no encontrado.");
    }

    if (!Array.isArray(idsRoles) || idsRoles.length === 0) {
      throw new Error("Debe seleccionar al menos un rol para el integrante.");
    }

    const rolesValidos = idsRoles
      .map((idRol) => this.repositorio.obtenerRol(idRol))
      .filter((rol): rol is Rol => rol !== undefined);

    if (rolesValidos.length !== new Set(idsRoles).size) {
      throw new Error("Uno o más roles seleccionados no son válidos.");
    }

    const participacion = proyecto.asignarRoles(
      idUsuario,
      rolesValidos.map((rol) => rol.getId()),
    );
    const guardada = this.repositorio.guardarParticipacion(participacion);

    const nombresRoles = rolesValidos.map((rol) => rol.getNombre()).join(", ");
    gestorCambios.notificar(
      new Cambio(
        `ROL-${usuario.getId()}`,
        "Rol",
        autor,
        new Date(),
        `Asignación de roles [${nombresRoles}] a ${usuario.getNombre()} en ${proyecto.getNombre()}.`,
        proyecto.getId(),
      ),
    );

    return guardada;
  }

  listarUsuarios(): Usuario[] {
    return this.repositorio.listarUsuarios();
  }

  listarRoles(): Rol[] {
    return this.repositorio.listarRoles();
  }

  obtenerEquipoProyecto(idProyecto: string): ParticipacionDetallada[] | undefined {
    const proyecto = this.repositorio.obtenerProyecto(idProyecto);
    if (!proyecto) {
      return undefined;
    }

    return proyecto.getParticipaciones().map((participacion) => {
      const usuario = this.repositorio.obtenerUsuario(participacion.usuarioId);
      const rolesDetallados = participacion.idsRoles
        .map((idRol) => this.repositorio.obtenerRol(idRol))
        .filter((rol): rol is Rol => rol !== undefined)
        .map((rol) => rol.toJSON());

      return {
        id: participacion.id,
        proyectoId: participacion.proyectoId,
        usuario: usuario
          ? usuario.toJSON()
          : {
              id: participacion.usuarioId,
              nombre: "Usuario desconocido",
              correo: "",
            },
        roles: rolesDetallados,
      };
    });
  }
}

export const servicioProyectosRoles = new ServicioProyectosRoles(
  repositorioProyecto,
);
