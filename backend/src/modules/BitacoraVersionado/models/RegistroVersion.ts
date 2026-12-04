export class RegistroVersion {
  constructor(
    private readonly id: string,
    private readonly elementoId: string,
    private readonly tipoElemento: string,
    private readonly autor: string,
    private readonly fecha: Date,
    private readonly version: number,
    private vigente: boolean,
    private readonly descripcionCambio: string,
    private readonly proyectoId?: string,
  ) {}

  getId(): string {
    return this.id;
  }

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

  getVersion(): number {
    return this.version;
  }

  esVigente(): boolean {
    return this.vigente;
  }

  marcarNoVigente(): void {
    this.vigente = false;
  }

  getDescripcionCambio(): string {
    return this.descripcionCambio;
  }

  getProyectoId(): string | undefined {
    return this.proyectoId;
  }

  toJSON() {
    return {
      id: this.id,
      elementoId: this.elementoId,
      tipoElemento: this.tipoElemento,
      autor: this.autor,
      fecha: this.fecha.toISOString(),
      version: this.version,
      vigente: this.vigente,
      descripcionCambio: this.descripcionCambio,
      proyectoId: this.proyectoId ?? null,
    };
  }
}
