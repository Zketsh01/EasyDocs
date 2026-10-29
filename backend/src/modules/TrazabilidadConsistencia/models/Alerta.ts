export class Alerta {
  constructor(
    public readonly tipo: string,
    public readonly mensaje: string,
    public readonly codigoElemento: string,
  ) {}
}
