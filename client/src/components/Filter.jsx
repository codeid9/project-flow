function Filter({ statusFilter, setStatusFilter, priorityFilter, setPriorityFilter }) {
  return (
    <div className="absolute top-full right-0 bg-white p-4 border border-slate-300 shadow-xl mt-2 w-52 flex flex-col gap-4 z-50">
      <h1 className="font-bold text-xl">Filter Task</h1>

      {/* Status Filter */}
      <div>
        <h1 className="font-semibold pb-2">Status</h1>

        <select className="w-full" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Select Status</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In-Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Priority Filter */}
      <div>
        <h1 className="font-semibold pb-2">Priority</h1>

        <select className="w-full" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">Select Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Clear Filters */}
      <button
        className="btn-primary"
        onClick={() => {
          setStatusFilter("all");
          setPriorityFilter("all");
        }}>
        Clear Filter
      </button>
    </div>
  );
}

export default Filter;
