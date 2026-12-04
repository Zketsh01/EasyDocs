export class Rol {
  constructor(
    public readonly id: string,
    public readonly nombre: string,
  ) {}

  getId(): string {
    return this.id;
  }

  getNombre(): string {
    return this.nombre;
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
    };
  }
}
