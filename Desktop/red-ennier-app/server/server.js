// server/server.js
import express from "express";
import http from "http";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { Server } from "socket.io";

import taskRoutes from "./routes/taskRoutes.js";
import technicianRoutes from "./routes/technicianRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";

dotenv.config();

// --- Configuración base ---
const app = express();
app.use(cors());
app.use(express.json());

// --- Servidor HTTP + Socket.IO ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // permite conexiones desde la app
    methods: ["GET", "POST", "PATCH", "DELETE"],
  },
});

// --- Conexión a MongoDB ---
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch((err) => console.error("❌ Error conectando a MongoDB:", err));

// --- Eventos de conexión Socket.IO ---
io.on("connection", (socket) => {
  console.log(`🟢 Cliente conectado: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`🔴 Cliente desconectado: ${socket.id}`);
  });
});

// --- Rutas principales ---
// Pasamos 'io' a las rutas de tareas para emitir eventos
app.use("/api/tasks", taskRoutes(io));
app.use("/api/technicians", technicianRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/services", serviceRoutes);

// --- Iniciar servidor ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
