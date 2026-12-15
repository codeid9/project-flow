import Comment from "../model/comment.model.js";
import Task from "../model/task.model.js";
import Project from "../model/project.model.js";

// Add comment
export const addComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty",
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const project = await Project.findOne({
      _id: task.project,
      owner: req.user.userId,
    });

    if (!project) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    const comment = await Comment.create({
      task: task._id,
      project: project._id,
      user: req.user.userId,
      text: text.trim(),
    });

    const populatedComment = await Comment.findById(comment._id).populate("user", "name");

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get task comments
export const getTaskComments = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const project = await Project.findOne({
      _id: task.project,
      owner: req.user.userId,
    });

    if (!project) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    const comments = await Comment.find({
      task: taskId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
