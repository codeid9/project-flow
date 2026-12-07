import { FaCalendar, FaPencilAlt, FaTrashAlt } from "react-icons/fa";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";
import TaskModal from "./TaskModal";
import { useState } from "react";

function TaskCard({ taskData, ondeletetask, onupdate }) {
  const { _id, title, status, dueDate } = taskData;
  const { token } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // handle task delete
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
      ondeletetask(data.task);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-4 border border-slate-400 rounded">
      <div className="flex items-center justify-between flex-wrap">
        <span
          className={` rounded-full px-2 text-sm ${status === "todo" ? "bg-violet-100 text-violet-900" : status === "done" ? "bg-green-200 text-green-900" : "bg-yellow-200 text-yellow-900"}`}>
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

      <p className="p-2 capitalize text-xl">{title}</p>
      {dueDate && (
        <span className="flex gap-2 text-slate-700 text-xs">
          <FaCalendar /> Due:{dueDate?.split("T")[0]}
        </span>
      )}
    </div>
  );
}

export default TaskCard;
