export class ServicioMetricas {
  obtenerAvanceRequisitos(_proyectoId: string): string {
    return "24/30";
  }

  obtenerAvanceModulos(_proyectoId: string): string {
    return "3/5";
  }

  obtenerAvancePruebas(_proyectoId: string): string {
    return "18/25";
  }
}
