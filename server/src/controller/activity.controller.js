import Activity from "../model/activity.model.js";

// Get activities of a project
export const getProjectActivities = async (req, res) => {
  try {
    const { projectId } = req.params;

    const activities = await Activity.find({
      project: projectId,
    })
      .populate("task", "title")
      .sort({ createdAt: -1 });

    res.status(200).json(activities);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
