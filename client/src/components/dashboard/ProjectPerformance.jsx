import { Link } from "react-router-dom";
import { FaFolder, FaArrowRight, FaCheckCircle, FaExclamationTriangle, FaFlag, FaClock } from "react-icons/fa";

function ProjectPerformance({ projects, tasks, isDark }) {
  const panelClass = isDark ? "border-gray-700 bg-gray-800" : "border-slate-200 bg-white";

  const mutedClass = isDark ? "text-gray-400" : "text-slate-500";

  const getTaskProjectId = (task) => (typeof task.project === "object" ? task.project?._id : task.project);

  const getProjectStatus = (total, completed, overdue) => {
    if (total === 0) return "Not Started";
    if (completed === total) return "Completed";
    if (overdue > 0) return "Needs Attention";
    if (completed > 0) return "In Progress";
    return "Not Started";
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
      case "Needs Attention":
        return "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400";
      case "In Progress":
        return "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  const isOverdue = (task) => {
    if (!task.dueDate || task.status === "done") return false;

    const dueDate = new Date(task.dueDate);
    dueDate.setHours(23, 59, 59, 999);

    return dueDate < new Date();
  };

  return (
    <section className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold sm:text-xl">Project Performance</h2>

        <Link to="/dashboard/projects" className="flex items-center gap-2 text-sm font-semibold text-violet-500">
          View All <FaArrowRight />
        </Link>
      </div>

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {projects.map((project) => {
            const projectTasks = tasks.filter((task) => getTaskProjectId(task) === project._id);

            const completed = projectTasks.filter((task) => task.status === "done").length;

            const pending = projectTasks.length - completed;

            const highPriority = projectTasks.filter(
              (task) => task.priority?.toLowerCase() === "high" && task.status !== "done",
            ).length;

            const overdue = projectTasks.filter(isOverdue).length;

            const progress = projectTasks.length ? Math.round((completed / projectTasks.length) * 100) : 0;

            const status = getProjectStatus(projectTasks.length, completed, overdue);

            return (
              <Link
                key={project._id}
                to={`/dashboard/projects/${project._id}`}
                className={`min-w-0 rounded-xl border p-4 shadow-sm transition hover:border-violet-400 hover:shadow-md ${panelClass}`}>
                <div className="mb-3 flex min-w-0 items-center gap-3">
                  <div className="shrink-0 rounded-lg bg-violet-100 p-3 text-violet-600">
                    <FaFolder />
                  </div>

                  <h3 className="line-clamp-1 min-w-0 font-semibold capitalize">{project.name}</h3>
                </div>

                <p className={`line-clamp-2 break-words text-sm ${mutedClass}`}>
                  {project.description || "No description available"}
                </p>

                <div className="mt-3">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(status)}`}>
                    {status}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                    <span className={mutedClass}>Completion</span>
                    <span className="font-bold text-violet-500">{progress}%</span>
                  </div>

                  <div className={`h-2.5 overflow-hidden rounded-full ${isDark ? "bg-gray-700" : "bg-slate-200"}`}>
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className={`mt-3 flex justify-between text-xs ${mutedClass}`}>
                    <span>{completed} completed</span>
                    <span>{pending} remaining</span>
                  </div>

                  <p className={`mt-2 text-xs ${mutedClass}`}>Total: {projectTasks.length} tasks</p>
                </div>

                <div className={`mt-4 space-y-2 border-t pt-3 ${isDark ? "border-gray-700" : "border-slate-200"}`}>
                  <div className="flex items-center justify-between text-xs">
                    <span className={`flex items-center gap-2 ${mutedClass}`}>
                      <FaFlag className="text-orange-500" />
                      High Priority
                    </span>
                    <span className="font-semibold">{highPriority}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className={`flex items-center gap-2 ${mutedClass}`}>
                      <FaExclamationTriangle className="text-red-500" />
                      Overdue Tasks
                    </span>
                    <span className={`font-semibold ${overdue > 0 ? "text-red-500" : ""}`}>{overdue}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className={`flex items-center gap-2 ${mutedClass}`}>
                      <FaCheckCircle className="text-emerald-500" />
                      Completed
                    </span>
                    <span className="font-semibold">{completed}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className={`rounded-xl border p-6 text-center ${panelClass} ${mutedClass}`}>No projects created yet.</p>
      )}
    </section>
  );
}

export default ProjectPerformance;
