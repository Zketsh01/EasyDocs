export abstract class ElementoProyecto {
  public vigente = true;

  constructor(
    public readonly id: string,
    public readonly proyectoId: string,
    public readonly codigo: string,
    public nombre: string,
    public descripcion: string,
  ) {}

  actualizar(nombre: string, descripcion: string): void {
    this.nombre = nombre;
    this.descripcion = descripcion;
  }

  desactivar(): void {
    this.vigente = false;
  }

  getId(): string {
    return this.id;
  }

  getNombre(): string {
    return this.nombre;
  }

  getCodigo(): string {
    return this.codigo;
  }

  abstract getTipo(): string;

  abstract getCategoria(): string;

  toJSON() {
    return {
      id: this.id,
      projectId: this.proyectoId,
      code: this.codigo,
      name: this.nombre,
      category: this.getCategoria(),
      description: this.descripcion,
      type: "Funcional",
      elementType: this.getTipo(),
      vigente: this.vigente,
    };
  }
}
