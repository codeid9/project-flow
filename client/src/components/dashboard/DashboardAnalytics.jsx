import { FaChartPie, FaCheckCircle, FaClock, FaExclamationTriangle } from "react-icons/fa";

function MetricCard({ title, value, subtitle, icon, color, bg, isDark }) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-4 shadow-sm ${
        isDark ? "border-gray-700 bg-gray-800" : "border-slate-200 bg-white"
      }`}>
      <div className={`shrink-0 rounded-lg p-3 text-xl ${color} ${bg}`}>{icon}</div>

      <div className="min-w-0">
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-slate-500"}`}>{title}</p>
        <h3 className="text-2xl font-bold">{value}</h3>
        <p className={`mt-1 text-xs ${isDark ? "text-gray-400" : "text-slate-400"}`}>{subtitle}</p>
      </div>
    </div>
  );
}

function ChartCard({ title, items, total, isDark }) {
  return (
    <div
      className={`min-w-0 rounded-xl border p-4 shadow-sm sm:p-5 ${
        isDark ? "border-gray-700 bg-gray-800" : "border-slate-200 bg-white"
      }`}>
      <h3 className="mb-5 text-lg font-bold">{title}</h3>

      {total > 0 ? (
        <div className="space-y-5">
          {items.map((item) => {
            const percentage = Math.round((item.count / total) * 100);

            return (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`h-3 w-3 rounded-full ${item.color}`} />
                    <span className={`text-sm ${isDark ? "text-gray-300" : "text-slate-600"}`}>{item.label}</span>
                  </div>

                  <span className="text-sm font-semibold">
                    {item.count} ({percentage}%)
                  </span>
                </div>

                <div className={`h-3 overflow-hidden rounded-full ${isDark ? "bg-gray-700" : "bg-slate-100"}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className={`py-8 text-center text-sm ${isDark ? "text-gray-400" : "text-slate-500"}`}>
          No task data available yet.
        </p>
      )}

      <p className={`mt-5 text-xs ${isDark ? "text-gray-400" : "text-slate-400"}`}>Total Tasks: {total}</p>
    </div>
  );
}

function DashboardAnalytics({ tasks, isDark }) {
  const completed = tasks.filter((task) => task.status === "done").length;
  const pending = tasks.length - completed;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdue = tasks.filter((task) => {
    if (!task.dueDate || task.status === "done") return false;

    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  }).length;

  const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const statusItems = [
    {
      label: "To Do",
      count: tasks.filter((task) => task.status === "todo").length,
      color: "bg-slate-500",
    },
    {
      label: "In Progress",
      count: tasks.filter((task) => task.status === "in-progress").length,
      color: "bg-blue-500",
    },
    {
      label: "Completed",
      count: completed,
      color: "bg-emerald-500",
    },
  ];

  const priorityItems = [
    {
      label: "High",
      count: tasks.filter((task) => task.priority === "high").length,
      color: "bg-rose-500",
    },
    {
      label: "Medium",
      count: tasks.filter((task) => task.priority === "medium").length,
      color: "bg-amber-500",
    },
    {
      label: "Low",
      count: tasks.filter((task) => task.priority === "low").length,
      color: "bg-emerald-500",
    },
  ];

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex items-center gap-2">
        <FaChartPie className="text-violet-600" />
        <h2 className="text-lg font-bold sm:text-xl">Task Analytics</h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Completion Rate"
          value={`${completionRate}%`}
          subtitle={`${completed} of ${tasks.length} tasks completed`}
          icon={<FaCheckCircle />}
          color="text-emerald-600"
          bg={isDark ? "bg-emerald-950" : "bg-emerald-100"}
          isDark={isDark}
        />

        <MetricCard
          title="Completed"
          value={completed}
          subtitle="Successfully finished"
          icon={<FaCheckCircle />}
          color="text-blue-600"
          bg={isDark ? "bg-blue-950" : "bg-blue-100"}
          isDark={isDark}
        />

        <MetricCard
          title="Pending"
          value={pending}
          subtitle="Tasks not completed"
          icon={<FaClock />}
          color="text-amber-600"
          bg={isDark ? "bg-amber-950" : "bg-amber-100"}
          isDark={isDark}
        />

        <MetricCard
          title="Overdue"
          value={overdue}
          subtitle="Past due date"
          icon={<FaExclamationTriangle />}
          color="text-rose-600"
          bg={isDark ? "bg-rose-950" : "bg-rose-100"}
          isDark={isDark}
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Tasks by Status" items={statusItems} total={tasks.length} isDark={isDark} />

        <ChartCard title="Tasks by Priority" items={priorityItems} total={tasks.length} isDark={isDark} />
      </div>
    </section>
  );
}

export default DashboardAnalytics;
