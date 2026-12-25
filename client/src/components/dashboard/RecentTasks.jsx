function RecentTasks({ tasks, isDark }) {
  const panelClass = isDark ? "border-gray-700 bg-gray-800" : "border-slate-200 bg-white";

  const mutedClass = isDark ? "text-gray-400" : "text-slate-500";

  const dividerClass = isDark ? "divide-gray-700" : "divide-slate-200";

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "high":
        return isDark ? "bg-rose-950 text-rose-300" : "bg-rose-100 text-rose-600";

      case "medium":
        return isDark ? "bg-amber-950 text-amber-300" : "bg-amber-100 text-amber-600";

      default:
        return isDark ? "bg-emerald-950 text-emerald-300" : "bg-emerald-100 text-emerald-600";
    }
  };

  return (
    <section className="min-w-0">
      <h2 className="mb-4 text-lg font-bold sm:text-xl">Recent Tasks</h2>

      {tasks.length > 0 ? (
        <div className={`divide-y overflow-hidden rounded-xl border ${panelClass} ${dividerClass}`}>
          {tasks.map((task) => (
            <div key={task._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="break-words font-semibold">{task.title}</h3>

                <p className={`mt-1 text-sm capitalize ${mutedClass}`}>{task.status}</p>
              </div>

              <span
                className={`self-start rounded-full px-3 py-1 text-xs font-semibold capitalize sm:self-center ${getPriorityStyle(
                  task.priority,
                )}`}>
                {task.priority || "low"}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className={`rounded-xl border p-6 text-center ${panelClass} ${mutedClass}`}>No tasks created yet.</p>
      )}
    </section>
  );
}

export default RecentTasks;
