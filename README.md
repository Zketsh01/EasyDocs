# EasyDocs

**EasyDocs** es una aplicación web orientada a la gestión centralizada de la documentación, los requisitos, la trazabilidad y el seguimiento de tareas en proyectos de desarrollo de software.

La plataforma permite administrar proyectos y roles de equipo, registrar y versionar elementos clave del ciclo de desarrollo, construir matrices de trazabilidad interactivas con detección automática de inconsistencias y mantener una bitácora no destructiva de todos los cambios realizados.

---

## Arquitectura y Stack Tecnológico

El sistema sigue una arquitectura Cliente-Servidor desacoplada:

- **Frontend:** React 19, TypeScript y Vite (puerto `5173`), conectado al backend mediante proxy `/api`.
- **Backend:** Node.js, Express y TypeScript (puerto `3000`), organizado de forma modular por dominio.
- **Persistencia:** Almacenamiento estructurado en archivo JSON (`backend/data/easydocs-db.json`) con carga automática al inicio y escritura sincronizada ante cada modificación.

---

## Alcance Funcional y Módulos

El producto computacional cubre cinco módulos principales estructurados mediante patrones de diseño orientados a objetos:

| Módulo | Requisitos cubiertos | Patrón de diseño | Descripción funcional |
| :--- | :--- | :--- | :--- |
| **M1 — Proyectos y Roles** | `RU0008`, `RU0010` | **Facade** (`ServicioProyectosRoles`) | Creación y selección de proyectos, vinculación de integrantes y asignación de múltiples roles por usuario dentro de cada proyecto. |
| **M2 — Monitoreo y Tareas** | `RU0004`, `RU0011` | **Facade** (`DashboardFacade`) | Cálculo dinámico de indicadores de avance (requisitos trazados, módulos desarrollados, casos de prueba vinculados y alertas activas) y administración de tareas con fecha límite y detección de tareas críticas. |
| **M3 — Elementos del Proyecto** | `RU0001` | **Factory Method** (`CreadorElemento`) | Creación, consulta, edición y desactivación lógica (borrado no destructivo) de Requisitos de Usuario (`RU`), Requisitos de Software (`RS`), Módulos de Software (`MOD`), Casos de Prueba (`CP`), Tipos de Usuario (`TU`) e Hitos/Incrementos (`INC`). |
| **M4 — Trazabilidad y Consistencia** | `RU0003`, `RU0005` | **Strategy** (`EstrategiaMatriz`) | Generación intercambiable de matrices de trazabilidad (`RURS` y `RSCP`), activación y desactivación interactiva de vínculos y detección automática de inconsistencias mediante alertas tempranas. |
| **M6 — Bitácora y Versionado** | `RU0007` | **Observer** (`GestorCambios` / `ServicioBitacora`) | Registro automático de eventos del sistema bajo un esquema de versionado no destructivo (`RegistryVersiones`), diferenciando versiones vigentes e históricas con filtros por tipo y entidad. |

---

## Estructura del Proyecto

```text
EasyDocs/
├── backend/
│   ├── data/
│   │   └── easydocs-db.json            # Base de datos JSON persistente
│   └── src/
│       ├── api/
│       │   ├── controllers/            # Controladores REST
│       │   └── routes/                 # Definición de rutas Express
│       ├── data/
│       │   └── DatosMock.ts            # Gestión de carga, sincronización y persistencia JSON
│       ├── shared/models/              # Modelos compartidos (Proyecto, ElementoProyecto y subclases)
│       └── modules/
│           ├── ProyectosRoles/         # M1 — Facade
│           ├── MonitoreoTareas/        # M2 — Facade
│           ├── ElementosProyecto/      # M3 — Factory Method
│           ├── TrazabilidadConsistencia/ # M4 — Strategy
│           └── BitacoraVersionado/     # M6 — Observer y Registry
├── front/
│   ├── vite.config.ts                  # Configuración de Vite y proxy hacia el backend
│   └── src/
│       ├── api.ts                      # Cliente HTTP de comunicación con la API REST
│       ├── App.tsx                     # Interfaz web (4 vistas principales)
│       └── styles.css                  # Estilos de la aplicación
├── start-all.bat                       # Script de arranque conjunto en Windows
├── start-backend.bat                   # Script de arranque del backend en Windows
└── start-front.bat                     # Script de arranque del frontend en Windows
```

