export interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
}

export interface UserCatalog {
  id: string;
  nombre: string;
  correo: string;
}

export interface RoleCatalog {
  id: string;
  nombre: string;
}

export interface ProjectMember {
  id: string;
  proyectoId: string;
  usuario: UserCatalog;
  roles: RoleCatalog[];
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  role: string;
  timeRemaining: string;
  status: string;
  dueDate: string;
  critical: boolean;
}

export interface Indicator {
  completed: number;
  total: number;
}

export interface Dashboard {
  project: Project | null;
  indicators: {
    requirements: Indicator;
    modules: Indicator;
    testCases: Indicator;
    activeAlerts: number;
  };
  pendingTasks: Task[];
}

export type ElementTypeCode = "RU" | "RS" | "MOD" | "CP" | "TU" | "INC";

export interface ProjectElement {
  id: string;
  projectId: string;
  code: string;
  name: string;
  category: string;
  description: string;
  type: string;
  elementType: ElementTypeCode;
  vigente: boolean;
}

export interface TraceMatrix {
  projectId: string;
  type: string;
  rows: string[];
  columns: string[];
  cells: boolean[][];
}

export interface Alert {
  type: string;
  message: string;
  elementCode: string;
}

export interface AuditEntry {
  id: string;
  elementoId: string;
  tipoElemento: string;
  autor: string;
  fecha: string;
  version: number;
  vigente: boolean;
  descripcionCambio: string;
  proyectoId: string | null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `La solicitud falló (${response.status}).`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Some server errors do not include a JSON response.
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // M1 — Proyectos y Roles
  getProjects: () => request<Project[]>("/api/alumno/proyectos"),
  createProject: (input: { nombre: string; descripcion: string; autor?: string }) =>
    request<Project>("/api/alumno/proyectos", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  getUsers: () => request<UserCatalog[]>("/api/alumno/usuarios"),
  getRoles: () => request<RoleCatalog[]>("/api/alumno/roles"),
  getProjectTeam: (projectId: string) =>
    request<ProjectMember[]>(
      `/api/alumno/proyectos/${encodeURIComponent(projectId)}/roles`,
    ),
  assignRoles: (
    projectId: string,
    input: { idUsuario: string; idsRoles: string[]; autor?: string },
  ) =>
    request<ProjectMember[]>(
      `/api/alumno/proyectos/${encodeURIComponent(projectId)}/roles`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    ),

  // M2 — Monitoreo y Tareas
  getDashboard: (projectId: string) =>
    request<Dashboard>(
      `/api/alumno/dashboard?proyectoId=${encodeURIComponent(projectId)}`,
    ),
  getTasks: (projectId: string) =>
    request<Task[]>(
      `/api/alumno/tareas?proyectoId=${encodeURIComponent(projectId)}`,
    ),
  createTask: (input: {
    proyectoId: string;
    titulo: string;
    rolAsignado: string;
    fechaLimite: string;
    autor?: string;
  }) =>
    request<Task>("/api/alumno/tareas", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  completeTask: (taskId: string) =>
    request<Task>(`/api/alumno/tareas/${encodeURIComponent(taskId)}/completar`, {
      method: "PATCH",
    }),

  // M3 — Administración de Elementos (Factory Method)
  getElements: (projectId: string, includeInactive = false) =>
    request<ProjectElement[]>(
      `/api/proyectos/${encodeURIComponent(projectId)}/elementos${
        includeInactive ? "?incluirInactivos=true" : ""
      }`,
    ),
  createElement: (
    projectId: string,
    input: {
      tipo: ElementTypeCode;
      nombre: string;
      descripcion: string;
      autor?: string;
    },
  ) =>
    request<ProjectElement>(
      `/api/proyectos/${encodeURIComponent(projectId)}/elementos`,
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    ),
  editElement: (
    elementId: string,
    input: { nombre: string; descripcion: string; autor?: string },
  ) =>
    request<ProjectElement>(`/api/elementos/${encodeURIComponent(elementId)}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  deactivateElement: (elementId: string, autor?: string) =>
    request<ProjectElement>(
      `/api/elementos/${encodeURIComponent(elementId)}/desactivar`,
      {
        method: "PATCH",
        body: JSON.stringify({ autor }),
      },
    ),

  // M4 — Trazabilidad y Consistencia (Strategy)
  getTraceability: (projectId: string, type: "RURS" | "RSCP") =>
    request<TraceMatrix>(
      `/api/proyectos/${encodeURIComponent(projectId)}/trazabilidad?tipo=${type}`,
    ),
  toggleTraceLink: (
    projectId: string,
    input: {
      tipo: "RURS" | "RSCP";
      origen: string;
      destino: string;
      activo: boolean;
      autor?: string;
    },
  ) =>
    request<{ matrix: TraceMatrix; alerts: Alert[] }>(
      `/api/proyectos/${encodeURIComponent(projectId)}/trazabilidad/vinculo`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    ),
  getAlerts: (projectId: string) =>
    request<Alert[]>(`/api/proyectos/${encodeURIComponent(projectId)}/alertas`),

  // M6 — Bitácora y Versionado (Observer)
  getAuditLog: (projectId: string, elementoId?: string) =>
    request<AuditEntry[]>(
      `/api/proyectos/${encodeURIComponent(projectId)}/bitacora${
        elementoId ? `?elementoId=${encodeURIComponent(elementoId)}` : ""
      }`,
    ),
};
