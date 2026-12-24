import Project from "../model/project.model.js";
import Task from "../model/task.model.js";

// Get all tasks for Calendar
const getCalendarTasks = async (req, res) => {
  try {
    const projects = await Project.find({
      owner: req.user.userId,
    }).select("_id");

    const projectIds = projects.map((project) => project._id);

    const tasks = await Task.find({
      project: { $in: projectIds },
      dueDate: { $ne: null },
    })
      .populate("project", "name")
      .sort({ dueDate: 1 });

    return res.status(200).json({ tasks });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export { getCalendarTasks };
