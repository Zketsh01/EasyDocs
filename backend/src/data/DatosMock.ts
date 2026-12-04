import fs from "node:fs";
import path from "node:path";
import { RegistroVersion } from "../modules/BitacoraVersionado/models/RegistroVersion";
import { EstadoTarea, Tarea } from "../modules/MonitoreoTareas/models/Tarea";
import { Participacion } from "../modules/ProyectosRoles/models/Participacion";
import { Rol } from "../modules/ProyectosRoles/models/Rol";
import { Usuario } from "../modules/ProyectosRoles/models/Usuario";
import { CasoPrueba } from "../shared/models/CasoPrueba";
import { ElementoProyecto } from "../shared/models/ElementoProyecto";
import { Incremento } from "../shared/models/Incremento";
import { ModuloSoftware } from "../shared/models/ModuloSoftware";
import { Proyecto } from "../shared/models/Proyecto";
import { RequisitoSoftware } from "../shared/models/RequisitoSoftware";
import { RequisitoUsuario } from "../shared/models/RequisitoUsuario";
import { TipoUsuario } from "../shared/models/TipoUsuario";

export interface ProjectDocument {
  id: string;
  projectId: string;
  name: string;
  folder: string;
  format: string;
  content: string;
}

interface SerializedParticipacion {
  id: string;
  proyectoId: string;
  usuarioId: string;
  idsRoles: string[];
}

interface SerializedProyecto {
  id: string;
  nombre: string;
  descripcion: string;
  estado: string;
  participaciones: SerializedParticipacion[];
}

interface SerializedTarea {
  id: string;
  proyectoId: string;
  titulo: string;
  rolAsignado: string;
  fechaLimite: string;
  estado: EstadoTarea;
}

interface SerializedElemento {
  id: string;
  proyectoId: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo: string;
  vigente: boolean;
}

interface SerializedRegistroVersion {
  id: string;
  elementoId: string;
  tipoElemento: string;
  autor: string;
  fecha: string;
  version: number;
  vigente: boolean;
  descripcionCambio: string;
  proyectoId?: string;
}

interface DatabaseSnapshot {
  projects: SerializedProyecto[];
  usuarios: Array<{ id: string; nombre: string; correo: string }>;
  roles: Array<{ id: string; nombre: string }>;
  tasks: SerializedTarea[];
  projectElements: SerializedElemento[];
  relacionesUsuarioSoftware: Record<string, string[]>;
  relacionesSoftwarePrueba: Record<string, string[]>;
  relacionesUsuarioPrueba: Record<string, string[]>;
  registrosVersion: SerializedRegistroVersion[];
}

const DB_FILE_PATH = path.resolve(process.cwd(), "data", "easydocs-db.json");

