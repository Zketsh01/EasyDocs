# EasyDocs frontend

Aplicación React + Vite para la interfaz del gestor de proyectos.

## Desarrollo

1. Inicia el backend en `backend` con `npm run dev` (puerto 3000).
2. En `front`, instala dependencias con `npm install`.
3. Inicia la interfaz con `npm run dev` y abre la URL que muestra Vite (por defecto `http://localhost:5173`).

Vite reenvía `/api` al backend local. El dashboard, las tareas, los elementos, la trazabilidad y las alertas consumen las rutas existentes. La pantalla de documentos reproduce de forma estática el mockup original; actualmente el backend no publica rutas para editar o descargar documentos.
