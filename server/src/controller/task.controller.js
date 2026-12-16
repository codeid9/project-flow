import mongoose from "mongoose";
import Project from "../model/project.model.js";
import Task from "../model/task.model.js";
import Activity from "../model/activity.model.js";

const ALLOWED_LABEL_COLORS = ["violet", "blue", "green", "red", "yellow", "orange", "pink", "slate"];

// Validate labels
const validateLabels = (labels) => {
  if (!Array.isArray(labels)) return null;

  if (labels.length > 10) return null;

  const validLabels = [];

  for (const label of labels) {
    const name = label?.name?.trim();
    const color = label?.color || "violet";

    if (!name || name.length > 30) return null;
    if (!ALLOWED_LABEL_COLORS.includes(color)) return null;

    if (validLabels.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      return null;
    }

    validLabels.push({ name, color });
  }

  return validLabels;
};

// Save activity without interrupting task operations
const logActivity = async (activityData) => {
  try {
    await Activity.create(activityData);
  } catch (error) {
    console.error("Activity logging failed:", error.message);
  }
};

// Create Task
const createTask = async (req, res) => {
  try {
    let { title, status, dueDate, projectId, priority, labels } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ message: "Title is required!" });
    }

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({ message: "Invalid project Id!" });
    }

    if (!["todo", "in-progress", "done"].includes(status)) {
      status = "todo";
    }

    if (!["low", "medium", "high"].includes(priority)) {
      priority = "low";
    }

    const validLabels = validateLabels(labels ?? []);

    if (!validLabels) {
      return res.status(400).json({ message: "Invalid labels." });
    }

    const parseDate = dueDate ? new Date(dueDate) : null;

    if (dueDate && isNaN(parseDate.getTime())) {
      return res.status(400).json({ message: "Invalid due date" });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found!" });
    }

    if (project.owner.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not authorized!" });
    }

    const task = await Task.create({
      title: title.trim(),
      project: projectId,
      status,
      priority,
      dueDate: parseDate,
      labels: validLabels,
    });

    await logActivity({
      task: task._id,
      project: projectId,
      action: "created",
      description: `Created task "${task.title}"`,
    });

    res.status(201).json({ message: "Task created.", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Tasks
const getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { search, status, priority } = req.query;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({ message: "Invalid project Id!" });
    }

    const projectDoc = await Project.findOne({
      _id: projectId,
      owner: req.user.userId,
    });

    if (!projectDoc) {
      return res.status(404).json({ message: "Project not found!" });
    }

    const query = { project: projectId };

    if (search?.trim()) {
      query.title = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;

    const tasks = await Task.find(query);

    return res.status(200).json({ tasks });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Update Task
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, status, priority, dueDate, labels } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid taskId" });
    }

    const existingTask = await Task.findById(id);

    if (!existingTask) {
      return res.status(404).json({ message: "Task not found!" });
    }

    const project = await Project.findOne({
      _id: existingTask.project,
      owner: req.user.userId,
    });

    if (!project) {
      return res.status(403).json({ message: "Not authorized!" });
    }

    const updateData = {};

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Title is required!" });
      }
      updateData.title = title.trim();
    }

    if (status !== undefined) {
      if (!["todo", "in-progress", "done"].includes(status)) {
        return res.status(400).json({ message: "Invalid task status." });
      }
      updateData.status = status;
    }

    if (priority !== undefined) {
      if (!["low", "medium", "high"].includes(priority)) {
        return res.status(400).json({ message: "Invalid task priority." });
      }
      updateData.priority = priority;
    }

    if (dueDate !== undefined) {
      const parseDate = dueDate ? new Date(dueDate) : null;

      if (dueDate && isNaN(parseDate.getTime())) {
        return res.status(400).json({ message: "Invalid due date." });
      }

      updateData.dueDate = parseDate;
    }

    if (labels !== undefined) {
      const validLabels = validateLabels(labels);

      if (!validLabels) {
        return res.status(400).json({ message: "Invalid labels." });
      }

      updateData.labels = validLabels;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No fields provided to update!",
      });
    }

    const task = await Task.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    const statusChanged = status !== undefined && existingTask.status !== status;

    const changes = {};

    Object.keys(updateData).forEach((key) => {
      if (JSON.stringify(existingTask[key]) !== JSON.stringify(updateData[key])) {
        changes[key] = {
          from: existingTask[key],
          to: updateData[key],
        };
      }
    });

    if (Object.keys(changes).length > 0) {
      await logActivity({
        task: task._id,
        project: task.project,
        action: statusChanged ? "status_changed" : "updated",
        description: statusChanged
          ? `Changed status of "${task.title}" from ${existingTask.status} to ${task.status}`
          : `Updated task "${task.title}"`,
        changes,
      });
    }

    res.status(200).json({ message: "Task updated", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid taskId" });
    }

    const existingTask = await Task.findById(id);

    if (!existingTask) {
      return res.status(404).json({ message: "Task not found!" });
    }

    const project = await Project.findOne({
      _id: existingTask.project,
      owner: req.user.userId,
    });

    if (!project) {
      return res.status(403).json({ message: "Not authorized!" });
    }

    await logActivity({
      task: existingTask._id,
      project: existingTask.project,
      action: "deleted",
      description: `Deleted task "${existingTask.title}"`,
    });

    const task = await Task.findByIdAndDelete(id);

    res.status(200).json({
      message: "Task deleted successfully!",
      task,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { createTask, getTasks, updateTask, deleteTask };
