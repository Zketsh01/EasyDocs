import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { api } from "./api";
import type {
  Alert,
  Dashboard,
  Project,
  ProjectElement,
  Task,
  TraceMatrix,
} from "./api";

type Tab = "dashboard" | "traceability" | "documents";

function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("1");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [elements, setElements] = useState<ProjectElement[]>([]);
  const [matrixType, setMatrixType] = useState<"RURS" | "RSCP">("RURS");
  const [matrix, setMatrix] = useState<TraceMatrix | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedElement, setSelectedElement] = useState<ProjectElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [traceLoading, setTraceLoading] = useState(false);
  const [error, setError] = useState("");
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [taskSaving, setTaskSaving] = useState(false);

  const selectedProject = projects.find((project) => project.id === projectId);

  const loadDashboard = useCallback(async (id: string) => {
    const [summary, projectTasks] = await Promise.all([
      api.getDashboard(),
      api.getTasks(id),
    ]);
    setDashboard(summary);
    setTasks(projectTasks);
  }, []);

  useEffect(() => {
    let mounted = true;
    api
      .getProjects()
      .then((list) => {
        if (!mounted) return;
        setProjects(list);
        const selectedId = list.some((project) => project.id === projectId)
          ? projectId
          : list[0]?.id;
        if (selectedId) setProjectId(selectedId);
      })
      .catch((cause: unknown) => {
        if (mounted) setError(errorMessage(cause));
      })

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!projectId) return;
    let mounted = true;
    setLoading(true);
    setError("");
    Promise.all([api.getDashboard(), api.getTasks(projectId)])
      .then(([summary, projectTasks]) => {
        if (!mounted) return;
        setDashboard(summary);
        setTasks(projectTasks);
      })
      .catch((cause: unknown) => {
        if (mounted) setError(errorMessage(cause));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [projectId]);

  useEffect(() => {
    if (tab !== "traceability" || !projectId) return;
    let mounted = true;
    setTraceLoading(true);
    setError("");
    Promise.all([
      api.getElements(projectId),
      api.getTraceability(projectId, matrixType),
      api.getAlerts(projectId),
    ])
      .then(([projectElements, traceMatrix, projectAlerts]) => {
        if (!mounted) return;
        setElements(projectElements);
        setMatrix(traceMatrix);
        setAlerts(projectAlerts);
        setSelectedElement((current) =>
          current
            ? projectElements.find((element) => element.id === current.id) ?? null
            : null,
        );
      })
      .catch((cause: unknown) => {
        if (mounted) setError(errorMessage(cause));
      })
      .finally(() => {
        if (mounted) setTraceLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [tab, projectId, matrixType]);

  const groupedElements = useMemo(
    () =>
      elements.reduce<Record<string, ProjectElement[]>>((groups, element) => {
        (groups[element.category] ??= []).push(element);
        return groups;
      }, {}),
    [elements],
  );

  function changeProject(nextId: string) {
    setProjectId(nextId);
  }

  async function completeTask(taskId: string) {
    setError("");
    try {
      await api.completeTask(taskId);
      await loadDashboard(projectId);
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setTaskSaving(true);
    setError("");
    try {
      await api.createTask({
        proyectoId: projectId,
        titulo: String(form.get("title") ?? ""),
        rolAsignado: String(form.get("role") ?? ""),
        fechaLimite: new Date(String(form.get("dueDate"))).toISOString(),
      });
      await loadDashboard(projectId);
      setTaskFormOpen(false);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setTaskSaving(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#" onClick={() => setTab("dashboard")}>
            <img src="/IMGlogoProyecto.jpg" alt="" />
            <span>EasyDocs</span>
          </a>
          <nav className="top-links" aria-label="Navegación principal">
            <button onClick={() => setTab("dashboard")}>▰ <span>Proyecto</span></button>
            <button onClick={() => setTab("documents")}>▤ <span>Documentos</span></button>
            <button onClick={() => setTab("traceability")}>⚒ <span>Herramientas</span></button>
          </nav>
          <span className="avatar">JG</span>
        </div>
      </header>

      <div className="tabbar">
        <div className="tabbar-inner" role="tablist" aria-label="Secciones del proyecto">
          <button
            role="tab"
            aria-selected={tab === "dashboard"}
            className={tab === "dashboard" ? "tab active" : "tab"}
            onClick={() => setTab("dashboard")}
          >
            1. Dashboard &amp; Indicadores
          </button>
          <button
            role="tab"
            aria-selected={tab === "traceability"}
            className={tab === "traceability" ? "tab active" : "tab"}
            onClick={() => setTab("traceability")}
          >
            2. Trazabilidad &amp; Elementos
          </button>
          <button
            role="tab"
            aria-selected={tab === "documents"}
            className={tab === "documents" ? "tab active" : "tab"}
            onClick={() => setTab("documents")}
          >
            3. Edición de Documentos
          </button>
        </div>
      </div>

      <main className="page-content">
        {projects.length > 1 && (
          <label className="project-select">
            Proyecto
            <select value={projectId} onChange={(event) => changeProject(event.target.value)}>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </label>
        )}
        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button aria-label="Cerrar aviso" onClick={() => setError("")}>×</button>
          </div>
        )}
        {(loading || traceLoading) && <div className="loading">Conectando con el backend…</div>}

        {tab === "dashboard" && (
          <DashboardView
            project={selectedProject ?? dashboard?.project ?? null}
            dashboard={dashboard}
            tasks={tasks}
            onComplete={(id) => void completeTask(id)}
            onCreate={() => setTaskFormOpen((open) => !open)}
          />
        )}
        {tab === "traceability" && (
          <TraceabilityView
            elements={elements}
            groupedElements={groupedElements}
            matrix={matrix}
            matrixType={matrixType}
            alerts={alerts}
            selectedElement={selectedElement}
            onSelectElement={setSelectedElement}
            onChangeType={setMatrixType}
          />
        )}
        {tab === "documents" && <DocumentsView />}

        {tab === "dashboard" && taskFormOpen && (
          <form className="task-form panel" onSubmit={(event) => void createTask(event)}>
            <div className="section-heading">
              <h3>Nueva tarea</h3>
              <button type="button" className="quiet-button" onClick={() => setTaskFormOpen(false)}>Cerrar</button>
            </div>
            <label>Título<input name="title" required maxLength={120} /></label>
            <label>Rol asignado<input name="role" required maxLength={80} /></label>
            <label>Fecha límite<input name="dueDate" type="datetime-local" required /></label>
            <button className="primary-button" type="submit" disabled={taskSaving}>
              {taskSaving ? "Guardando…" : "Crear tarea"}
            </button>
          </form>
        )}
      </main>

      <footer className="footer">
        <a href="#" onClick={(event) => event.preventDefault()}>Apoya este proyecto con una donación (MercadoPago/Flow)</a>
      </footer>
    </div>
  );
}

function DashboardView({
  project,
  dashboard,
  tasks,
  onComplete,
  onCreate,
}: {
  project: Project | null;
  dashboard: Dashboard | null;
  tasks: Task[];
  onComplete: (id: string) => void;
  onCreate: () => void;
}) {
  const indicators = dashboard?.indicators;
  const cards = [
    { title: "Requisitos Cumplidos", value: indicators?.requirements, tone: "blue" },
    { title: "Módulos Desarrollados", value: indicators?.modules, tone: "green" },
    { title: "Casos de Prueba", value: indicators?.testCases, tone: "yellow" },
  ];

  return (
    <section>
      <div className="page-title-row">
        <h1>Proyecto: {project?.name ?? "Cargando proyecto…"}</h1>
        <span className="project-status">{project?.status ?? ""}</span>
      </div>
      <div className="metric-grid">
        {cards.map(({ title, value, tone }) => (
          <article className={`metric-card ${tone}`} key={title}>
            <span>{title}</span>
            <strong>{value ? value.completed : "—"} <small>/ {value?.total ?? "—"}</small></strong>
            <div className="progress-track">
              <span style={{ width: `${value?.total ? Math.min(100, (value.completed / value.total) * 100) : 0}%` }} />
            </div>
          </article>
        ))}
        <article className="metric-card red">
          <span>Alertas Activas</span>
          <strong>{indicators?.activeAlerts ?? "—"}</strong>
          <small>Requieren atención</small>
        </article>
      </div>
      <section className="panel tasks-panel">
        <div className="section-heading">
          <h2>☷ Tareas Pendientes</h2>
          <button className="primary-button" onClick={onCreate}>＋ Nueva tarea</button>
        </div>
        {tasks.filter((task) => task.status !== "completada").length === 0 ? (
          <p className="empty-state">No hay tareas pendientes.</p>
        ) : (
          <ul className="task-list">
            {tasks.filter((task) => task.status !== "completada").map((task) => (
              <li className="task-item" key={task.id}>
                <div>
                  <strong>{task.title}</strong>
                  <span>Rol: {task.role}</span>
                </div>
                <div className="task-actions">
                  <span className={task.critical ? "remaining critical" : "remaining"}>
                    ◷ {task.timeRemaining}
                  </span>
                  <button className="complete-button" onClick={() => onComplete(task.id)}>Completar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

function TraceabilityView({
  elements,
  groupedElements,
  matrix,
  matrixType,
  alerts,
  selectedElement,
  onSelectElement,
  onChangeType,
}: {
  elements: ProjectElement[];
  groupedElements: Record<string, ProjectElement[]>;
  matrix: TraceMatrix | null;
  matrixType: "RURS" | "RSCP";
  alerts: Alert[];
  selectedElement: ProjectElement | null;
  onSelectElement: (element: ProjectElement) => void;
  onChangeType: (type: "RURS" | "RSCP") => void;
}) {
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["Requisitos de usuario"]);
  const categoryOrder = [
    "Requisitos de usuario",
    "Requisitos de software",
    "Módulos",
    "Casos de prueba",
  ];
  const categoryLabels: Record<string, string> = {
    "Requisitos de usuario": "Requisitos (RU)",
    "Requisitos de software": "Requisitos (RS)",
    Módulos: "Módulos",
    "Casos de prueba": "Casos de Prueba",
  };
  const categories = [...new Set([...categoryOrder, ...Object.keys(groupedElements)])];

  function toggleGroup(category: string) {
    setExpandedGroups((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }

  return (
    <section>
      <div className="trace-layout">
        <aside className="panel element-panel">
          <h2 className="sidebar-title">Elementos del Proyecto</h2>
          <ul className="element-tree">
            {categories.map((category) => {
              const items = groupedElements[category] ?? [];
              const expanded = expandedGroups.includes(category);
              return (
                <li className="element-group" key={category}>
                  <button
                    className={expanded ? "category-toggle expanded" : "category-toggle"}
                    aria-expanded={expanded}
                    onClick={() => toggleGroup(category)}
                  >
                    <i className={`fa-solid ${expanded ? "fa-chevron-down" : "fa-chevron-right"}`} />
                    {categoryLabels[category] ?? category}
                  </button>
                  {expanded && (
                    <ul className="element-children">
                      {items.map((element) => (
                        <li key={element.id}>
                          <button
                            className={selectedElement?.id === element.id ? "element-link selected" : "element-link"}
                            onClick={() => onSelectElement(element)}
                          >
                            {element.code} - {element.name}
                          </button>
                        </li>
                      ))}
                      {items.length === 0 && <li className="empty-category">Sin elementos</li>}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          {selectedElement && (
            <div className="selected-element">
              <span>{selectedElement.code}</span>
              <strong>{selectedElement.name}</strong>
              <p>{selectedElement.description}</p>
            </div>
          )}
        </aside>
        <section className="panel matrix-panel">
          <div className="section-heading matrix-heading">
            <h2>
              Matriz De Trazado: {matrixType === "RURS" ? "RU vs Requisitos de Software" : "RS vs Casos De Prueba"}
            </h2>
            <label className="filter-control">
              <i className="fa-solid fa-filter" aria-hidden="true" />
              <span className="visually-hidden">Tipo de matriz</span>
              <select value={matrixType} onChange={(event) => onChangeType(event.target.value as "RURS" | "RSCP")}>
                <option value="RURS">RURS</option>
                <option value="RSCP">RSCP</option>
              </select>
            </label>
          </div>
          {matrix && (
            <div className="table-scroll">
              <table className="trace-table">
                <thead>
                  <tr>
                    <th>{matrixType === "RURS" ? "Requisitos de Usuario" : "Requisitos de Software"}</th>
                    {matrix.columns.map((column) => <th key={column}>{column}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {matrix.rows.map((row, rowIndex) => {
                    const element = elements.find((item) => item.code === row);
                    return (
                      <tr key={row}>
                        <td className="row-label">
                          {row}{element ? ` - ${element.name}` : ""}
                        </td>
                        {matrix.columns.map((column, columnIndex) => (
                          <td className={matrix.cells[rowIndex]?.[columnIndex] ? "linked" : ""} key={column}>
                            {matrix.cells[rowIndex]?.[columnIndex] && (
                              <i className="fa-solid fa-check" aria-label="Vinculado" />
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="alerts-box">
            <h3><i className="fa-solid fa-triangle-exclamation" /> Alertas Activas <span>{alerts.length}</span></h3>
            {alerts.length === 0 ? (
              <p className="muted">No se detectaron alertas.</p>
            ) : (
              <ul>{alerts.map((alert, index) => <li key={`${alert.elementCode}-${index}`}><strong>{alert.elementCode}</strong> — {alert.message}</li>)}</ul>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

function DocumentsView() {
  return (
    <section>
      <div className="documents-layout">
        <aside className="panel document-list">
          <div className="document-list-heading">
            <h2>Archivos del Proyecto</h2>
            <button type="button" aria-label="Agregar archivo"><i className="fa-solid fa-plus" /></button>
          </div>
          <div className="document-folder">
            <h3><i className="fa-solid fa-folder-open folder-yellow" /> Requisitos y Análisis</h3>
            <div className="folder-files">
              <button className="document-link selected"><i className="fa-solid fa-file-word" /> Doc. de Requisitos</button>
              <button className="document-link"><i className="fa-solid fa-file-word" /> Historias de Usuario</button>
              <button className="document-link"><i className="fa-solid fa-file-excel icon-green" /> Matriz de Trazabilidad</button>
            </div>
          </div>
          <div className="document-folder">
            <h3><i className="fa-solid fa-folder folder-muted" /> Diseño y Arquitectura</h3>
            <div className="folder-files">
              <button className="document-link"><i className="fa-solid fa-file-pdf icon-red" /> Arquitectura del Sistema</button>
              <button className="document-link"><i className="fa-solid fa-diagram-project" /> Modelo de Base de Datos</button>
              <button className="document-link"><i className="fa-brands fa-figma icon-pink" /> Diseño de Interfaces UI</button>
            </div>
          </div>
          <div className="document-folder">
            <h3><i className="fa-solid fa-folder folder-muted" /> Planificación y QA</h3>
            <div className="folder-files">
              <button className="document-link"><i className="fa-solid fa-file-lines" /> Plan de Proyecto (Gantt)</button>
              <button className="document-link"><i className="fa-solid fa-file-shield" /> Plan de Pruebas QA</button>
            </div>
          </div>
        </aside>

        <section className="panel editor-panel">
          <div className="editor-toolbar">
            <h2>Documento de Requisitos</h2>
            <div className="editor-actions">
              <div className="mode-toggle" aria-label="Modo de edición">
                <button className="chosen" type="button">Estándar</button>
                <button type="button">Simplificado</button>
              </div>
              <button className="download-button" type="button"><i className="fa-solid fa-file-pdf" /> Descargar PDF</button>
              <button className="primary-button" type="button">Guardar</button>
            </div>
          </div>
          <div className="format-toolbar" aria-label="Herramientas de formato">
            <button type="button" title="Negrita"><i className="fa-solid fa-bold" /></button>
            <button type="button" title="Cursiva"><i className="fa-solid fa-italic" /></button>
            <button type="button" title="Subrayado"><i className="fa-solid fa-underline" /></button>
            <span />
            <button type="button" title="Lista con viñetas"><i className="fa-solid fa-list-ul" /></button>
            <button type="button" title="Lista numerada"><i className="fa-solid fa-list-ol" /></button>
            <span />
            <button type="button"><i className="fa-solid fa-image" /> Insertar Imagen</button>
            <button type="button" title="Insertar tabla"><i className="fa-solid fa-table" /></button>
          </div>
          <article className="document-content">
            <h1>Requisitos Del Usuario</h1>
            <DocumentRequirement
              title="RU0001 – Gestión de elementos del proyecto"
              description="El usuario debe poder administrar los principales elementos de un proyecto, como requisitos de usuario, requisitos de software, módulos, casos de prueba, tipos de usuario e hitos."
            />
            <DocumentRequirement
              title="RU0002 – Modos de gestión"
              description="El usuario debe poder trabajar con los elementos del proyecto en un modo estándar o en un modo simplificado."
            />
            <DocumentRequirement
              title="RU0003 – Alertas de problemas"
              description="El sistema debe mostrar alertas cuando detecte posibles problemas en la especificación de los elementos del proyecto."
            />
          </article>
        </section>

        <aside className="panel history-panel">
          <h2><i className="fa-solid fa-clock-rotate-left" /> Historial de Cambios</h2>
          <div className="history-timeline">
            <div className="history-entry current">
              <span className="timeline-dot" />
              <strong>Versión Actual</strong>
              <time>Hace 5 minutos</time>
              <p>Por: Javier G. (Analista)</p>
            </div>
            <div className="history-entry">
              <span className="timeline-dot" />
              <strong>Revisión ortográfica</strong>
              <time>Ayer, 16:30 hrs</time>
              <p>Por: Jefe de Proyecto</p>
              <button type="button">Restaurar versión</button>
            </div>
            <div className="history-entry">
              <span className="timeline-dot" />
              <strong>Creación inicial</strong>
              <time>10 Agosto, 09:15 hrs</time>
              <p>Por: Javier G.</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function DocumentRequirement({ title, description }: { title: string; description: string }) {
  return (
    <div className="document-requirement">
      <p>{title}</p>
      <ul>
        <li>Descripción: {description}</li>
        <li>Fuente: Cliente</li>
        <li>Estabilidad: Intransable</li>
        <li>Tipo: Funcional</li>
      </ul>
    </div>
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Ocurrió un error inesperado.";
}

export default App;
