export class Usuario {
  constructor(
    public readonly id: string,
    public readonly nombre: string,
    public readonly correo: string,
  ) {}

  getId(): string {
    return this.id;
  }

  getNombre(): string {
    return this.nombre;
  }

  getCorreo(): string {
    return this.correo;
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      correo: this.correo,
    };
  }
}
