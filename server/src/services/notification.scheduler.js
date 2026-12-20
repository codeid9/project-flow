import cron from "node-cron";
import Task from "../model/task.model.js";
import Notification from "../model/notification.model.js";
import Project from "../model/project.model.js";

const runDueDateNotificationJob = async () => {
  try {
    console.log("Checking task due dates...");

    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    const tasks = await Task.find({
      status: { $ne: "done" },
      dueDate: { $ne: null, $lt: startOfTomorrow },
    });

    for (const task of tasks) {
      const project = await Project.findById(task.project);

      if (!project) continue;

      const isOverdue = task.dueDate < startOfToday;
      const type = isOverdue ? "overdue" : "due_reminder";

      const exists = await Notification.exists({
        user: project.owner,
        task: task._id,
        type,
      });

      if (exists) continue;

      await Notification.create({
        user: project.owner,
        title: isOverdue ? "Task overdue" : "Task due today",
        message: isOverdue ? `Task "${task.title}" is overdue.` : `Task "${task.title}" is due today.`,
        type,
        task: task._id,
        project: task.project,
      });
    }

    console.log("Due date notification check completed.");
  } catch (error) {
    console.error("Notification scheduler error:", error.message);
  }
};

const startNotificationScheduler = () => {
  cron.schedule("0 8 * * *", runDueDateNotificationJob, {
    timezone: "Asia/Kolkata",
  });

  console.log("Notification scheduler started.");
};

export default startNotificationScheduler;
