// server/routes/taskRoutes.js
import express from "express";
import Task from "../models/taskModel.js";

export default (io) => {
  const router = express.Router();

  // --- Obtener todas las tareas ---
  router.get("/", async (req, res) => {
    try {
      const tasks = await Task.find().sort({ createdAt: -1 });
      res.json(tasks);
    } catch (err) {
      console.error("Error al obtener tareas:", err);
      res.status(500).json({ message: "Error al obtener tareas" });
    }
  });

  // --- Crear nueva tarea ---
router.post("/", async (req, res) => {
  try {
    const newTask = new Task(req.body);
    await newTask.save();
    io.emit("taskCreated", newTask); // Cambiar el evento a 'taskCreated' para nuevas tareas
    res.status(201).json(newTask);
  } catch (err) {
    console.error("Error al crear tarea:", err);
    res.status(500).json({ message: "Error al crear tarea" });
  }
});

  // --- Actualizar tarea existente ---
  router.patch("/:id", async (req, res) => {
    try {
      const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
      io.emit("task-updated");
      res.json(updated);
    } catch (err) {
      console.error("Error al actualizar tarea:", err);
      res.status(500).json({ message: "Error al actualizar tarea" });
    }
  });

  // --- Eliminar tarea ---
  router.delete("/:id", async (req, res) => {
    try {
      await Task.findByIdAndDelete(req.params.id);
      io.emit("task-updated");
      res.json({ message: "Tarea eliminada correctamente" });
    } catch (err) {
      console.error("Error al eliminar tarea:", err);
      res.status(500).json({ message: "Error al eliminar tarea" });
    }
  });

  return router;
};
