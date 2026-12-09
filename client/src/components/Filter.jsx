import { useEffect, useRef } from "react";

function Filter({ statusFilter, setStatusFilter, priorityFilter, setPriorityFilter, setFilterOpen }) {
  const filterRef = useRef(null);
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    };
    const handleEscapeFilter = (e) => {
      if (e.key === "Escape") {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscapeFilter);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscapeFilter);
    };
  }, []);
  return (
    <div
      className="absolute top-full right-1/2 translate-x-1/2 bg-slate-200 p-4 border border-slate-300 shadow-xl mt-2 w-52 flex flex-col gap-4 "
      ref={filterRef}>
      <h1 className="font-bold text-xl">Filter Task</h1>
      <div className="">
        <h1 className="font-semibold pb-2">Status</h1>
        <select className="w-full" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Select Status</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In-Progress</option>
          <option value="done">Done</option>
        </select>
      </div>
      <div>
        <h1 className="font-semibold">Priority</h1>
        <select className="w-full" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">Select Priority</option>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </div>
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
