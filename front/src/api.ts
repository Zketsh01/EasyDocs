export interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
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

export interface ProjectElement {
  id: string;
  projectId: string;
  code: string;
  name: string;
  category: string;
  description: string;
  type: string;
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
  getProjects: () => request<Project[]>("/api/alumno/proyectos"),
  getDashboard: () => request<Dashboard>("/api/alumno/dashboard"),
  getTasks: (projectId: string) =>
    request<Task[]>(`/api/alumno/tareas?proyectoId=${encodeURIComponent(projectId)}`),
  createTask: (input: {
    proyectoId: string;
    titulo: string;
    rolAsignado: string;
    fechaLimite: string;
  }) =>
    request<Task>("/api/alumno/tareas", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  completeTask: (taskId: string) =>
    request<Task>(`/api/alumno/tareas/${encodeURIComponent(taskId)}/completar`, {
      method: "PATCH",
    }),
  getElements: (projectId: string) =>
    request<ProjectElement[]>(`/api/proyectos/${encodeURIComponent(projectId)}/elementos`),
  getTraceability: (projectId: string, type: "RURS" | "RSCP") =>
    request<TraceMatrix>(
      `/api/proyectos/${encodeURIComponent(projectId)}/trazabilidad?tipo=${type}`,
    ),
  getAlerts: (projectId: string) =>
    request<Alert[]>(`/api/proyectos/${encodeURIComponent(projectId)}/alertas`),
};
