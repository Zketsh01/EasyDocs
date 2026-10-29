export type EstadoTarea = "pendiente" | "completada";

export class Tarea {
  constructor(
    private readonly id: string,
    public readonly proyectoId: string,
    private readonly titulo: string,
    private readonly rolAsignado: string,
    public readonly fechaLimite: Date,
    private estado: EstadoTarea = "pendiente",
  ) {}

  calcularTiempoRestante(): string {
    if (!this.estaPendiente()) {
      return "Completada";
    }

    const diferencia = this.fechaLimite.getTime() - Date.now();
    if (diferencia <= 0) {
      return "Vencida";
    }

    const minutosTotales = Math.ceil(diferencia / 60_000);
    const dias = Math.floor(minutosTotales / (24 * 60));
    const horas = Math.floor((minutosTotales % (24 * 60)) / 60);
    const minutos = minutosTotales % 60;

    if (dias > 0) {
      return `${dias} días ${horas} hrs`;
    }

    return `${horas} hrs ${minutos} min`;
  }

  estaPendiente(): boolean {
    return this.estado === "pendiente";
  }

  esCritica(): boolean {
    const tiempoRestante = this.fechaLimite.getTime() - Date.now();
    return this.estaPendiente() && tiempoRestante <= 24 * 60 * 60 * 1000;
  }

  marcarComoCompletada(): void {
    this.estado = "completada";
  }

  getId(): string {
    return this.id;
  }

  getTitulo(): string {
    return this.titulo;
  }

  getRolAsignado(): string {
    return this.rolAsignado;
  }

  getEstado(): EstadoTarea {
    return this.estado;
  }
}