---

## Requisitos Previos

Para instalar y ejecutar la aplicación se requiere contar con:

- **Node.js:** versión `18.x` o superior (recomendado `20.x` o `22.x`).
- **npm:** versión `9.x` o superior (incluido con Node.js).
- **Navegador web moderno:** Chrome, Edge, Firefox o equivalente.

---

## Instalación y Puesta en Marcha

### 1. Clonación del repositorio

```bash
git clone https://github.com/Zketsh01/EasyDocs.git
cd EasyDocs
```

### 2. Instalación de dependencias

Instalar las dependencias tanto del servidor backend como de la aplicación frontend:

```bash
cd backend
npm install

cd ../front
npm install
```

### 3. Ejecución del sistema

#### Opción A — Arranque manual (multiplataforma)

Abrir dos terminales independientes desde la raíz del proyecto:

- **Terminal 1 — Backend (`http://localhost:3000`):**
  ```bash
  cd backend
  npm run dev
  ```

- **Terminal 2 — Frontend (`http://localhost:5173`):**
  ```bash
  cd front
  npm run dev
  ```

#### Opción B — Arranque rápido en Windows

Una vez instaladas las dependencias, ejecutar el archivo `start-all.bat` ubicado en la raíz del repositorio. El script iniciará ambos servicios de forma paralela.

### 4. Acceso a la aplicación

Con ambos servicios en ejecución, abrir en el navegador la dirección:

```text
http://localhost:5173
```

---

## Compilación de Producción

Para verificar la compilación TypeScript y generar los artefactos de producción:

```bash
cd backend
npm run build

cd ../front
npm run build
```

---

## Endpoints Principales de la API

Todos los servicios se exponen bajo el prefijo `/api`:

- **Proyectos y Roles (M1):**
  - `GET /api/alumno/proyectos` — Lista los proyectos registrados.
  - `POST /api/alumno/proyectos` — Crea un nuevo proyecto.
  - `GET /api/alumno/proyectos/:id/roles` — Obtiene integrantes y roles asignados al proyecto.
  - `POST /api/alumno/proyectos/:id/roles` — Asigna o actualiza roles de un integrante.
  - `GET /api/alumno/usuarios` / `GET /api/alumno/roles` — Consulta catálogos de usuarios y roles.
- **Monitoreo y Tareas (M2):**
  - `GET /api/alumno/dashboard?proyectoId=:id` — Obtiene indicadores de avance y tareas pendientes del proyecto.
  - `GET /api/alumno/tareas?proyectoId=:id` — Lista las tareas del proyecto.
  - `POST /api/alumno/tareas` — Crea una nueva tarea.
  - `PATCH /api/alumno/tareas/:id/completar` — Marca una tarea como completada.
- **Elementos del Proyecto (M3):**
  - `GET /api/proyectos/:id/elementos` — Lista los elementos vigentes del proyecto.
  - `POST /api/proyectos/:id/elementos` — Crea un elemento (`RU`, `RS`, `MOD`, `CP`, `TU` o `INC`).
  - `PUT /api/elementos/:id` — Edita nombre y descripción de un elemento vigente.
  - `PATCH /api/elementos/:id/desactivar` — Desactiva lógicamente un elemento.
- **Trazabilidad y Alertas (M4):**
  - `GET /api/proyectos/:id/trazabilidad?tipo=RURS|RSCP` — Genera la matriz de trazabilidad seleccionada.
  - `PATCH /api/proyectos/:id/trazabilidad/vinculo` — Activa o desactiva un vínculo entre dos elementos.
  - `GET /api/proyectos/:id/alertas` — Retorna las alertas de inconsistencia activas del proyecto.
- **Bitácora e Historial (M6):**
  - `GET /api/proyectos/:id/bitacora` — Obtiene el historial completo de cambios del proyecto.
  - `GET /api/elementos/:id/historial` — Obtiene el historial versionado de un elemento específico.
