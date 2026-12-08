import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../constants";
import { useParams } from "react-router-dom";

function TaskModal({ isEdit = false, onclose, oncreate, updateData, onupdate }) {
  const { token } = useAuth();
  const [taskData, setTaskData] = useState(
    isEdit
      ? { ...updateData, dueDate: updateData.dueDate?.split("T")[0] || "" }
      : { title: "", status: "todo", priority: "low", dueDate: "" },
  );
  const { projectId } = useParams();

  //   create new task
  const handleCreateTask = async () => {
    try {
      if (taskData.title.trim() === "") return;
      const res = await fetch(`${API_URL}/tasks/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ ...taskData, projectId }),
      });
      const data = await res.json();
      setTaskData({ title: "", status: "todo", dueDate: "" });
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
      onupdate(data.task);
      onclose();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-100 p-4 flex items-center justify-center">
      <button
        className="absolute right-4 top-4 hover:text-red-950 hover:bg-red-100 hover:border-red-200 transition-all duration-100 border border-red-50 p-2"
        onClick={onclose}>
        <FaTimes size={30} />
      </button>
      <div className="flex-1 max-w-lg flex flex-col  gap-4">
        <input
          type="text"
          className="form-input"
          placeholder="Title"
          value={taskData.title}
          onChange={(e) => setTaskData((prev) => ({ ...prev, title: e.target.value }))}
          required
        />
        <input
          type="date"
          className="form-input"
          value={taskData.dueDate.split("T")[0]}
          onChange={(e) => setTaskData((prev) => ({ ...prev, dueDate: e.target.value }))}
        />
        <select
          className="w-full p-2 cursor-pointer outline-none text-violet-950"
          value={taskData.status}
          onChange={(e) => setTaskData((prev) => ({ ...prev, status: e.target.value }))}>
          <option value="todo">Todo</option>
          <option value="in-progress">In-Progress</option>
          <option value="done">done</option>
        </select>

        <select
          className="w-full p-2 cursor-pointer outline-none text-violet-950"
          value={taskData.priority}
          onChange={(e) => setTaskData((prev) => ({ ...prev, priority: e.target.value }))}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <button className="btn-primary" onClick={() => (isEdit ? handleTaskUpdate(taskData) : handleCreateTask())}>
          {isEdit ? "Update" : "Create"}
        </button>
      </div>
    </div>
  );
}

export default TaskModal;
