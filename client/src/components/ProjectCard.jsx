import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";

function ProjectCard({ data, onDelete }) {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(true);

  useEffect(() => {
    const fetchProjectTasks = async () => {
      try {
        const res = await fetch(`${API_URL}/tasks/project/${data._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await res.json();

        if (!res.ok) throw new Error(result.message);

        setTasks(Array.isArray(result) ? result : result.tasks || []);
      } catch (error) {
        console.log(error);
      } finally {
        setTaskLoading(false);
      }
    };

    fetchProjectTasks();
  }, [data._id, token]);

  const completedTasks = tasks.filter((task) => task.status === "done").length;

  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const handleProjectDelete = async () => {
    try {
      const confirmDeletion = confirm("Are you sure want to delete this project?");

      if (!confirmDeletion) return;

      const res = await fetch(`${API_URL}/project/${data._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      onDelete(result.project._id);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-4 rounded border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-violet-400 transition-all duration-200 max-w-80 hover:shadow-lg dark:hover:shadow-black/20 flex flex-col">
      <h1 className="text-xl capitalize font-semibold text-gray-900 dark:text-gray-100">{data.name}</h1>

      <p className="text-slate-700 dark:text-gray-400 my-2 flex-1">{data.description || "NO description available."}</p>

      {/* Project Progress */}
      <div className="my-3">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium text-slate-700 dark:text-gray-300">Progress</span>

          <span className="font-semibold text-violet-700 dark:text-violet-400">
            {taskLoading ? "Loading..." : `${progress}%`}
          </span>
        </div>

        <div className="w-full h-2 bg-slate-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-violet-600 dark:bg-violet-500 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-xs text-slate-500 dark:text-gray-400 mt-2">
          {taskLoading ? "Loading tasks..." : `${completedTasks} of ${tasks.length} tasks completed`}
        </p>
      </div>

      <div className="flex items-center justify-between mt-2">
        <Link
          to={`/dashboard/projects/${data._id}`}
          className="text-violet-950 dark:text-violet-400 hover:underline font-bold text-sm">
          View Project
        </Link>

        <span
          className="text-red-600 dark:text-red-400 hover:border-red-400 hover:bg-red-100 dark:hover:bg-red-950/50 cursor-pointer border border-transparent p-2 rounded transition-colors"
          onClick={handleProjectDelete}>
          <FaTrash />
        </span>
      </div>
    </div>
  );
}

export default ProjectCard;
