import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { api } from "./api";
import type {
  Alert,
  AuditEntry,
  Dashboard,
  ElementTypeCode,
  Project,
  ProjectElement,
  ProjectMember,
  RoleCatalog,
  Task,
  TraceMatrix,
  UserCatalog,
} from "./api";

type Tab = "dashboard" | "traceability" | "projects" | "audit";

const ELEMENT_TYPE_OPTIONS: Array<{ value: ElementTypeCode; label: string }> = [
  { value: "RU", label: "Requisito de Usuario (RU)" },
  { value: "RS", label: "Requisito de Software (RS)" },
  { value: "MOD", label: "Módulo de Software (MOD)" },
  { value: "CP", label: "Caso de Prueba (CP)" },
  { value: "TU", label: "Tipo de Usuario (TU)" },
  { value: "INC", label: "Hito / Incremento (INC)" },
];

function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<UserCatalog[]>([]);
  const [roles, setRoles] = useState<RoleCatalog[]>([]);
  const [projectId, setProjectId] = useState("1");
  const [team, setTeam] = useState<ProjectMember[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [elements, setElements] = useState<ProjectElement[]>([]);
  const [matrixType, setMatrixType] = useState<"RURS" | "RSCP">("RURS");
  const [matrix, setMatrix] = useState<TraceMatrix | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [selectedElement, setSelectedElement] = useState<ProjectElement | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [traceLoading, setTraceLoading] = useState(false);
  const [savingLinkKey, setSavingLinkKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [taskSaving, setTaskSaving] = useState(false);

  const selectedProject = projects.find((project) => project.id === projectId);

  const loadDashboard = useCallback(async (id: string) => {
    const [summary, projectTasks] = await Promise.all([
      api.getDashboard(id),
      api.getTasks(id),
    ]);
    setDashboard(summary);
    setTasks(projectTasks);
  }, []);

  const loadTraceabilityData = useCallback(
    async (id: string, type: "RURS" | "RSCP") => {
      const [projectElements, traceMatrix, projectAlerts] = await Promise.all([
        api.getElements(id),
        api.getTraceability(id, type),
        api.getAlerts(id),
      ]);
      setElements(projectElements);
      setMatrix(traceMatrix);
      setAlerts(projectAlerts);
      setSelectedElement((current) =>
        current
          ? projectElements.find((element) => element.id === current.id) ?? null
          : null,
      );
    },
    [],
  );

  const loadTeam = useCallback(async (id: string) => {
    const members = await api.getProjectTeam(id);
    setTeam(members);
  }, []);

  const loadAudit = useCallback(async (id: string) => {
    const [entries, projectElements] = await Promise.all([
      api.getAuditLog(id),
      api.getElements(id),
    ]);
    setAuditEntries(entries);
    setElements(projectElements);
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.all([api.getProjects(), api.getUsers(), api.getRoles()])
      .then(([projectList, userList, roleList]) => {
        if (!mounted) return;
        setProjects(projectList);
        setUsers(userList);
        setRoles(roleList);
        const selectedId = projectList.some(
          (project) => project.id === projectId,
        )
          ? projectId
          : projectList[0]?.id;
        if (selectedId) setProjectId(selectedId);
      })
      .catch((cause: unknown) => {
        if (mounted) setError(errorMessage(cause));
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!projectId) return;
    let mounted = true;
    setLoading(true);
    setError("");
    Promise.all([
      api.getDashboard(projectId),
      api.getTasks(projectId),
      api.getProjectTeam(projectId),
    ])
      .then(([summary, projectTasks, members]) => {
        if (!mounted) return;
        setDashboard(summary);
        setTasks(projectTasks);
        setTeam(members);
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
    if (!projectId) return;
    let mounted = true;
    if (tab === "traceability") {
      setTraceLoading(true);
      setError("");
      loadTraceabilityData(projectId, matrixType)
        .catch((cause: unknown) => {
          if (mounted) setError(errorMessage(cause));
        })
        .finally(() => {
          if (mounted) setTraceLoading(false);
        });
    } else if (tab === "audit") {
      setTraceLoading(true);
      setError("");
      loadAudit(projectId)
        .catch((cause: unknown) => {
          if (mounted) setError(errorMessage(cause));
        })
        .finally(() => {
          if (mounted) setTraceLoading(false);
        });
    } else if (tab === "projects") {
      loadTeam(projectId).catch((cause: unknown) => {
        if (mounted) setError(errorMessage(cause));
      });
    }

    return () => {
      mounted = false;
    };
  }, [tab, projectId, matrixType, loadTraceabilityData, loadAudit, loadTeam]);

  const groupedElements = useMemo(
    () =>
      elements.reduce<Record<string, ProjectElement[]>>((groups, element) => {
        (groups[element.category] ??= []).push(element);
        return groups;
      }, {}),
    [elements],
  );

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? "" : current));
    }, 3500);
  }

  function changeProject(nextId: string) {
    setSelectedElement(null);
    setProjectId(nextId);
  }

  async function completeTask(taskId: string) {
    setError("");
    try {
      await api.completeTask(taskId);
      await loadDashboard(projectId);
      showNotice("Tarea completada y registrada en la bitácora.");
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
      showNotice("Tarea creada y registrada en la bitácora.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setTaskSaving(false);
    }
  }

  async function handleCreateProject(nombre: string, descripcion: string) {
    setError("");
    const created = await api.createProject({ nombre, descripcion });
    const list = await api.getProjects();
    setProjects(list);
    setProjectId(created.id);
    showNotice(`Proyecto "${created.name}" creado correctamente.`);
  }

  async function handleAssignRoles(idUsuario: string, idsRoles: string[]) {
    setError("");
    const updatedTeam = await api.assignRoles(projectId, {
      idUsuario,
      idsRoles,
    });
    setTeam(updatedTeam);
    showNotice("Roles del integrante actualizados y registrados en bitácora.");
  }

  async function handleCreateElement(input: {
    tipo: ElementTypeCode;
    nombre: string;
    descripcion: string;
  }) {
    setError("");
    const created = await api.createElement(projectId, input);
    await Promise.all([
      loadTraceabilityData(projectId, matrixType),
      loadDashboard(projectId),
    ]);
    setSelectedElement(created);
    showNotice(`Elemento ${created.code} creado vía Factory Method.`);
  }

  async function handleEditElement(
    elementId: string,
    input: { nombre: string; descripcion: string },
  ) {
    setError("");
    const updated = await api.editElement(elementId, input);
    await Promise.all([
      loadTraceabilityData(projectId, matrixType),
      loadDashboard(projectId),
    ]);
    setSelectedElement(updated);
    showNotice(`Elemento ${updated.code} actualizado (nueva versión en bitácora).`);
  }

  async function handleDeactivateElement(element: ProjectElement) {
    setError("");
    await api.deactivateElement(element.id);
    setSelectedElement(null);
    await Promise.all([
      loadTraceabilityData(projectId, matrixType),
      loadDashboard(projectId),
    ]);
    showNotice(`Elemento ${element.code} desactivado (borrado lógico).`);
  }

  async function handleToggleLink(
    origen: string,
    destino: string,
    currentlyActive: boolean,
  ) {
    const key = `${matrixType}:${origen}:${destino}`;
    setSavingLinkKey(key);
    setError("");
    try {
      const result = await api.toggleTraceLink(projectId, {
        tipo: matrixType,
        origen,
        destino,
        activo: !currentlyActive,
      });
      setMatrix(result.matrix);
      setAlerts(result.alerts);
      await loadDashboard(projectId);
      showNotice(
        `Vínculo ${origen} ↔ ${destino} ${
          !currentlyActive ? "activado" : "desactivado"
        }.`,
      );
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSavingLinkKey(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a
            className="brand"
            href="#"
            onClick={(event) => {
              event.preventDefault();
              setTab("dashboard");
            }}
          >
            <img src="/IMGlogoProyecto.jpg" alt="" />
            <span>EasyDocs</span>
          </a>
          <nav className="top-links" role="tablist" aria-label="Navegación principal">
            <button
              role="tab"
              aria-selected={tab === "dashboard"}
              className={tab === "dashboard" ? "active" : ""}
              onClick={() => setTab("dashboard")}
            >
              ▰ <span>Dashboard &amp; Tareas</span>
            </button>
            <button
              role="tab"
              aria-selected={tab === "traceability"}
              className={tab === "traceability" ? "active" : ""}
              onClick={() => setTab("traceability")}
            >
              ⚒ <span>Elementos &amp; Trazabilidad</span>
            </button>
            <button
              role="tab"
              aria-selected={tab === "projects"}
              className={tab === "projects" ? "active" : ""}
              onClick={() => setTab("projects")}
            >
              ◫ <span>Proyectos &amp; Roles</span>
            </button>
            <button
              role="tab"
              aria-selected={tab === "audit"}
              className={tab === "audit" ? "active" : ""}
              onClick={() => setTab("audit")}
            >
              ▤ <span>Bitácora &amp; Historial</span>
            </button>
          </nav>
          <span className="avatar" title="Equipo EasyDocs">
            ED
          </span>
        </div>
      </header>

      <main className="page-content">
        <div className="project-bar">
          <label className="project-select">
            <span>Proyecto activo:</span>
            <select
              value={projectId}
              onChange={(event) => changeProject(event.target.value)}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <span className="team-pill">
            Integrantes asignados: <strong>{team.length}</strong>
          </span>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button aria-label="Cerrar aviso" onClick={() => setError("")}>
              ×
            </button>
          </div>
        )}
        {notice && (
          <div className="notice-banner" role="status">
            <span>{notice}</span>
            <button aria-label="Cerrar aviso" onClick={() => setNotice("")}>
              ×
            </button>
          </div>
        )}
        {(loading || traceLoading) && (
          <div className="loading">Sincronizando con el backend…</div>
        )}

        {tab === "dashboard" && (
          <DashboardView
            project={selectedProject ?? dashboard?.project ?? null}
            dashboard={dashboard}
            tasks={tasks}
            onComplete={(id) => void completeTask(id)}
            onCreate={() => setTaskFormOpen((open) => !open)}
          />
        )}

        {tab === "dashboard" && taskFormOpen && (
          <form
            className="task-form panel"
            onSubmit={(event) => void createTask(event)}
          >
            <div className="section-heading">
              <h3>Nueva tarea</h3>
              <button
                type="button"
                className="quiet-button"
                onClick={() => setTaskFormOpen(false)}
              >
                Cerrar
              </button>
            </div>
            <label>
              Título
              <input name="title" required maxLength={120} />
            </label>
            <label>
              Rol asignado
              <select
                name="role"
                required
                defaultValue={roles[0]?.nombre ?? "Analista"}
              >
                {roles.map((rol) => (
                  <option key={rol.id} value={rol.nombre}>
                    {rol.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Fecha límite
              <input name="dueDate" type="datetime-local" required />
            </label>
            <button
              className="primary-button"
              type="submit"
              disabled={taskSaving}
            >
              {taskSaving ? "Guardando…" : "Crear tarea"}
            </button>
          </form>
        )}

        {tab === "traceability" && (
          <TraceabilityView
            elements={elements}
            groupedElements={groupedElements}
            matrix={matrix}
            matrixType={matrixType}
            alerts={alerts}
            selectedElement={selectedElement}
            savingLinkKey={savingLinkKey}
            onSelectElement={setSelectedElement}
            onChangeType={setMatrixType}
            onCreateElement={handleCreateElement}
            onEditElement={handleEditElement}
            onDeactivateElement={handleDeactivateElement}
            onToggleLink={(origen, destino, active) =>
              void handleToggleLink(origen, destino, active)
            }
          />
        )}

        {tab === "projects" && (
          <ProjectsRolesView
            projects={projects}
            activeProjectId={projectId}
            users={users}
            roles={roles}
            team={team}
            onSelectProject={changeProject}
            onCreateProject={handleCreateProject}
            onAssignRoles={handleAssignRoles}
          />
        )}

        {tab === "audit" && (
          <AuditView
            project={selectedProject ?? null}
            elements={elements}
            entries={auditEntries}
            onRefresh={() => void loadAudit(projectId)}
          />
        )}
      </main>

      <footer className="footer">
        <span>EasyDocs — Unidad 3 (40% Funcional: M1, M2, M3, M4 y M6)</span>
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
    {
      title: "Requisitos Cumplidos (Trazados)",
      value: indicators?.requirements,
      tone: "blue",
    },
    {
      title: "Módulos Desarrollados",
      value: indicators?.modules,
      tone: "green",
    },
    {
      title: "Casos de Prueba Vinculados",
      value: indicators?.testCases,
      tone: "yellow",
    },
  ];
  const pendingTasks = tasks.filter((task) => task.status !== "completada");
  const completedCount = tasks.length - pendingTasks.length;

  return (
    <section>
      <div className="page-title-row">
        <div>
          <h1>Proyecto: {project?.name ?? "Cargando proyecto…"}</h1>
          {project?.description && (
            <p className="project-subtitle">{project.description}</p>
          )}
        </div>
        <span className="project-status">{project?.status ?? ""}</span>
      </div>
      <div className="metric-grid">
        {cards.map(({ title, value, tone }) => (
          <article className={`metric-card ${tone}`} key={title}>
            <span>{title}</span>
            <strong>
              {value ? value.completed : "—"}{" "}
              <small>/ {value?.total ?? "—"}</small>
            </strong>
            <div className="progress-track">
              <span
                style={{
                  width: `${
                    value?.total
                      ? Math.min(100, (value.completed / value.total) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </article>
        ))}
        <article className="metric-card red">
          <span>Alertas Activas</span>
          <strong>{indicators?.activeAlerts ?? "—"}</strong>
          <small>
            {indicators?.activeAlerts === 0
              ? "Sin inconsistencias ni urgencias"
              : "Inconsistencias y tareas críticas"}
          </small>
        </article>
      </div>
      <section className="panel tasks-panel">
        <div className="section-heading">
          <h2>
            ☷ Tareas Pendientes{" "}
            <small className="muted">({completedCount} completadas)</small>
          </h2>
          <button className="primary-button" onClick={onCreate}>
            ＋ Nueva tarea
          </button>
        </div>
        {pendingTasks.length === 0 ? (
          <p className="empty-state">No hay tareas pendientes.</p>
        ) : (
          <ul className="task-list">
            {pendingTasks.map((task) => (
              <li className="task-item" key={task.id}>
                <div>
                  <strong>{task.title}</strong>
                  <span>Rol: {task.role}</span>
                </div>
                <div className="task-actions">
                  <span
                    className={
                      task.critical ? "remaining critical" : "remaining"
                    }
                  >
                    ◷ {task.timeRemaining}
                  </span>
                  <button
                    className="complete-button"
                    onClick={() => onComplete(task.id)}
                  >
                    Completar
                  </button>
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
  savingLinkKey,
  onSelectElement,
  onChangeType,
  onCreateElement,
  onEditElement,
  onDeactivateElement,
  onToggleLink,
}: {
  elements: ProjectElement[];
  groupedElements: Record<string, ProjectElement[]>;
  matrix: TraceMatrix | null;
  matrixType: "RURS" | "RSCP";
  alerts: Alert[];
  selectedElement: ProjectElement | null;
  savingLinkKey: string | null;
  onSelectElement: (element: ProjectElement) => void;
  onChangeType: (type: "RURS" | "RSCP") => void;
  onCreateElement: (input: {
    tipo: ElementTypeCode;
    nombre: string;
    descripcion: string;
  }) => Promise<void>;
  onEditElement: (
    elementId: string,
    input: { nombre: string; descripcion: string },
  ) => Promise<void>;
  onDeactivateElement: (element: ProjectElement) => Promise<void>;
  onToggleLink: (origen: string, destino: string, active: boolean) => void;
}) {
  const [expandedGroups, setExpandedGroups] = useState<string[]>([
    "Requisitos de usuario",
    "Requisitos de software",
    "Módulos",
    "Casos de prueba",
    "Tipos de usuario",
    "Hitos / Incrementos",
  ]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newType, setNewType] = useState<ElementTypeCode>("RU");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setEditing(false);
    if (selectedElement) {
      setEditName(selectedElement.name);
      setEditDesc(selectedElement.description);
    }
  }, [selectedElement]);

  const categoryOrder = [
    "Requisitos de usuario",
    "Requisitos de software",
    "Módulos",
    "Casos de prueba",
    "Tipos de usuario",
    "Hitos / Incrementos",
  ];
  const categoryLabels: Record<string, string> = {
    "Requisitos de usuario": "Requisitos (RU)",
    "Requisitos de software": "Requisitos (RS)",
    Módulos: "Módulos (MOD)",
    "Casos de prueba": "Casos de Prueba (CP)",
    "Tipos de usuario": "Tipos de Usuario (TU)",
    "Hitos / Incrementos": "Hitos / Incrementos (INC)",
  };
  const categories = [
    ...new Set([...categoryOrder, ...Object.keys(groupedElements)]),
  ];

  function toggleGroup(category: string) {
    setExpandedGroups((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  }

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    try {
      await onCreateElement({
        tipo: newType,
        nombre: newName,
        descripcion: newDesc,
      });
      setNewName("");
      setNewDesc("");
      setCreateOpen(false);
    } finally {
      setCreating(false);
    }
  }

  async function submitEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedElement) return;
    setUpdating(true);
    try {
      await onEditElement(selectedElement.id, {
        nombre: editName,
        descripcion: editDesc,
      });
      setEditing(false);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <section>
      <div className="trace-layout">
        <aside className="panel element-panel">
          <div className="sidebar-heading">
            <h2 className="sidebar-title">Elementos del Proyecto</h2>
            <button
              type="button"
              className="primary-button compact-button"
              onClick={() => setCreateOpen((open) => !open)}
            >
              {createOpen ? "Cerrar" : "＋ Nuevo"}
            </button>
          </div>

          {createOpen && (
            <form
              className="inline-form"
              onSubmit={(event) => void submitCreate(event)}
            >
              <label>
                Tipo de elemento
                <select
                  value={newType}
                  onChange={(event) =>
                    setNewType(event.target.value as ElementTypeCode)
                  }
                >
                  {ELEMENT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Nombre
                <input
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  required
                  maxLength={100}
                  placeholder="Ej: Gestión de notificaciones"
                />
              </label>
              <label>
                Descripción
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(event) => setNewDesc(event.target.value)}
                  required
                  maxLength={300}
                  placeholder="Describe el alcance del elemento…"
                />
              </label>
              <button
                className="primary-button"
                type="submit"
                disabled={creating}
              >
                {creating ? "Creando…" : "Crear elemento"}
              </button>
            </form>
          )}

          <ul className="element-tree">
            {categories.map((category) => {
              const items = groupedElements[category] ?? [];
              const expanded = expandedGroups.includes(category);
              return (
                <li className="element-group" key={category}>
                  <button
                    className={
                      expanded
                        ? "category-toggle expanded"
                        : "category-toggle"
                    }
                    aria-expanded={expanded}
                    onClick={() => toggleGroup(category)}
                  >
                    <i
                      className={`fa-solid ${
                        expanded ? "fa-chevron-down" : "fa-chevron-right"
                      }`}
                    />
                    <span>{categoryLabels[category] ?? category}</span>
                    <small className="count-badge">{items.length}</small>
                  </button>
                  {expanded && (
                    <ul className="element-children">
                      {items.map((element) => (
                        <li key={element.id}>
                          <button
                            className={
                              selectedElement?.id === element.id
                                ? "element-link selected"
                                : "element-link"
                            }
                            onClick={() => onSelectElement(element)}
                          >
                            {element.code} - {element.name}
                          </button>
                        </li>
                      ))}
                      {items.length === 0 && (
                        <li className="empty-category">Sin elementos</li>
                      )}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>

          {selectedElement && (
            <div className="selected-element">
              <div className="selected-element-header">
                <span>
                  {selectedElement.code} · {selectedElement.category}
                </span>
                <div className="element-actions">
                  <button
                    type="button"
                    className="quiet-button compact-button"
                    onClick={() => setEditing((v) => !v)}
                  >
                    {editing ? "Cancelar" : "Editar"}
                  </button>
                  <button
                    type="button"
                    className="danger-button compact-button"
                    onClick={() => void onDeactivateElement(selectedElement)}
                  >
                    Desactivar
                  </button>
                </div>
              </div>

              {editing ? (
                <form
                  className="inline-form"
                  onSubmit={(event) => void submitEdit(event)}
                >
                  <label>
                    Nombre
                    <input
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      required
                      maxLength={100}
                    />
                  </label>
                  <label>
                    Descripción
                    <textarea
                      rows={3}
                      value={editDesc}
                      onChange={(event) => setEditDesc(event.target.value)}
                      required
                      maxLength={300}
                    />
                  </label>
                  <button
                    className="primary-button"
                    type="submit"
                    disabled={updating}
                  >
                    {updating ? "Guardando…" : "Guardar cambios"}
                  </button>
                </form>
              ) : (
                <>
                  <strong>{selectedElement.name}</strong>
                  <p>{selectedElement.description}</p>
                </>
              )}
            </div>
          )}
        </aside>

        <section className="panel matrix-panel">
          <div className="section-heading matrix-heading">
            <div>
              <h2>
                Matriz De Trazado:{" "}
                {matrixType === "RURS"
                  ? "RU vs Requisitos de Software"
                  : "RS vs Casos De Prueba"}
              </h2>
              <p className="matrix-hint">
                Haz clic en cualquier celda para activar o desactivar el vínculo
                de trazabilidad.
              </p>
            </div>
            <label className="filter-control">
              <i className="fa-solid fa-filter" aria-hidden="true" />
              <span className="visually-hidden">Tipo de matriz</span>
              <select
                value={matrixType}
                onChange={(event) =>
                  onChangeType(event.target.value as "RURS" | "RSCP")
                }
              >
                <option value="RURS">Matriz RU ↔ RS</option>
                <option value="RSCP">Matriz RS ↔ CP</option>
              </select>
            </label>
          </div>

          {matrix && matrix.rows.length > 0 && matrix.columns.length > 0 ? (
            <div className="table-scroll">
              <table className="trace-table">
                <thead>
                  <tr>
                    <th>
                      {matrixType === "RURS"
                        ? "Requisitos de Usuario"
                        : "Requisitos de Software"}
                    </th>
                    {matrix.columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrix.rows.map((row, rowIndex) => {
                    const element = elements.find((item) => item.code === row);
                    return (
                      <tr key={row}>
                        <td className="row-label">
                          {row}
                          {element ? ` - ${element.name}` : ""}
                        </td>
                        {matrix.columns.map((column, columnIndex) => {
                          const linked = Boolean(
                            matrix.cells[rowIndex]?.[columnIndex],
                          );
                          const cellKey = `${matrixType}:${row}:${column}`;
                          const busy = savingLinkKey === cellKey;
                          return (
                            <td
                              className={
                                linked
                                  ? "linked trace-cell-interactive"
                                  : "trace-cell-interactive"
                              }
                              key={column}
                            >
                              <button
                                type="button"
                                className="cell-toggle-button"
                                disabled={busy}
                                title={
                                  linked
                                    ? `Desactivar vínculo ${row} ↔ ${column}`
                                    : `Activar vínculo ${row} ↔ ${column}`
                                }
                                aria-pressed={linked}
                                onClick={() =>
                                  onToggleLink(row, column, linked)
                                }
                              >
                                {linked ? (
                                  <i
                                    className="fa-solid fa-check"
                                    aria-label="Vinculado"
                                  />
                                ) : (
                                  <span className="cell-empty-dot">·</span>
                                )}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty-state">
              Crea al menos un elemento de fila y columna (
              {matrixType === "RURS" ? "RU y RS" : "RS y CP"}) para visualizar y
              editar esta matriz.
            </p>
          )}

          <div className="alerts-box">
            <h3>
              <i className="fa-solid fa-triangle-exclamation" /> Alertas Activas{" "}
              <span>{alerts.length}</span>
            </h3>
            {alerts.length === 0 ? (
              <p className="muted">
                No se detectaron alertas de inconsistencia en el proyecto.
              </p>
            ) : (
              <ul>
                {alerts.map((alert, index) => (
                  <li key={`${alert.elementCode}-${index}`}>
                    <strong>{alert.elementCode}</strong> — {alert.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

function ProjectsRolesView({
  projects,
  activeProjectId,
  users,
  roles,
  team,
  onSelectProject,
  onCreateProject,
  onAssignRoles,
}: {
  projects: Project[];
  activeProjectId: string;
  users: UserCatalog[];
  roles: RoleCatalog[];
  team: ProjectMember[];
  onSelectProject: (id: string) => void;
  onCreateProject: (nombre: string, descripcion: string) => Promise<void>;
  onAssignRoles: (idUsuario: string, idsRoles: string[]) => Promise<void>;
}) {
  const [projectName, setProjectName] = useState("");
  const [projectDesc, setProjectDesc] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);

  const [selectedUserId, setSelectedUserId] = useState(users[0]?.id ?? "");
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [savingRoles, setSavingRoles] = useState(false);

  useEffect(() => {
    if (!selectedUserId && users[0]) {
      setSelectedUserId(users[0].id);
    }
  }, [users, selectedUserId]);

  useEffect(() => {
    const member = team.find((m) => m.usuario.id === selectedUserId);
    setSelectedRoleIds(member ? member.roles.map((r) => r.id) : []);
  }, [selectedUserId, team]);

  function toggleRoleCheckbox(roleId: string) {
    setSelectedRoleIds((current) =>
      current.includes(roleId)
        ? current.filter((id) => id !== roleId)
        : [...current, roleId],
    );
  }

  async function submitProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingProject(true);
    try {
      await onCreateProject(projectName, projectDesc);
      setProjectName("");
      setProjectDesc("");
    } finally {
      setCreatingProject(false);
    }
  }

  async function submitRoles(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedUserId || selectedRoleIds.length === 0) return;
    setSavingRoles(true);
    try {
      await onAssignRoles(selectedUserId, selectedRoleIds);
    } finally {
      setSavingRoles(false);
    }
  }

  return (
    <section className="two-col-layout">
      <div className="panel card-panel">
        <div className="section-heading">
          <h2>Proyectos Registrados (RU0008)</h2>
          <span className="muted">{projects.length} en total</span>
        </div>

        <ul className="project-card-list">
          {projects.map((project) => {
            const active = project.id === activeProjectId;
            return (
              <li
                key={project.id}
                className={active ? "project-card active" : "project-card"}
              >
                <div>
                  <strong>{project.name}</strong>
                  <p>{project.description}</p>
                </div>
                <button
                  type="button"
                  className={active ? "primary-button" : "quiet-button"}
                  onClick={() => onSelectProject(project.id)}
                >
                  {active ? "Activo" : "Abrir"}
                </button>
              </li>
            );
          })}
        </ul>

        <form
          className="stacked-form"
          onSubmit={(event) => void submitProject(event)}
        >
          <h3>Crear nuevo proyecto</h3>
          <label>
            Nombre del proyecto
            <input
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              required
              maxLength={100}
              placeholder="Ej: EasyDocs Web 2026"
            />
          </label>
          <label>
            Descripción
            <textarea
              rows={3}
              value={projectDesc}
              onChange={(event) => setProjectDesc(event.target.value)}
              required
              maxLength={300}
              placeholder="Propósito y alcance del proyecto…"
            />
          </label>
          <button
            className="primary-button"
            type="submit"
            disabled={creatingProject}
          >
            {creatingProject ? "Creando…" : "＋ Crear Proyecto"}
          </button>
        </form>
      </div>

      <div className="panel card-panel">
        <div className="section-heading">
          <h2>Equipo y Roles del Proyecto (RU0010)</h2>
          <span className="muted">{team.length} integrantes</span>
        </div>

        {team.length === 0 ? (
          <p className="empty-state">
            Este proyecto aún no tiene integrantes asignados. Asigna el primer
            integrante abajo.
          </p>
        ) : (
          <ul className="team-list">
            {team.map((member) => (
              <li key={member.id} className="team-item">
                <div>
                  <strong>{member.usuario.nombre}</strong>
                  <span className="muted">{member.usuario.correo}</span>
                  <div className="role-pills">
                    {member.roles.map((rol) => (
                      <span key={rol.id} className="role-pill">
                        {rol.nombre}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="quiet-button compact-button"
                  onClick={() => setSelectedUserId(member.usuario.id)}
                >
                  Editar roles
                </button>
              </li>
            ))}
          </ul>
        )}

        <form
          className="stacked-form"
          onSubmit={(event) => void submitRoles(event)}
        >
          <h3>Asociar integrante y asignar roles</h3>
          <label>
            Usuario
            <select
              value={selectedUserId}
              onChange={(event) => setSelectedUserId(event.target.value)}
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.nombre} ({user.correo})
                </option>
              ))}
            </select>
          </label>
          <fieldset className="roles-fieldset">
            <legend>Roles asignados (uno o más)</legend>
            <div className="roles-checkbox-grid">
              {roles.map((rol) => (
                <label key={rol.id} className="checkbox-chip">
                  <input
                    type="checkbox"
                    checked={selectedRoleIds.includes(rol.id)}
                    onChange={() => toggleRoleCheckbox(rol.id)}
                  />
                  <span>{rol.nombre}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button
            className="primary-button"
            type="submit"
            disabled={savingRoles || selectedRoleIds.length === 0}
          >
            {savingRoles ? "Guardando…" : "Guardar roles del integrante"}
          </button>
        </form>
      </div>
    </section>
  );
}

function AuditView({
  project,
  elements,
  entries,
  onRefresh,
}: {
  project: Project | null;
  elements: ProjectElement[];
  entries: AuditEntry[];
  onRefresh: () => void;
}) {
  const [typeFilter, setTypeFilter] = useState("TODOS");
  const [elementFilter, setElementFilter] = useState("TODOS");

  const types = useMemo(
    () => ["TODOS", ...new Set(entries.map((entry) => entry.tipoElemento))],
    [entries],
  );

  const elementIds = useMemo(
    () => ["TODOS", ...new Set(entries.map((entry) => entry.elementoId))],
    [entries],
  );

  const filteredEntries = useMemo(
    () =>
      entries.filter(
        (entry) =>
          (typeFilter === "TODOS" || entry.tipoElemento === typeFilter) &&
          (elementFilter === "TODOS" || entry.elementoId === elementFilter),
      ),
    [entries, typeFilter, elementFilter],
  );

  return (
    <section className="two-col-layout audit-layout">
      <div className="panel card-panel">
        <div className="section-heading">
          <h2>Resumen Vivo de Especificación</h2>
          <span className="muted">{elements.length} vigentes</span>
        </div>
        <p className="muted">
          Proyecto: <strong>{project?.name ?? "—"}</strong> — Todos los cambios
          realizados sobre proyectos, roles, tareas, elementos y trazabilidad se
          registran automáticamente mediante el patrón Observer (M6).
        </p>

        {elements.length === 0 ? (
          <p className="empty-state">
            Aún no hay elementos vigentes en este proyecto.
          </p>
        ) : (
          <div className="spec-preview-list">
            {elements.map((el) => (
              <article key={el.id} className="spec-preview-item">
                <div className="spec-preview-head">
                  <span className="code-tag">{el.code}</span>
                  <strong>{el.name}</strong>
                  <small className="muted">{el.category}</small>
                </div>
                <p>{el.description}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      <aside className="panel card-panel audit-panel">
        <div className="section-heading">
          <h2>
            <i className="fa-solid fa-clock-rotate-left" /> Bitácora de Cambios
            (RU0007)
          </h2>
          <button
            type="button"
            className="quiet-button compact-button"
            onClick={onRefresh}
          >
            Actualizar
          </button>
        </div>

        <div className="audit-filters">
          <label>
            Tipo
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label>
            Elemento / Entidad
            <select
              value={elementFilter}
              onChange={(event) => setElementFilter(event.target.value)}
            >
              {elementIds.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </label>
        </div>

        {filteredEntries.length === 0 ? (
          <p className="empty-state">
            No hay registros de cambios para el filtro seleccionado.
          </p>
        ) : (
          <div className="history-timeline audit-timeline">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className={
                  entry.vigente ? "history-entry current" : "history-entry"
                }
              >
                <span className="timeline-dot" />
                <div className="audit-entry-header">
                  <strong>
                    [{entry.tipoElemento}] {entry.elementoId} · v{entry.version}
                  </strong>
                  <span
                    className={
                      entry.vigente
                        ? "version-badge vigente"
                        : "version-badge historica"
                    }
                  >
                    {entry.vigente ? "Vigente" : "Histórica"}
                  </span>
                </div>
                <p className="audit-description">{entry.descripcionCambio}</p>
                <time>
                  {new Date(entry.fecha).toLocaleString("es-CL")} · Por:{" "}
                  {entry.autor}
                </time>
              </div>
            ))}
          </div>
        )}
      </aside>
    </section>
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Ocurrió un error inesperado.";
}

export default App;
