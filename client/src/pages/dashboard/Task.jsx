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

  const filterRef = useRef(null);
  const sortRef = useRef(null);

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();

      if (search.trim() !== "") {
        params.append("search", search.trim());
      }

      if (statusFilter !== "all") {
        params.append("status", statusFilter);
      }

      if (priorityFilter !== "all") {
        params.append("priority", priorityFilter);
      }

      const queryString = params.toString();

      const url = `${API_URL}/tasks/project/${projectId}${queryString ? `?${queryString}` : ""}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch tasks");
      }

      setTaskList(data.tasks);
    } catch (error) {
      console.log(error);
    }
  };

  // Fetch when filters change
  useEffect(() => {
    if (token && projectId) {
      fetchTasks();
    }
  }, [token, projectId, search, statusFilter, priorityFilter]);

  // Get available labels
  const availableLabels = [...new Set(taskList.flatMap((task) => (task.labels || []).map((label) => label.name)))];

  // Filter tasks by label
  const filteredTaskList =
    labelFilter === "all"
      ? taskList
      : taskList.filter((task) => (task.labels || []).some((label) => label.name === labelFilter));

  // Outside click and Escape handling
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

  // Sort tasks
  const sortedTaskList = [...filteredTaskList].sort((a, b) => {
    if (sortBy === "due-asc" || sortBy === "due-desc") {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();

      return sortBy === "due-asc" ? dateA - dateB : dateB - dateA;
    }

    if (sortBy === "priority-high" || sortBy === "priority-low") {
      const priorityOrder = {
        low: 1,
        medium: 2,
        high: 3,
      };

      const difference = priorityOrder[b.priority] - priorityOrder[a.priority];

      return sortBy === "priority-high" ? difference : -difference;
    }

    if (sortBy === "created-new" || sortBy === "created-old") {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return sortBy === "created-new" ? dateB - dateA : dateA - dateB;
    }

    return 0;
  });

  return (
    <div>
      {/* Search and Filter Toolbar */}
      <div className="flex justify-between gap-2 mt-8">
        <SearchBox onsearch={(search) => setSearch(search)} />

        <div ref={filterRef} className="relative">
          <button
            className="btn-primary flex items-center h-full gap-2"
            onClick={() => {
              setIsFilterOpen((prev) => !prev);
              setIsSortOpen(false);
            }}>
            <FaFilter />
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

        {/* Sort Button */}
        <div ref={sortRef} className="relative">
          <button
            className="btn-primary flex items-center h-full gap-2"
            onClick={() => {
              setIsSortOpen((prev) => !prev);
              setIsFilterOpen(false);
            }}>
            <BiSortAlt2 size={20} />
          </button>

          {isSortOpen && (
            <div className="absolute right-0 top-full mt-2 w-60 z-50 rounded-lg shadow-lg border border-slate-300 bg-white p-3">
              <p className="font-semibold mb-2">Sort By</p>

              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setIsSortOpen(false);
                }}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-600 bg-transparent outline-none">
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

      {/* Create Task */}
      <div className="mt-2">
        <button
          className="btn-primary w-full justify-center flex items-center gap-2"
          onClick={() => setIsModalOpen(true)}>
          <span>Create</span>
          <FaPlus />
        </button>

        {isModalOpen && (
          <TaskModal
            onclose={() => setIsModalOpen(false)}
            oncreate={(task) => setTaskList((prev) => [...prev, task])}
          />
        )}
      </div>

      {/* Task List */}
      <div className="p-2 mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sortedTaskList.length > 0 ? (
          sortedTaskList.map((task) => (
            <TaskCard
              key={task._id}
              taskData={task}
              ondeletetask={(task) => setTaskList((prev) => prev.filter((t) => t._id !== task._id))}
              onupdate={(task) => setTaskList((prev) => prev.map((t) => (t._id === task._id ? task : t)))}
            />
          ))
        ) : (
          <p className="text-center">No tasks found!</p>
        )}
      </div>
    </div>
  );
}

export default Task;
