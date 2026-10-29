export class MatrizTrazabilidad {
  constructor(
    public readonly tipo: string,
    public readonly filas: string[],
    public readonly columnas: string[],
    public readonly celdas: boolean[][],
  ) {}
}
