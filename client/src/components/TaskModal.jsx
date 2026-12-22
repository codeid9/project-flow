import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../constants";
import { useParams } from "react-router-dom";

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

const inputClass =
  "w-full p-3 rounded-lg border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 outline-none focus:border-violet-600";

function TaskModal({ isEdit = false, onclose, oncreate, updateData, onupdate }) {
  const { token } = useAuth();
  const { projectId } = useParams();

  const [taskData, setTaskData] = useState(
    isEdit
      ? {
          ...updateData,
          dueDate: updateData.dueDate?.split("T")[0] || "",
          labels: updateData.labels || [],
        }
      : {
          title: "",
          status: "todo",
          priority: "low",
          dueDate: "",
          labels: [],
        },
  );

  const [labelName, setLabelName] = useState("");
  const [labelColor, setLabelColor] = useState("violet");

  const addLabel = () => {
    const name = labelName.trim();

    if (!name || taskData.labels.length >= 10) return;

    const alreadyExists = taskData.labels.some((label) => label.name.toLowerCase() === name.toLowerCase());

    if (alreadyExists) return;

    setTaskData((prev) => ({
      ...prev,
      labels: [...prev.labels, { name, color: labelColor }],
    }));

    setLabelName("");
    setLabelColor("violet");
  };

  const removeLabel = (index) => {
    setTaskData((prev) => ({
      ...prev,
      labels: prev.labels.filter((_, i) => i !== index),
    }));
  };

  const handleCreateTask = async () => {
    try {
      if (!taskData.title.trim()) return;

      const res = await fetch(`${API_URL}/tasks/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ ...taskData, projectId }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Task creation failed");
        return;
      }

      oncreate(data.task);
      onclose();
    } catch (error) {
      console.log(error);
    }
  };

  const handleTaskUpdate = async (updatedTask) => {
    try {
      if (!updatedTask._id || !updatedTask.title.trim()) return;

      const res = await fetch(`${API_URL}/tasks/${updatedTask._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        method: "PUT",
        body: JSON.stringify(updatedTask),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Task update failed");
        return;
      }

      onupdate(data.task);
      onclose();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-100/90 dark:bg-gray-950/90 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
      <button
        className="absolute right-4 top-4 text-gray-700 dark:text-gray-200 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-950 transition-all duration-100 border border-red-200 dark:border-gray-700 p-2 rounded"
        onClick={onclose}>
        <FaTimes size={30} />
      </button>

      <div className="w-full max-w-lg flex flex-col gap-4 my-12 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl shadow-xl p-5">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {isEdit ? "Update Task" : "Create Task"}
        </h2>

        <input
          type="text"
          className={inputClass}
          placeholder="Title"
          value={taskData.title}
          onChange={(e) =>
            setTaskData((prev) => ({
              ...prev,
              title: e.target.value,
            }))
          }
          required
        />

        <input
          type="date"
          className={inputClass}
          value={taskData.dueDate}
          onChange={(e) =>
            setTaskData((prev) => ({
              ...prev,
              dueDate: e.target.value,
            }))
          }
        />

        <select
          className={`${inputClass} cursor-pointer`}
          value={taskData.status}
          onChange={(e) =>
            setTaskData((prev) => ({
              ...prev,
              status: e.target.value,
            }))
          }>
          <option value="todo">Todo</option>
          <option value="in-progress">In-Progress</option>
          <option value="done">Done</option>
        </select>

        <select
          className={`${inputClass} cursor-pointer`}
          value={taskData.priority}
          onChange={(e) =>
            setTaskData((prev) => ({
              ...prev,
              priority: e.target.value,
            }))
          }>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        {/* Labels */}
        <div className="flex flex-col gap-3 border border-slate-200 dark:border-gray-700 rounded-lg p-3">
          <h3 className="font-semibold text-slate-800 dark:text-gray-200">Task Labels</h3>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={30}
              className={`${inputClass} flex-1 min-w-0`}
              placeholder="Label name"
              value={labelName}
              onChange={(e) => setLabelName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addLabel();
                }
              }}
            />

            <select
              className="p-2 rounded border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              value={labelColor}
              onChange={(e) => setLabelColor(e.target.value)}>
              {Object.keys(labelColors).map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="px-3 py-2 bg-violet-600 text-white rounded hover:bg-violet-700 disabled:opacity-50"
              onClick={addLabel}
              disabled={!labelName.trim() || taskData.labels.length >= 10}>
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {taskData.labels.map((label, index) => (
              <span
                key={`${label.name}-${index}`}
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${labelColors[label.color] || labelColors.violet}`}>
                {label.name}
                <button type="button" onClick={() => removeLabel(index)} className="hover:text-red-600">
                  <FaTimes size={11} />
                </button>
              </span>
            ))}
          </div>

          <p className="text-xs text-slate-500 dark:text-gray-400">Maximum 10 labels per task.</p>
        </div>

        <button className="btn-primary" onClick={() => (isEdit ? handleTaskUpdate(taskData) : handleCreateTask())}>
          {isEdit ? "Update" : "Create"}
        </button>
      </div>
    </div>
  );
}

export default TaskModal;
