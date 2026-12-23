import { FaCalendar, FaPencilAlt, FaTrashAlt, FaRegComment, FaGripVertical } from "react-icons/fa";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";
import TaskModal from "./TaskModal";
import TaskComments from "./TaskComments";
import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const labelColors = {
  violet: "bg-violet-100 text-violet-700",
  blue: "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  red: "bg-red-100 text-red-700",
  yellow: "bg-yellow-100 text-yellow-700",
  orange: "bg-orange-100 text-orange-700",
  pink: "bg-pink-100 text-pink-700",
  slate: "bg-slate-100 text-slate-700",
};

function TaskCard({ taskData, ondeletetask, onupdate, enableDrag = false }) {
  const { _id, title, status, priority, dueDate, labels = [] } = taskData;
  const { token } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: _id,
    disabled: !enableDrag,
    data: { status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: "relative",
    zIndex: isDragging ? 10 : "auto",
  };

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
    <div
      ref={setNodeRef}
      style={style}
      className={`p-4 border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg transition-colors ${
        isDragging ? "shadow-xl ring-2 ring-violet-500" : ""
      }`}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {enableDrag && (
            <button
              ref={setActivatorNodeRef}
              type="button"
              {...attributes}
              {...listeners}
              title="Drag task"
              aria-label="Drag task"
              className="touch-none cursor-grab active:cursor-grabbing text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 p-1">
              <FaGripVertical />
            </button>
          )}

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
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Edit task"
            className="text-violet-700 dark:text-violet-400 p-1 hover:bg-violet-100 dark:hover:bg-gray-800 rounded"
            onClick={() => setIsModalOpen(true)}>
            <FaPencilAlt />
          </button>

          <button
            type="button"
            aria-label="Delete task"
            className="text-red-700 dark:text-red-400 p-1 hover:bg-red-100 dark:hover:bg-red-950/50 rounded"
            onClick={() => handleDeleteTask(_id)}>
            <FaTrashAlt />
          </button>
        </div>

        {isModalOpen && (
          <TaskModal isEdit={true} onclose={() => setIsModalOpen(false)} onupdate={onupdate} updateData={taskData} />
        )}
      </div>

      <p className="p-2 capitalize line-clamp-2 font-semibold break-words min-h-16">{title}</p>

      {labels.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {labels.map((label, index) => (
            <span
              key={`${label.name}-${index}`}
              className={`rounded-full px-2 py-1 text-xs font-medium ${
                labelColors[label.color] || labelColors.violet
              }`}>
              {label.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="flex gap-2 text-slate-700 dark:text-gray-400 text-xs">
          {dueDate ? (
            <>
              <FaCalendar />
              Due: {dueDate?.split("T")[0]}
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

      <button
        type="button"
        onClick={() => setShowComments((prev) => !prev)}
        className="flex items-center gap-2 text-sm text-violet-700 dark:text-violet-400 mt-4 hover:underline">
        <FaRegComment />
        {showComments ? "Hide Comments" : "Comments"}
      </button>

      {showComments && <TaskComments taskId={_id} />}
    </div>
  );
}

export default TaskCard;
