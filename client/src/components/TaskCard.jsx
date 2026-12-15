import { FaCalendar, FaPencilAlt, FaTrashAlt, FaRegComment } from "react-icons/fa";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";
import TaskModal from "./TaskModal";
import TaskComments from "./TaskComments";
import { useState } from "react";

function TaskCard({ taskData, ondeletetask, onupdate }) {
  const { _id, title, status, priority, dueDate } = taskData;
  const { token } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showComments, setShowComments] = useState(false);

  // Handle task delete
  const handleDeleteTask = async (id) => {
    try {
      const confirmation = confirm("Are you sure Want to delete this task?");

      if (!confirmation) return;

      const res = await fetch(`${API_URL}/tasks/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete task");
      }

      ondeletetask(data.task);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-4 border border-slate-400 rounded">
      <div className="flex items-center justify-between flex-wrap">
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${
            status === "todo"
              ? "bg-slate-100 text-slate-700"
              : status === "in-progress"
                ? "bg-blue-100 text-blue-700"
                : "bg-emerald-100 text-emerald-700"
          }`}>
          {status}
        </span>

        <div className="flex items-center gap-2">
          <span className="text-violet-700 p-1 cursor-pointer" onClick={() => setIsModalOpen(true)}>
            <FaPencilAlt />
          </span>

          <span className="text-red-700 p-1 cursor-pointer" onClick={() => handleDeleteTask(_id)}>
            <FaTrashAlt />
          </span>
        </div>

        {isModalOpen && (
          <TaskModal isEdit={true} onclose={() => setIsModalOpen(false)} onupdate={onupdate} updateData={taskData} />
        )}
      </div>

      <p className="p-2 capitalize line-clamp-2 font-semibold break-words min-h-16">{title}</p>

      <div className="flex items-center justify-between">
        <span className="flex gap-2 text-slate-700 text-xs">
          {dueDate ? (
            <>
              <FaCalendar /> Due:{dueDate?.split("T")[0]}
            </>
          ) : (
            "No Due Date"
          )}
        </span>

        <span
          className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${
            priority === "low"
              ? "bg-emerald-100 text-emerald-700"
              : priority === "medium"
                ? "bg-amber-100 text-amber-700"
                : "bg-rose-100 text-rose-700"
          }`}>
          {priority}
        </span>
      </div>

      {/* Comments Toggle */}
      <button
        onClick={() => setShowComments((prev) => !prev)}
        className="flex items-center gap-2 text-sm text-violet-700 mt-4">
        <FaRegComment />
        {showComments ? "Hide Comments" : "Comments"}
      </button>

      {showComments && <TaskComments taskId={_id} />}
    </div>
  );
}

export default TaskCard;
