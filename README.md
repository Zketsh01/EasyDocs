# EasyDocs — Plataforma de Gestión Documental y Trazabilidad (Unidad 3 — 40%)

Proyecto desarrollado para la asignatura **Diseño de Software** (Universidad de Talca).  
Implementa el **40% funcional** del sistema (**8 de 20 Requisitos de Usuario**), integrando Frontend (React + TypeScript + Vite), Backend (Node.js + Express + TypeScript) y persistencia en archivo JSON (`backend/data/easydocs-db.json`).

---

## Alcance Implementado (8 RU — 5 Módulos y Patrones GoF)

| Módulo | Requisitos (RU) | Patrón de Diseño | Tipo GoF | Funcionalidad principal |
| :--- | :--- | :--- | :--- | :--- |
| **M1 — Proyectos y Roles** | `RU0008`, `RU0010` | **Facade** (`ServicioProyectosRoles`) | Estructura | Creación/selección de proyectos, asociación de integrantes y asignación de múltiples roles por usuario. |
| **M2 — Monitoreo y Tareas** | `RU0004`, `RU0011` | **Facade** (`DashboardFacade`) | Estructura | Indicadores dinámicos de avance (requisitos, módulos, pruebas, alertas) y gestión de tareas con fecha límite. |
| **M3 — Elementos del Proyecto** | `RU0001` | **Factory Method** (`CreadorElemento`) | Creación | CRUD no destructivo para `RU`, `RS`, `ModuloSoftware`, `CasoPrueba`, `TipoUsuario` e `Incremento` (Hito). |
| **M4 — Trazabilidad y Consistencia** | `RU0003`, `RU0005` | **Strategy** (`EstrategiaMatriz`) | Comportamiento | Matrices interactivas `RURS` y `RSCP` (activar/desactivar vínculos en vivo) y motor automático de alertas. |
| **M6 — Bitácora y Versionado** | `RU0007` | **Observer** (`GestorCambios` + `ServicioBitacora`) | Comportamiento | Registro automático y versionado no destructivo (`RegistryVersiones`) de todos los cambios del proyecto. |

---

## Estructura del Repositorio

```text
easydocs/
├── backend/
│   ├── data/easydocs-db.json          # Persistencia JSON del sistema
│   └── src/
│       ├── api/                       # Rutas y controladores REST
│       ├── data/DatosMock.ts          # Carga, sincronización y guardado JSON
│       ├── shared/models/             # Entidades compartidas (Proyecto, ElementoProyecto y 6 subclases)
│       └── modules/
│           ├── ProyectosRoles/        # M1 (Facade)
│           ├── MonitoreoTareas/       # M2 (Facade)
│           ├── ElementosProyecto/     # M3 (Factory Method)
│           ├── TrazabilidadConsistencia/ # M4 (Strategy)
│           └── BitacoraVersionado/    # M6 (Observer + Registry)
├── front/
│   └── src/
│       ├── api.ts                     # Cliente HTTP conectado al backend vía proxy /api
│       ├── App.tsx                    # Vistas: Dashboard, Elementos & Trazabilidad, Proyectos & Roles, Bitácora
│       └── styles.css                 # Estilos responsivos
├── start-all.bat                      # Arranque rápido (Windows)
├── start-backend.bat
└── start-front.bat
```

---

## Requisitos Previos

- **Node.js** 18 o superior (`node -v`)
- **npm** (`npm -v`)

---

## Cómo Ejecutar el Proyecto

### Opción 1 — Arranque rápido en Windows
1. Instala dependencias la primera vez:
   ```powershell
   cd backend; npm install
   cd ..\front; npm install
   ```
2. Ejecuta `start-all.bat` desde la raíz del repositorio.
3. Abre el navegador en `http://localhost:5173`.

### Opción 2 — Manual en dos terminales
- **Terminal 1 (Backend — puerto `3000`):**
  ```powershell
  cd backend
  npm install
  npm run dev
  ```
- **Terminal 2 (Frontend — puerto `5173`):**
  ```powershell
  cd front
  npm install
  npm run dev
  ```

### Compilación de verificación
```powershell
cd backend; npm run build
cd ..\front; npm run build
```

---

## Endpoints Principales de la API (`/api`)

- **M1:** `GET/POST /api/alumno/proyectos`, `GET/POST /api/alumno/proyectos/:id/roles`, `GET /api/alumno/usuarios`, `GET /api/alumno/roles`
- **M2:** `GET /api/alumno/dashboard?proyectoId=:id`, `GET/POST /api/alumno/tareas`, `PATCH /api/alumno/tareas/:id/completar`
- **M3:** `GET/POST /api/proyectos/:id/elementos`, `GET/PUT /api/elementos/:id`, `PATCH /api/elementos/:id/desactivar`
- **M4:** `GET /api/proyectos/:id/trazabilidad?tipo=RURS|RSCP`, `PATCH /api/proyectos/:id/trazabilidad/vinculo`, `GET /api/proyectos/:id/alertas`
- **M6:** `GET /api/proyectos/:id/bitacora`, `GET /api/elementos/:id/historial`
