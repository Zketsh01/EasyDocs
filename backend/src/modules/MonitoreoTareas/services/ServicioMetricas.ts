import {
  projectElements,
  relacionesSoftwarePrueba,
  relacionesUsuarioSoftware,
} from "../../../data/DatosMock";
import { CasoPrueba } from "../../../shared/models/CasoPrueba";
import { ModuloSoftware } from "../../../shared/models/ModuloSoftware";
import { RequisitoSoftware } from "../../../shared/models/RequisitoSoftware";
import { RequisitoUsuario } from "../../../shared/models/RequisitoUsuario";

export class ServicioMetricas {
  obtenerAvanceRequisitos(proyectoId: string): string {
    const rus = projectElements.filter(
      (el): el is RequisitoUsuario =>
        el instanceof RequisitoUsuario &&
        el.proyectoId === proyectoId &&
        el.vigente,
    );
    const rss = projectElements.filter(
      (el): el is RequisitoSoftware =>
        el instanceof RequisitoSoftware &&
        el.proyectoId === proyectoId &&
        el.vigente,
    );

    const rsActivos = new Set(rss.map((rs) => rs.getCodigo()));
    const cpActivos = new Set(
      projectElements
        .filter(
          (el): el is CasoPrueba =>
            el instanceof CasoPrueba &&
            el.proyectoId === proyectoId &&
            el.vigente,
        )
        .map((cp) => cp.getCodigo()),
    );

    const rusCubiertos = rus.filter((ru) =>
      (relacionesUsuarioSoftware[ru.getCodigo()] ?? []).some((rs) =>
        rsActivos.has(rs),
      ),
    ).length;

    const rssCubiertos = rss.filter((rs) =>
      (relacionesSoftwarePrueba[rs.getCodigo()] ?? []).some((cp) =>
        cpActivos.has(cp),
      ),
    ).length;

    const total = rus.length + rss.length;
    const cumplidos = rusCubiertos + rssCubiertos;
    return `${cumplidos}/${total}`;
  }

  obtenerAvanceModulos(proyectoId: string): string {
    const modulos = projectElements.filter(
      (el): el is ModuloSoftware =>
        el instanceof ModuloSoftware &&
        el.proyectoId === proyectoId &&
        el.vigente,
    );

    if (modulos.length === 0) {
      return "0/0";
    }

    const rss = projectElements.filter(
      (el): el is RequisitoSoftware =>
        el instanceof RequisitoSoftware &&
        el.proyectoId === proyectoId &&
        el.vigente,
    );

    if (rss.length === 0) {
      return `0/${modulos.length}`;
    }

    const cpActivos = new Set(
      projectElements
        .filter(
          (el): el is CasoPrueba =>
            el instanceof CasoPrueba &&
            el.proyectoId === proyectoId &&
            el.vigente,
        )
        .map((cp) => cp.getCodigo()),
    );

    const rssCubiertos = rss.filter((rs) =>
      (relacionesSoftwarePrueba[rs.getCodigo()] ?? []).some((cp) =>
        cpActivos.has(cp),
      ),
    ).length;

    const desarrollados = Math.min(
      modulos.length,
      Math.round((modulos.length * rssCubiertos) / rss.length),
    );
    return `${desarrollados}/${modulos.length}`;
  }

  obtenerAvancePruebas(proyectoId: string): string {
    const cps = projectElements.filter(
      (el): el is CasoPrueba =>
        el instanceof CasoPrueba &&
        el.proyectoId === proyectoId &&
        el.vigente,
    );

    const rssActivos = projectElements
      .filter(
        (el): el is RequisitoSoftware =>
          el instanceof RequisitoSoftware &&
          el.proyectoId === proyectoId &&
          el.vigente,
      )
      .map((rs) => rs.getCodigo());

    const cpsVinculados = new Set<string>();
    for (const rsCodigo of rssActivos) {
      for (const cpCodigo of relacionesSoftwarePrueba[rsCodigo] ?? []) {
        cpsVinculados.add(cpCodigo);
      }
    }

    const completados = cps.filter((cp) =>
      cpsVinculados.has(cp.getCodigo()),
    ).length;
    return `${completados}/${cps.length}`;
  }
}
