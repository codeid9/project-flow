import { useEffect, useState, useRef } from "react";
import { API_URL } from "../../constants";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import TaskModal from "../../components/TaskModal";
import TaskCard from "../../components/TaskCard";
import SearchBox from "../../components/SearchBox";
import { FaFilter, FaPlus } from "react-icons/fa";
import { BiSortAlt2 } from "react-icons/bi";
import Filter from "../../components/Filter";

import { DndContext, PointerSensor, KeyboardSensor, closestCorners, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";

const columns = [
  { id: "todo", title: "Todo", color: "bg-slate-500" },
  { id: "in-progress", title: "In Progress", color: "bg-blue-500" },
  { id: "done", title: "Done", color: "bg-emerald-500" },
];

function KanbanColumn({ column, tasks, onDelete, onUpdate }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.id}`,
    data: { status: column.id },
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-w-0 rounded-xl border p-3 sm:p-4 transition-colors ${
        isOver
          ? "border-violet-500 bg-violet-50 dark:bg-violet-950/20"
          : "border-slate-200 bg-slate-50 dark:border-gray-700 dark:bg-gray-900/60"
      }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${column.color}`} />
          <h3 className="font-semibold text-gray-800 dark:text-gray-100">{column.title}</h3>
        </div>

        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-slate-200 dark:border-gray-700">
          {tasks.length}
        </span>
      </div>

      <SortableContext items={tasks.map((task) => task._id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-3 min-h-32">
          {tasks.map((task) => (
            <TaskCard key={task._id} taskData={task} ondeletetask={onDelete} onupdate={onUpdate} enableDrag />
          ))}

          {tasks.length === 0 && (
            <div className="flex items-center justify-center min-h-28 rounded-lg border border-dashed border-slate-300 dark:border-gray-700 text-sm text-gray-400 dark:text-gray-500">
              Drop tasks here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

function Task() {
  const { projectId } = useParams();
  const { token } = useAuth();

  const [taskList, setTaskList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("all");

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState("none");
  const [isMoving, setIsMoving] = useState(false);

  const filterRef = useRef(null);
  const sortRef = useRef(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();

      if (search.trim()) params.append("search", search.trim());
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (priorityFilter !== "all") params.append("priority", priorityFilter);

      const queryString = params.toString();
      const url = `${API_URL}/tasks/project/${projectId}${queryString ? `?${queryString}` : ""}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to fetch tasks");

      setTaskList(data.tasks || []);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (token && projectId) fetchTasks();
  }, [token, projectId, search, statusFilter, priorityFilter]);

  const availableLabels = [...new Set(taskList.flatMap((task) => (task.labels || []).map((label) => label.name)))];

  const filteredTaskList =
    labelFilter === "all"
      ? taskList
      : taskList.filter((task) => (task.labels || []).some((label) => label.name === labelFilter));

  useEffect(() => {
    if (!isFilterOpen && !isSortOpen) return;

    const handleOutsideClick = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setIsFilterOpen(false);
      }

      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setIsSortOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setIsFilterOpen(false);
        setIsSortOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isFilterOpen, isSortOpen]);

  const sortedTaskList = [...filteredTaskList].sort((a, b) => {
    if (sortBy === "due-asc" || sortBy === "due-desc") {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      const difference = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();

      return sortBy === "due-asc" ? difference : -difference;
    }

    if (sortBy === "priority-high" || sortBy === "priority-low") {
      const order = { low: 1, medium: 2, high: 3 };
      const difference = order[b.priority] - order[a.priority];

      return sortBy === "priority-high" ? difference : -difference;
    }

    if (sortBy === "created-new" || sortBy === "created-old") {
      const difference = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

      return sortBy === "created-new" ? difference : -difference;
    }

    return 0;
  });

  const handleDragEnd = async ({ active, over }) => {
    if (!over || isMoving) return;

    const draggedTask = taskList.find((task) => task._id === active.id);
    if (!draggedTask) return;

    let newStatus = over.data.current?.status;

    if (!newStatus) {
      const targetTask = taskList.find((task) => task._id === over.id);
      newStatus = targetTask?.status;
    }

    if (!newStatus || newStatus === draggedTask.status) return;

    const previousTasks = [...taskList];
    const updatedTask = { ...draggedTask, status: newStatus };

    setTaskList((prev) => prev.map((task) => (task._id === draggedTask._id ? updatedTask : task)));

    setIsMoving(true);

    try {
      const res = await fetch(`${API_URL}/tasks/${draggedTask._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedTask),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update task status");
      }

      setTaskList((prev) => prev.map((task) => (task._id === draggedTask._id ? data.task : task)));
    } catch (error) {
      setTaskList(previousTasks);
      alert(error.message || "Could not move task");
    } finally {
      setIsMoving(false);
    }
  };

  const handleTaskCreate = (task) => {
    setTaskList((prev) => [...prev, task]);
    setIsModalOpen(false);
  };

  const handleTaskDelete = (task) => {
    setTaskList((prev) => prev.filter((t) => t._id !== task._id));
  };

  const handleTaskUpdate = (task) => {
    setTaskList((prev) => prev.map((t) => (t._id === task._id ? task : t)));
  };

  return (
    <div className="w-full min-w-0 p-3 sm:p-4 lg:p-6 text-gray-900 dark:text-gray-100">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-3 sm:mt-6">
        <div className="w-full min-w-0 sm:flex-1">
          <SearchBox onsearch={setSearch} />
        </div>

        <div className="flex items-center gap-2">
          <div ref={filterRef} className="relative flex-1 sm:flex-none">
            <button
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2"
              onClick={() => {
                setIsFilterOpen((prev) => !prev);
                setIsSortOpen(false);
              }}>
              <FaFilter />
              <span className="sm:hidden">Filter</span>
            </button>

            {isFilterOpen && (
              <Filter
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                priorityFilter={priorityFilter}
                setPriorityFilter={setPriorityFilter}
                labelFilter={labelFilter}
                setLabelFilter={setLabelFilter}
                availableLabels={availableLabels}
              />
            )}
          </div>

          <div ref={sortRef} className="relative flex-1 sm:flex-none">
            <button
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2"
              onClick={() => {
                setIsSortOpen((prev) => !prev);
                setIsFilterOpen(false);
              }}>
              <BiSortAlt2 size={20} />
              <span className="sm:hidden">Sort</span>
            </button>

            {isSortOpen && (
              <div className="absolute right-0 top-full mt-2 w-[min(15rem,calc(100vw-2rem))] z-50 rounded-lg shadow-lg border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-3">
                <p className="font-semibold mb-2">Sort By</p>

                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setIsSortOpen(false);
                  }}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none">
                  <option value="none">No Sorting</option>
                  <optgroup label="Due Date">
                    <option value="due-asc">Earliest to Latest</option>
                    <option value="due-desc">Latest to Earliest</option>
                  </optgroup>
                  <optgroup label="Priority">
                    <option value="priority-high">High to Low</option>
                    <option value="priority-low">Low to High</option>
                  </optgroup>
                  <optgroup label="Creation Date">
                    <option value="created-new">Newest to Oldest</option>
                    <option value="created-old">Oldest to Newest</option>
                  </optgroup>
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <button
          className="btn-primary w-full justify-center flex items-center gap-2"
          onClick={() => setIsModalOpen(true)}>
          <span>Create Task</span>
          <FaPlus />
        </button>

        {isModalOpen && <TaskModal onclose={() => setIsModalOpen(false)} oncreate={handleTaskCreate} />}
      </div>

      <div className="flex items-center justify-between mt-6 mb-3">
        <h2 className="text-lg font-semibold">Kanban Board</h2>
        {isMoving && <span className="text-xs text-violet-600 dark:text-violet-400">Saving status...</span>}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          {columns.map((column) => {
            const columnTasks = sortedTaskList.filter((task) => task.status === column.id);

            return (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={columnTasks}
                onDelete={handleTaskDelete}
                onUpdate={handleTaskUpdate}
              />
            );
          })}
        </div>
      </DndContext>

      {sortedTaskList.length === 0 && (
        <p className="text-center py-6 text-gray-500 dark:text-gray-400">No tasks found!</p>
      )}
    </div>
  );
}

export default Task;
