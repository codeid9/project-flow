import { FaFolder, FaTasks, FaCheckCircle, FaClock } from "react-icons/fa";

function DashboardStats({ projects, tasks, isDark }) {
  const completedTasks = tasks.filter((task) => task.status === "done");

  const pendingTasks = tasks.filter((task) => task.status !== "done");

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      icon: <FaFolder />,
      color: "text-violet-600",
      bg: isDark ? "bg-violet-950" : "bg-violet-100",
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: <FaTasks />,
      color: "text-blue-600",
      bg: isDark ? "bg-blue-950" : "bg-blue-100",
    },
    {
      title: "Completed Tasks",
      value: completedTasks.length,
      icon: <FaCheckCircle />,
      color: "text-emerald-600",
      bg: isDark ? "bg-emerald-950" : "bg-emerald-100",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks.length,
      icon: <FaClock />,
      color: "text-amber-600",
      bg: isDark ? "bg-amber-950" : "bg-amber-100",
    },
  ];

  const panelClass = isDark ? "border-gray-700 bg-gray-800" : "border-slate-200 bg-white";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className={`flex min-w-0 items-center gap-3 rounded-xl border p-4 shadow-sm sm:gap-4 sm:p-5 ${panelClass}`}>
          <div className={`${stat.bg} ${stat.color} shrink-0 rounded-lg p-3 text-xl sm:p-4`}>{stat.icon}</div>

          <div className="min-w-0">
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-slate-500"}`}>{stat.title}</p>

            <h2 className="text-2xl font-bold">{stat.value}</h2>
          </div>
        </div>
      ))}
    </div>
  );
}

export default DashboardStats;
