import { randomUUID } from "node:crypto";
import { Participacion } from "../../modules/ProyectosRoles/models/Participacion";

export class Proyecto {
  constructor(
    public readonly id: string,
    public readonly nombre: string,
    public readonly descripcion: string,
    public readonly estado = "En curso",
    private readonly participaciones: Participacion[] = [],
  ) {}

  getNombre(): string {
    return this.nombre;
  }

  getId(): string {
    return this.id;
  }

  getDescripcion(): string {
    return this.descripcion;
  }

  asignarRoles(idUsuario: string, idsRoles: string[]): Participacion {
    const rolesUnicos = [...new Set(idsRoles)];
    const existente = this.participaciones.find(
      (participacion) => participacion.usuarioId === idUsuario,
    );

    if (existente) {
      existente.actualizarRoles(rolesUnicos);
      return existente;
    }

    const participacion = new Participacion(
      randomUUID(),
      this.id,
      idUsuario,
      rolesUnicos,
    );
    this.participaciones.push(participacion);
    return participacion;
  }

  getParticipaciones(): Participacion[] {
    return [...this.participaciones];
  }

  toJSON() {
    return {
      id: this.id,
      name: this.nombre,
      description: this.descripcion,
      status: this.estado,
    };
  }
}