function createDefaultSnapshot(): DatabaseSnapshot {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;

  return {
    projects: [
      {
        id: "1",
        nombre: "Solaris Mobile",
        descripcion:
          "Plataforma móvil y web para gestión documental, trazabilidad y seguimiento de hitos.",
        estado: "En curso",
        participaciones: [
          {
            id: "part-1",
            proyectoId: "1",
            usuarioId: "usr-1",
            idsRoles: ["rol-arq", "rol-jp"],
          },
          {
            id: "part-2",
            proyectoId: "1",
            usuarioId: "usr-2",
            idsRoles: ["rol-ana"],
          },
          {
            id: "part-3",
            proyectoId: "1",
            usuarioId: "usr-3",
            idsRoles: ["rol-ana"],
          },
          {
            id: "part-4",
            proyectoId: "1",
            usuarioId: "usr-4",
            idsRoles: ["rol-dis"],
          },
          {
            id: "part-5",
            proyectoId: "1",
            usuarioId: "usr-5",
            idsRoles: ["rol-imp", "rol-tes"],
          },
        ],
      },
      {
        id: "2",
        nombre: "CampusTrack Web",
        descripcion:
          "Sistema académico para seguimiento de proyectos estudiantiles, entregas y rúbricas.",
        estado: "En curso",
        participaciones: [
          {
            id: "part-6",
            proyectoId: "2",
            usuarioId: "usr-1",
            idsRoles: ["rol-arq"],
          },
          {
            id: "part-7",
            proyectoId: "2",
            usuarioId: "usr-4",
            idsRoles: ["rol-dis"],
          },
          {
            id: "part-8",
            proyectoId: "2",
            usuarioId: "usr-5",
            idsRoles: ["rol-imp"],
          },
        ],
      },
    ],
    usuarios: [
      { id: "usr-1", nombre: "Diego Pezoa", correo: "diego.pezoa@easydocs.demo" },
      { id: "usr-2", nombre: "Javier Urra", correo: "javier.urra@easydocs.demo" },
      { id: "usr-3", nombre: "Joaquín Contreras", correo: "joaquin.contreras@easydocs.demo" },
      { id: "usr-4", nombre: "Vicente Farias", correo: "vicente.farias@easydocs.demo" },
      { id: "usr-5", nombre: "Bastián Reyes", correo: "bastian.reyes@easydocs.demo" },
    ],
    roles: [
      { id: "rol-arq", nombre: "Arquitecto" },
      { id: "rol-jp", nombre: "Jefe de Proyecto" },
      { id: "rol-ana", nombre: "Analista" },
      { id: "rol-dis", nombre: "Diseñador" },
      { id: "rol-imp", nombre: "Implementador" },
      { id: "rol-tes", nombre: "Tester" },
    ],
    tasks: [
      {
        id: "1",
        proyectoId: "1",
        titulo: "Validar arquitectura lógica del 40% y patrones GoF",
        rolAsignado: "Arquitecto",
        fechaLimite: new Date(now + 6 * hour + 30 * 60 * 1000).toISOString(),
        estado: "pendiente",
      },
      {
        id: "2",
        proyectoId: "1",
        titulo: "Refinar especificación de requisitos RU002 y RU005",
        rolAsignado: "Analista",
        fechaLimite: new Date(now + 18 * hour).toISOString(),
        estado: "pendiente",
      },
      {
        id: "3",
        proyectoId: "1",
        titulo: "Revisar wireframes de matriz interactiva y bitácora",
        rolAsignado: "Diseñador",
        fechaLimite: new Date(now + 2 * day + 4 * hour).toISOString(),
        estado: "pendiente",
      },
      {
        id: "4",
        proyectoId: "1",
        titulo: "Implementar pruebas de integración para Factory Method (M3)",
        rolAsignado: "Implementador",
        fechaLimite: new Date(now + 3 * day + 10 * hour).toISOString(),
        estado: "pendiente",
      },
      {
        id: "5",
        proyectoId: "1",
        titulo: "Ejecutar batería de casos de prueba CP001 a CP005",
        rolAsignado: "Tester",
        fechaLimite: new Date(now + 4 * day + 6 * hour).toISOString(),
        estado: "pendiente",
      },
      {
        id: "6",
        proyectoId: "1",
        titulo: "Consolidar catálogo inicial de requisitos de usuario",
        rolAsignado: "Analista",
        fechaLimite: new Date(now - 1 * day).toISOString(),
        estado: "completada",
      },
      {
        id: "7",
        proyectoId: "2",
        titulo: "Definir diagrama de componentes y persistencia JSON",
        rolAsignado: "Arquitecto",
        fechaLimite: new Date(now + 14 * hour).toISOString(),
        estado: "pendiente",
      },
      {
        id: "8",
        proyectoId: "2",
        titulo: "Diseñar panel de evaluación docente",
        rolAsignado: "Diseñador",
        fechaLimite: new Date(now + 2 * day + 8 * hour).toISOString(),
        estado: "pendiente",
      },
      {
        id: "9",
        proyectoId: "2",
        titulo: "Configurar endpoints REST de seguimiento",
        rolAsignado: "Implementador",
        fechaLimite: new Date(now + 5 * day).toISOString(),
        estado: "pendiente",
      },
    ],
    projectElements: [
      // Proyecto 1: Solaris Mobile
      {
        id: "1",
        proyectoId: "1",
        codigo: "RU001",
        nombre: "Autenticación de usuarios",
        descripcion: "El usuario debe poder autenticarse de forma segura en la plataforma.",
        tipo: "RU",
        vigente: true,
      },
      {
        id: "2",
        proyectoId: "1",
        codigo: "RU002",
        nombre: "Gestión de perfil",
        descripcion: "El usuario debe poder actualizar sus datos básicos y preferencias.",
        tipo: "RU",
        vigente: true,
      },
      {
        id: "3",
        proyectoId: "1",
        codigo: "RU003",
        nombre: "Gestión de pagos",
        descripcion: "El usuario debe poder registrar y consultar pagos del proyecto.",
        tipo: "RU",
        vigente: true,
      },
      {
        id: "4",
        proyectoId: "1",
        codigo: "RU004",
        nombre: "Notificaciones de vencimiento",
        descripcion: "El sistema debe notificar tareas próximas a vencer a los responsables.",
        tipo: "RU",
        vigente: true,
      },
      {
        id: "5",
        proyectoId: "1",
        codigo: "RU005",
        nombre: "Panel de trazabilidad",
        descripcion: "El equipo debe revisar relaciones entre requisitos y casos de prueba.",
        tipo: "RU",
        vigente: true,
      },
      {
        id: "rs-1",
        proyectoId: "1",
        codigo: "RS001",
        nombre: "Inicio de sesión y sesión activa",
        descripcion: "El sistema debe validar credenciales y mantener la sesión del usuario.",
        tipo: "RS",
        vigente: true,
      },
      {
        id: "rs-2",
        proyectoId: "1",
        codigo: "RS002",
        nombre: "Edición de datos de perfil",
        descripcion: "El sistema debe permitir modificar nombre visible y correo institucional.",
        tipo: "RS",
        vigente: true,
      },
      {
        id: "rs-3",
        proyectoId: "1",
        codigo: "RS003",
        nombre: "Procesamiento de pagos",
        descripcion: "El sistema debe procesar transacciones y emitir comprobante.",
        tipo: "RS",
        vigente: true,
      },
      {
        id: "rs-4",
        proyectoId: "1",
        codigo: "RS004",
        nombre: "Motor de alertas de plazos",
        descripcion: "El sistema debe detectar tareas críticas con menos de 24 horas restantes.",
        tipo: "RS",
        vigente: true,
      },
      {
        id: "rs-5",
        proyectoId: "1",
        codigo: "RS005",
        nombre: "Generador de matrices RURS y RSCP",
        descripcion: "El sistema debe generar matrices dinámicas aplicando el patrón Strategy.",
        tipo: "RS",
        vigente: true,
      },
      {
        id: "mod-1",
        proyectoId: "1",
        codigo: "MOD001",
        nombre: "Módulo de Seguridad",
        descripcion: "Gestiona autenticación, perfiles y control de acceso por rol.",
        tipo: "MOD",
        vigente: true,
      },
      {
        id: "mod-2",
        proyectoId: "1",
        codigo: "MOD002",
        nombre: "Módulo de Pagos",
        descripcion: "Administra transacciones, comprobantes y validaciones financieras.",
        tipo: "MOD",
        vigente: true,
      },
      {
        id: "mod-3",
        proyectoId: "1",
        codigo: "MOD003",
        nombre: "Módulo de Monitoreo y Alertas",
        descripcion: "Calcula indicadores de avance y monitorea tareas críticas.",
        tipo: "MOD",
        vigente: true,
      },
      {
        id: "mod-4",
        proyectoId: "1",
        codigo: "MOD004",
        nombre: "Módulo de Trazabilidad",
        descripcion: "Construye matrices cruzadas y detecta elementos huérfanos.",
        tipo: "MOD",
        vigente: true,
      },
      {
        id: "cp-1",
        proyectoId: "1",
        codigo: "CP001",
        nombre: "Validar autenticación exitosa",
        descripcion: "Verificar acceso con credenciales válidas y redirección al dashboard.",
        tipo: "CP",
        vigente: true,
      },
      {
        id: "cp-2",
        proyectoId: "1",
        codigo: "CP002",
        nombre: "Validar pago aprobado",
        descripcion: "Verificar registro correcto de un pago confirmado.",
        tipo: "CP",
        vigente: true,
      },
      {
        id: "cp-3",
        proyectoId: "1",
        codigo: "CP003",
        nombre: "Validar pago rechazado",
        descripcion: "Verificar manejo de error sin pérdida de datos ante pago rechazado.",
        tipo: "CP",
        vigente: true,
      },
      {
        id: "cp-4",
        proyectoId: "1",
        codigo: "CP004",
        nombre: "Detectar tarea crítica (< 24 hrs)",
        descripcion: "Verificar marcado visual rojo en tareas con vencimiento inminente.",
        tipo: "CP",
        vigente: true,
      },
      {
        id: "cp-5",
        proyectoId: "1",
        codigo: "CP005",
        nombre: "Verificar matriz RURS y RSCP",
        descripcion: "Comprobar actualización en vivo de vínculos y recálculo de alertas.",
        tipo: "CP",
        vigente: true,
      },
      {
        id: "tu-1",
        proyectoId: "1",
        codigo: "TU001",
        nombre: "Estudiante / Integrante",
        descripcion: "Miembro del equipo de desarrollo que registra elementos y tareas.",
        tipo: "TU",
        vigente: true,
      },
      {
        id: "tu-2",
        proyectoId: "1",
        codigo: "TU002",
        nombre: "Docente Evaluador",
        descripcion: "Revisa avances, matrices de trazabilidad y bitácora de auditoría.",
        tipo: "TU",
        vigente: true,
      },
      {
        id: "tu-3",
        proyectoId: "1",
        codigo: "TU003",
        nombre: "Jefe de Proyecto / Arquitecto",
        descripcion: "Configura proyectos, asigna roles y valida consistencia arquitectónica.",
        tipo: "TU",
        vigente: true,
      },
      {
        id: "inc-1",
        proyectoId: "1",
        codigo: "INC001",
        nombre: "Hito 1 — Especificación Base",
        descripcion: "Levantamiento de requisitos, arquitectura y modelo de datos.",
        tipo: "INC",
        vigente: true,
      },
      {
        id: "inc-2",
        proyectoId: "1",
        codigo: "INC002",
        nombre: "Hito 2 — Diseño Detallado y Patrones",
        descripcion: "Diagramas de clases y secuencia con Facade, Factory Method, Strategy y Observer.",
        tipo: "INC",
        vigente: true,
      },
      {
        id: "inc-3",
        proyectoId: "1",
        codigo: "INC003",
        nombre: "Hito 3 — Prototipo Funcional (40%)",
        descripcion: "Implementación completa FrontEnd + BackEnd con persistencia JSON.",
        tipo: "INC",
        vigente: true,
      },
      // Proyecto 2: CampusTrack Web
      {
        id: "p2-ru-1",
        proyectoId: "2",
        codigo: "RU006",
        nombre: "Registro de entregas académicas",
        descripcion: "Los equipos deben subir sus hitos y ver fecha límite.",
        tipo: "RU",
        vigente: true,
      },
      {
        id: "p2-rs-1",
        proyectoId: "2",
        codigo: "RS006",
        nombre: "Control de plazos de entregas",
        descripcion: "El sistema registra fecha de envío y estado de cumplimiento.",
        tipo: "RS",
        vigente: true,
      },
      {
        id: "p2-mod-1",
        proyectoId: "2",
        codigo: "MOD005",
        nombre: "Módulo de Entregas",
        descripcion: "Gestiona entregas y calificaciones por curso.",
        tipo: "MOD",
        vigente: true,
      },
      {
        id: "p2-cp-1",
        proyectoId: "2",
        codigo: "CP006",
        nombre: "Validar entrega dentro de plazo",
        descripcion: "Comprobar estado aprobado al registrar entrega antes del cierre.",
        tipo: "CP",
        vigente: true,
      },
      {
        id: "p2-tu-1",
        proyectoId: "2",
        codigo: "TU004",
        nombre: "Coordinador de Curso",
        descripcion: "Supervisa hitos y avance global de todos los grupos.",
        tipo: "TU",
        vigente: true,
      },
      {
        id: "p2-inc-1",
        proyectoId: "2",
        codigo: "INC004",
        nombre: "Entrega Piloto Semestral",
        descripcion: "Validación inicial de seguimiento con curso piloto.",
        tipo: "INC",
        vigente: true,
      },
    ],
    relacionesUsuarioSoftware: {
      RU001: ["RS001"],
      RU002: [],
      RU003: ["RS003"],
      RU004: ["RS004"],
      RU005: ["RS005"],
      RU006: ["RS006"],
    },
    relacionesSoftwarePrueba: {
      RS001: ["CP001"],
      RS002: [],
      RS003: ["CP002", "CP003"],
      RS004: ["CP004"],
      RS005: ["CP005"],
      RS006: ["CP006"],
    },
    relacionesUsuarioPrueba: {
      RU001: ["CP001"],
      RU002: [],
      RU003: ["CP002", "CP003"],
      RU004: ["CP004"],
      RU005: ["CP005"],
      RU006: ["CP006"],
    },
    registrosVersion: [
      {
        id: "reg-1",
        elementoId: "1",
        tipoElemento: "Proyecto",
        autor: "Diego Pezoa",
        fecha: new Date(now - 2 * day).toISOString(),
        version: 1,
        vigente: true,
        descripcionCambio: "Creación inicial del proyecto Solaris Mobile.",
        proyectoId: "1",
      },
      {
        id: "reg-2",
        elementoId: "ROL-usr-1",
        tipoElemento: "Rol",
        autor: "Diego Pezoa",
        fecha: new Date(now - 42 * hour).toISOString(),
        version: 1,
        vigente: true,
        descripcionCambio:
          "Asignación de roles [Arquitecto, Jefe de Proyecto] a Diego Pezoa.",
        proyectoId: "1",
      },
      {
        id: "reg-3",
        elementoId: "RU001",
        tipoElemento: "RU",
        autor: "Javier Urra",
        fecha: new Date(now - 36 * hour).toISOString(),
        version: 1,
        vigente: false,
        descripcionCambio: "Creación inicial de RU001 - Autenticación.",
        proyectoId: "1",
      },
      {
        id: "reg-4",
        elementoId: "RU001",
        tipoElemento: "RU",
        autor: "Joaquín Contreras",
        fecha: new Date(now - 20 * hour).toISOString(),
        version: 2,
        vigente: true,
        descripcionCambio:
          "Edición de RU001 - Autenticación de usuarios (precisión de alcance).",
        proyectoId: "1",
      },
      {
        id: "reg-5",
        elementoId: "MOD004",
        tipoElemento: "MOD",
        autor: "Vicente Farias",
        fecha: new Date(now - 10 * hour).toISOString(),
        version: 1,
        vigente: true,
        descripcionCambio: "Alta de MOD004 - Módulo de Trazabilidad.",
        proyectoId: "1",
      },
      {
        id: "reg-6",
        elementoId: "CP005",
        tipoElemento: "CP",
        autor: "Bastián Reyes",
        fecha: new Date(now - 4 * hour).toISOString(),
        version: 1,
        vigente: true,
        descripcionCambio: "Creación de CP005 - Verificar matriz RURS y RSCP.",
        proyectoId: "1",
      },
      {
        id: "reg-7",
        elementoId: "RU005",
        tipoElemento: "Trazabilidad",
        autor: "Diego Pezoa",
        fecha: new Date(now - 2 * hour).toISOString(),
        version: 1,
        vigente: true,
        descripcionCambio: "Activación de vínculo RURS: RU005 ↔ RS005.",
        proyectoId: "1",
      },
      {
        id: "reg-8",
        elementoId: "2",
        tipoElemento: "Proyecto",
        autor: "Diego Pezoa",
        fecha: new Date(now - 1 * day).toISOString(),
        version: 1,
        vigente: true,
        descripcionCambio: "Creación inicial del proyecto CampusTrack Web.",
        proyectoId: "2",
      },
    ],
  };
}

