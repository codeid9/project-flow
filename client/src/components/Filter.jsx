function Filter({
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  labelFilter,
  setLabelFilter,
  availableLabels,
}) {
  const selectClass =
    "w-full p-2 rounded-md border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:border-violet-500";

  return (
    <div className="absolute top-full right-0 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4 border border-slate-300 dark:border-gray-700 shadow-xl dark:shadow-black/30 mt-2 w-56 flex flex-col gap-4 z-50 rounded-lg">
      <h1 className="font-bold text-xl">Filter Task</h1>

      {/* Status Filter */}
      <div>
        <h1 className="font-semibold pb-2">Status</h1>

        <select className={selectClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In-Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Priority Filter */}
      <div>
        <h1 className="font-semibold pb-2">Priority</h1>

        <select className={selectClass} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Label Filter */}
      <div>
        <h1 className="font-semibold pb-2">Label</h1>

        <select className={selectClass} value={labelFilter} onChange={(e) => setLabelFilter(e.target.value)}>
          <option value="all">All Labels</option>

          {availableLabels.map((label) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>

        {availableLabels.length === 0 && (
          <p className="text-xs text-slate-400 dark:text-gray-500 mt-1">No labels available</p>
        )}
      </div>

      {/* Clear Filters */}
      <button
        className="btn-primary"
        onClick={() => {
          setStatusFilter("all");
          setPriorityFilter("all");
          setLabelFilter("all");
        }}>
        Clear Filter
      </button>
    </div>
  );
}

export default Filter;
