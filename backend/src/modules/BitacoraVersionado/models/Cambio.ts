export class Cambio {
  constructor(
    private readonly elementoId: string,
    private readonly tipoElemento: string,
    private readonly autor: string,
    private readonly fecha: Date,
    private readonly descripcion: string,
    private readonly proyectoId?: string,
  ) {}

  getElementoId(): string {
    return this.elementoId;
  }

  getTipoElemento(): string {
    return this.tipoElemento;
  }

  getAutor(): string {
    return this.autor;
  }

  getFecha(): Date {
    return this.fecha;
  }

  getDescripcion(): string {
    return this.descripcion;
  }

  getProyectoId(): string | undefined {
    return this.proyectoId;
  }
}