function hydrateElemento(item: SerializedElemento): ElementoProyecto {
  let elemento: ElementoProyecto;
  switch (item.tipo) {
    case "RU":
      elemento = new RequisitoUsuario(
        item.id,
        item.proyectoId,
        item.codigo,
        item.nombre,
        item.descripcion,
      );
      break;
    case "RS":
      elemento = new RequisitoSoftware(
        item.id,
        item.proyectoId,
        item.codigo,
        item.nombre,
        item.descripcion,
      );
      break;
    case "MOD":
      elemento = new ModuloSoftware(
        item.id,
        item.proyectoId,
        item.codigo,
        item.nombre,
        item.descripcion,
      );
      break;
    case "CP":
      elemento = new CasoPrueba(
        item.id,
        item.proyectoId,
        item.codigo,
        item.nombre,
        item.descripcion,
      );
      break;
    case "TU":
      elemento = new TipoUsuario(
        item.id,
        item.proyectoId,
        item.codigo,
        item.nombre,
        item.descripcion,
      );
      break;
    case "INC":
      elemento = new Incremento(
        item.id,
        item.proyectoId,
        item.codigo,
        item.nombre,
        item.descripcion,
      );
      break;
    default:
      elemento = new RequisitoUsuario(
        item.id,
        item.proyectoId,
        item.codigo,
        item.nombre,
        item.descripcion,
      );
      break;
  }
  elemento.vigente = item.vigente;
  return elemento;
}

