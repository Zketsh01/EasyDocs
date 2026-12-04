import {
  guardarEstadoJson,
  projectElements,
  recomputarRelacionesUsuarioPrueba,
  sincronizarListasDerivadas,
} from "../../data/DatosMock";
import { ElementoProyecto } from "../../shared/models/ElementoProyecto";
import { Cambio } from "../BitacoraVersionado/models/Cambio";
import { gestorCambios } from "../BitacoraVersionado/services/ServicioBitacora";
import { repositorioProyecto } from "../ProyectosRoles/repositories/RepositorioProyecto";
import { CreadorCasoPrueba } from "./factory/CreadorCasoPrueba";
import { CreadorElemento } from "./factory/CreadorElemento";
import { CreadorIncremento } from "./factory/CreadorIncremento";
import { CreadorModulo } from "./factory/CreadorModulo";
import { CreadorRS } from "./factory/CreadorRS";
import { CreadorRU } from "./factory/CreadorRU";
import { CreadorTipoUsuario } from "./factory/CreadorTipoUsuario";

export type TipoElementoCodigo = "RU" | "RS" | "MOD" | "CP" | "TU" | "INC";

export class ServicioElementos {
  private readonly elementos: ElementoProyecto[] = projectElements;

  crearElemento(
    creador: CreadorElemento,
    id: string,
    proyectoId: string,
    nombre: string,
    descripcion: string,
    autor = "Equipo EasyDocs",
  ): ElementoProyecto {
    const elemento = creador.crearElemento(
      id,
      proyectoId,
      nombre.trim(),
      descripcion.trim(),
    );
    this.elementos.push(elemento);
    sincronizarListasDerivadas();
    recomputarRelacionesUsuarioPrueba();
    guardarEstadoJson();

    gestorCambios.notificar(
      new Cambio(
        elemento.getCodigo(),
        elemento.getTipo(),
        autor,
        new Date(),
        `Creación de ${elemento.getCodigo()} - ${elemento.getNombre()}.`,
        proyectoId,
      ),
    );

    return elemento;
  }

  obtenerElemento(id: string): ElementoProyecto | undefined {
    return this.elementos.find((elemento) => elemento.getId() === id);
  }

  listarElementos(
    proyectoId: string,
    incluirInactivos = false,
  ): ElementoProyecto[] {
    if (!repositorioProyecto.obtenerProyecto(proyectoId)) {
      return [];
    }

    return this.elementos.filter(
      (elemento) =>
        elemento.proyectoId === proyectoId &&
        (incluirInactivos || elemento.vigente),
    );
  }

  editarElemento(
    id: string,
    nombre: string,
    descripcion: string,
    autor = "Equipo EasyDocs",
  ): boolean {
    const elemento = this.obtenerElemento(id);
    if (!elemento || !elemento.vigente) {
      return false;
    }

    elemento.actualizar(nombre.trim(), descripcion.trim());
    sincronizarListasDerivadas();
    guardarEstadoJson();

    gestorCambios.notificar(
      new Cambio(
        elemento.getCodigo(),
        elemento.getTipo(),
        autor,
        new Date(),
        `Edición de ${elemento.getCodigo()} - ${elemento.getNombre()}.`,
        elemento.proyectoId,
      ),
    );

    return true;
  }

  desactivarElemento(id: string, autor = "Equipo EasyDocs"): boolean {
    const elemento = this.obtenerElemento(id);
    if (!elemento || !elemento.vigente) {
      return false;
    }

    elemento.desactivar();
    sincronizarListasDerivadas();
    recomputarRelacionesUsuarioPrueba();
    guardarEstadoJson();

    gestorCambios.notificar(
      new Cambio(
        elemento.getCodigo(),
        elemento.getTipo(),
        autor,
        new Date(),
        `Desactivación lógica de ${elemento.getCodigo()} - ${elemento.getNombre()}.`,
        elemento.proyectoId,
      ),
    );

    return true;
  }

  obtenerCreadorPorTipo(tipo: string): CreadorElemento | undefined {
    switch (tipo.toUpperCase()) {
      case "RU":
        return new CreadorRU();
      case "RS":
        return new CreadorRS();
      case "MOD":
        return new CreadorModulo();
      case "CP":
        return new CreadorCasoPrueba();
      case "TU":
        return new CreadorTipoUsuario();
      case "INC":
        return new CreadorIncremento();
      default:
        return undefined;
    }
  }
}

export const servicioElementos = new ServicioElementos();
