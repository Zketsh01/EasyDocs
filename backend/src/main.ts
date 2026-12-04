import cors from "cors";
import express from "express";
import bitacoraRoutes from "./api/routes/BitacoraRoutes";
import elementosRoutes from "./api/routes/ElementosRoutes";
import monitoreoRoutes from "./api/routes/MonitoreoRoutes";
import proyectosRoutes from "./api/routes/ProyectosRoutes";
import trazabilidadRoutes from "./api/routes/TrazabilidadRoutes";

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(cors());
app.use(express.json());
app.use("/api/alumno", monitoreoRoutes);
app.use("/api", proyectosRoutes);
app.use("/api", elementosRoutes);
app.use("/api", trazabilidadRoutes);
app.use("/api", bitacoraRoutes);

app.use((_request, response) => {
  response.status(404).json({ error: "Ruta no encontrada." });
});

app.listen(port, () => {
  console.log(`Backend EasyDocs U3 escuchando en http://localhost:${port}`);
});