function loadSnapshot(): DatabaseSnapshot {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<DatabaseSnapshot>;
      const fallback = createDefaultSnapshot();
      return {
        projects: parsed.projects ?? fallback.projects,
        usuarios: parsed.usuarios ?? fallback.usuarios,
        roles: parsed.roles ?? fallback.roles,
        tasks: parsed.tasks ?? fallback.tasks,
        projectElements: parsed.projectElements ?? fallback.projectElements,
        relacionesUsuarioSoftware:
          parsed.relacionesUsuarioSoftware ?? fallback.relacionesUsuarioSoftware,
        relacionesSoftwarePrueba:
          parsed.relacionesSoftwarePrueba ?? fallback.relacionesSoftwarePrueba,
        relacionesUsuarioPrueba:
          parsed.relacionesUsuarioPrueba ?? fallback.relacionesUsuarioPrueba,
        registrosVersion: parsed.registrosVersion ?? fallback.registrosVersion,
      };
    }
  } catch (error) {
    console.warn("No se pudo leer easydocs-db.json; se cargarán datos iniciales.", error);
  }
  return createDefaultSnapshot();
}

const initialSnapshot = loadSnapshot();

export const usuarios: Usuario[] = initialSnapshot.usuarios.map(
  (u) => new Usuario(u.id, u.nombre, u.correo),
);

