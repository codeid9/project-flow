import { useState, useEffect } from "react";
import { FaTimes } from "react-icons/fa";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";

function ProjectModal({ onClose, onProjectCreate, isEdit = false, project, onProjectUpdate }) {
  const { token } = useAuth();

  const [projectData, setProjectData] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    if (isEdit && project) {
      setProjectData({
        name: project.name,
        description: project.description,
      });
    }
  }, [isEdit, project]);

  const createProject = async (e) => {
    try {
      e.preventDefault();

      if (!projectData.name.trim()) {
        alert("Title is required!");
        return;
      }

      const res = await fetch(`${API_URL}/project/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(projectData),
      });

      const data = await res.json();

      if (res.ok) {
        await onProjectCreate(data.project);
        alert(data.message);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.log(error);
      alert(error.message);
    }
  };

  const updateProject = async (e) => {
    e.preventDefault();

    try {
      const hasChanges = project.name !== projectData.name || project.description !== projectData.description;

      if (!hasChanges) {
        return alert("No changes detected!");
      }

      const res = await fetch(`${API_URL}/project/${project._id}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        method: "PUT",
        body: JSON.stringify(projectData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message);
      }

      await onProjectUpdate(data.project);
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="fixed z-50 inset-0 flex flex-col items-center justify-center gap-4 bg-slate-200/90 dark:bg-gray-950/90 backdrop-blur-sm p-2">
      <button
        onClick={onClose}
        className="absolute right-2 top-2 p-2 text-gray-700 dark:text-gray-200 hover:bg-red-200 dark:hover:bg-red-950 rounded transition-colors">
        <FaTimes size={30} />
      </button>

      <form
        onSubmit={(e) => {
          isEdit ? updateProject(e) : createProject(e);
        }}
        className="p-5 flex flex-col gap-3 w-full sm:w-[480px] bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl shadow-xl">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
          {isEdit ? "Edit Project" : "Create Project"}
        </h2>

        <input
          type="text"
          className="w-full border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 rounded-lg p-3 outline-none focus:border-violet-600"
          placeholder="Enter project name"
          onChange={(e) =>
            setProjectData((prev) => ({
              ...prev,
              name: e.target.value,
            }))
          }
          value={projectData.name}
          required
        />

        <input
          type="text"
          className="w-full border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 rounded-lg p-3 outline-none focus:border-violet-600"
          placeholder="Enter project description"
          onChange={(e) =>
            setProjectData((prev) => ({
              ...prev,
              description: e.target.value,
            }))
          }
          value={projectData.description}
        />

        <button className="btn-primary mt-2" type="submit">
          {isEdit ? "Edit Project" : "Create Project"}
        </button>
      </form>
    </div>
  );
}

export default ProjectModal;
