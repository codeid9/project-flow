import { useEffect, useState } from "react";
import { API_URL } from "../../constants";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import TaskModal from "../../components/TaskModal";
import TaskCard from "../../components/TaskCard";
import SearchBox from "../../components/SearchBox";
import { FaFilter, FaPlus } from "react-icons/fa";
import Filter from "../../components/Filter";

function Task() {
  const { projectId } = useParams();
  const { token } = useAuth();
  const [taskList, setTaskList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [token, search, statusFilter, priorityFilter]);

  //   fetching project All tasks
  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();

      if (search.trim() !== "") {
        params.append("search", search);
      }

      if (statusFilter !== "all") {
        params.append("status", statusFilter);
      }

      if (priorityFilter !== "all") {
        params.append("priority", priorityFilter);
      }

      const url = `${API_URL}/tasks/project/${projectId}?${params.toString()}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(res.message || "Failed to fetch tasks:(");
      }
      setTaskList(data.tasks);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <div className="flex justify-between gap-2 mt-8">
        <SearchBox onsearch={(search) => setSearch(search)} />
        <div className="relative">
          <button className="btn-primary flex items-center gap-2" onClick={() => setIsFilterOpen(!isFilterOpen)}>
            <FaFilter /> Filter
          </button>
          {isFilterOpen && (
            <Filter
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              priorityFilter={priorityFilter}
              setPriorityFilter={setPriorityFilter}
              setFilterOpen={setIsFilterOpen}
            />
          )}
        </div>
        <>
          <button className="btn-primary flex items-center gap-2" onClick={() => setIsModalOpen(!isModalOpen)}>
            <span>Create</span>
            <FaPlus />
          </button>
          {isModalOpen && (
            <TaskModal
              onclose={() => setIsModalOpen(false)}
              oncreate={(task) => setTaskList((prev) => [...prev, task])}
            />
          )}
        </>
      </div>

      {/* task list render */}
      <div className="p-2 mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {taskList && taskList.length > 0 ? (
          taskList.map((task) => (
            <TaskCard
              key={task._id}
              taskData={task}
              ondeletetask={(task) => setTaskList((prev) => prev.filter((t) => t._id !== task._id))}
              onupdate={(task) => setTaskList((prev) => prev.map((t) => (t._id === task._id ? task : t)))}
            />
          ))
        ) : (
          <p className="text-center">Tasks not created yed!</p>
        )}
      </div>
    </div>
  );
}

export default Task;