export const roles: Rol[] = initialSnapshot.roles.map(
  (r) => new Rol(r.id, r.nombre),
);

export const projects: Proyecto[] = initialSnapshot.projects.map(
  (p) =>
    new Proyecto(
      p.id,
      p.nombre,
      p.descripcion,
      p.estado,
      p.participaciones.map(
        (part) =>
          new Participacion(part.id, part.proyectoId, part.usuarioId, [
            ...part.idsRoles,
          ]),
      ),
    ),
);

export const tasks: Tarea[] = initialSnapshot.tasks.map(
  (t) =>
    new Tarea(
      t.id,
      t.proyectoId,
      t.titulo,
      t.rolAsignado,
      new Date(t.fechaLimite),
      t.estado,
    ),
);

export const projectElements: ElementoProyecto[] =
  initialSnapshot.projectElements.map(hydrateElemento);

export const registrosVersion: RegistroVersion[] =
  initialSnapshot.registrosVersion.map(
    (r) =>
      new RegistroVersion(
        r.id,
        r.elementoId,
        r.tipoElemento,
        r.autor,
        new Date(r.fecha),
        r.version,
        r.vigente,
        r.descripcionCambio,
        r.proyectoId,
      ),
  );

export const requisitosUsuario: RequisitoUsuario[] = [];
export const requisitosSoftware: RequisitoSoftware[] = [];
export const casosPrueba: CasoPrueba[] = [];

