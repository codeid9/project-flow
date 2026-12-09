import mongoose from "mongoose";
import Project from "../model/project.model.js";
import Task from "../model/task.model.js";

const createTask = async (req, res) => {
  try {
    const { title, status, dueDate, projectId, priority } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: "Title is required!" });
    if (!mongoose.isValidObjectId(projectId)) return res.status(400).json({ message: "Invalid project Id!" });

    if (!["todo", "in-progress", "done"].includes(status)) {
      status = "todo";
    }

    if (!["low", "medium", "high"].includes(priority)) {
      priority = "low";
    }

    const parseDate = dueDate ? new Date(dueDate) : null;
    if (dueDate && isNaN(parseDate.getDate())) {
      return res.status(400).json({ message: "Invalid due date" });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found!" });

    if (project.owner.toString() !== req.user.userId)
      return res.status(403).json({ message: "Not Authrized for this project!" });

    const task = await Task.create({ title, project: projectId, status, priority, dueDate: parseDate });
    res.status(201).json({ message: "Task created.", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { search, status, priority } = req.query;
    // Project owner validation check
    const projectDoc = await Project.findById({ _id: projectId, owner: req.user.id });
    if (!projectDoc) return res.status(404).json({ message: "Project not found!" });

    // mongodb query prep
    const query = {
      project: projectId,
    };

    // search by task title
    if (search?.trim()) {
      query.title = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    //status filter
    if (status) {
      query.status = status;
    }

    //  priority filter
    if (priority) {
      query.priority = priority;
    }

    // fetch filtered tasks
    const tasks = await Task.find(query);
    return res.status(200).json({ tasks });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, status, priority, dueDate } = req.body;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid taskId" });

    const updateData = {};

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "title is required!" });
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

    const parseDate = dueDate ? new Date(dueDate) : null;

    if (dueDate && isNaN(parseDate.getDate())) {
      return res.status(400).json({ message: "Invalid deu date." });
    } else {
      updateData.dueDate = parseDate;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No fields provided to update!" });
    }

    const task = await Task.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!task) {
      return res.status(404).json({ message: "Task not found!" });
    }
    res.status(200).json({ message: "task updated", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid taskId" });
    const task = await Task.findByIdAndDelete(id);
    res.status(200).json({ message: "task deleted sucessfully!", task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export { createTask, getTasks, updateTask, deleteTask };
