function Filter({
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  labelFilter,
  setLabelFilter,
  availableLabels,
}) {
  return (
    <div className="absolute top-full right-0 bg-white p-4 border border-slate-300 shadow-xl mt-2 w-56 flex flex-col gap-4 z-50">
      <h1 className="font-bold text-xl">Filter Task</h1>

      {/* Status Filter */}
      <div>
        <h1 className="font-semibold pb-2">Status</h1>

        <select className="w-full" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In-Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Priority Filter */}
      <div>
        <h1 className="font-semibold pb-2">Priority</h1>

        <select className="w-full" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Label Filter */}
      <div>
        <h1 className="font-semibold pb-2">Label</h1>

        <select className="w-full" value={labelFilter} onChange={(e) => setLabelFilter(e.target.value)}>
          <option value="all">All Labels</option>

          {availableLabels.map((label) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>

        {availableLabels.length === 0 && <p className="text-xs text-slate-400 mt-1">No labels available</p>}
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