export const relacionesUsuarioSoftware: Record<string, string[]> = {
  ...initialSnapshot.relacionesUsuarioSoftware,
};

export const relacionesSoftwarePrueba: Record<string, string[]> = {
  ...initialSnapshot.relacionesSoftwarePrueba,
};

export const relacionesUsuarioPrueba: Record<string, string[]> = {
  ...initialSnapshot.relacionesUsuarioPrueba,
};

export function sincronizarListasDerivadas(): void {
  requisitosUsuario.length = 0;
  requisitosSoftware.length = 0;
  casosPrueba.length = 0;

  for (const element of projectElements) {
    if (!element.vigente) continue;
    if (element instanceof RequisitoUsuario) {
      requisitosUsuario.push(element);
    } else if (element instanceof RequisitoSoftware) {
      requisitosSoftware.push(element);
    } else if (element instanceof CasoPrueba) {
      casosPrueba.push(element);
    }
  }
}

export function recomputarRelacionesUsuarioPrueba(): void {
  for (const key of Object.keys(relacionesUsuarioPrueba)) {
    delete relacionesUsuarioPrueba[key];
  }

  for (const ru of requisitosUsuario) {
    const rsCodes = relacionesUsuarioSoftware[ru.codigo] ?? [];
    const cpSet = new Set<string>();
    for (const rsCode of rsCodes) {
      for (const cpCode of relacionesSoftwarePrueba[rsCode] ?? []) {
        cpSet.add(cpCode);
      }
    }
    relacionesUsuarioPrueba[ru.codigo] = [...cpSet];
  }
}

