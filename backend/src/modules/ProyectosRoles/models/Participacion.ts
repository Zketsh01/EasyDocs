export class Participacion {
  constructor(
    public readonly id: string,
    public readonly proyectoId: string,
    public readonly usuarioId: string,
    public readonly idsRoles: string[],
  ) {}
}