export function actualizarRelacionTrazabilidad(
  tipo: "RURS" | "RSCP",
  origen: string,
  destino: string,
  activo: boolean,
): void {
  const mapa =
    tipo === "RURS" ? relacionesUsuarioSoftware : relacionesSoftwarePrueba;
  const actuales = new Set(mapa[origen] ?? []);
  if (activo) {
    actuales.add(destino);
  } else {
    actuales.delete(destino);
  }
  mapa[origen] = [...actuales];
  recomputarRelacionesUsuarioPrueba();
  guardarEstadoJson();
}

export function generarCodigoElemento(prefijo: string): string {
  const regex = new RegExp(`^${prefijo}(\\d+)$`, "i");
  let maxNumber = 0;
  for (const el of projectElements) {
    const match = el.codigo.match(regex);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }
  return `${prefijo}${String(maxNumber + 1).padStart(3, "0")}`;
}

export function guardarEstadoJson(): void {
  const snapshot: DatabaseSnapshot = {
    projects: projects.map((p) => ({
      id: p.getId(),
      nombre: p.getNombre(),
      descripcion: p.getDescripcion(),
      estado: p.estado,
      participaciones: p.getParticipaciones().map((part) => ({
        id: part.id,
        proyectoId: part.proyectoId,
        usuarioId: part.usuarioId,
        idsRoles: [...part.idsRoles],
      })),
    })),
    usuarios: usuarios.map((u) => u.toJSON()),
    roles: roles.map((r) => r.toJSON()),
    tasks: tasks.map((t) => ({
      id: t.getId(),
      proyectoId: t.proyectoId,
      titulo: t.getTitulo(),
      rolAsignado: t.getRolAsignado(),
      fechaLimite: t.fechaLimite.toISOString(),
      estado: t.getEstado(),
    })),
    projectElements: projectElements.map((el) => ({
      id: el.getId(),
      proyectoId: el.proyectoId,
      codigo: el.getCodigo(),
      nombre: el.getNombre(),
      descripcion: el.descripcion,
      tipo: el.getTipo(),
      vigente: el.vigente,
    })),
    relacionesUsuarioSoftware,
    relacionesSoftwarePrueba,
    relacionesUsuarioPrueba,
    registrosVersion: registrosVersion.map((r) => ({
      id: r.getId(),
      elementoId: r.getElementoId(),
      tipoElemento: r.getTipoElemento(),
      autor: r.getAutor(),
      fecha: r.getFecha().toISOString(),
      version: r.getVersion(),
      vigente: r.esVigente(),
      descripcionCambio: r.getDescripcionCambio(),
      proyectoId: r.getProyectoId(),
    })),
  };

  try {
    fs.mkdirSync(path.dirname(DB_FILE_PATH), { recursive: true });
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(snapshot, null, 2), "utf-8");
  } catch (error) {
    console.error("Error guardando easydocs-db.json:", error);
  }
}

sincronizarListasDerivadas();
if (!fs.existsSync(DB_FILE_PATH)) {
  guardarEstadoJson();
}

export const projectDocuments: ProjectDocument[] = [
  {
    id: "1",
    projectId: "1",
    name: "Documento de Requisitos",
    folder: "Requisitos y Análisis",
    format: "txt",
    content:
      "Documento de Requisitos - Solaris Mobile\n\nRU0001 - Gestión de elementos del proyecto\nEl usuario debe poder administrar los principales elementos de un proyecto.",
  },
];
