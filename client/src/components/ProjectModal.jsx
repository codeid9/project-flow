import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

function ProjectModal({ onClose, onProjectCreate, isEdit = false, project, onProjectUpdate }) {
  const { token } = useAuth();
  const [projectData, setProjectData] = useState({ name: "", description: "" });

  useEffect(() => {
    if (isEdit) {
      setProjectData({ name: project.name, description: project.description });
    }
  }, []);

  // create new project
  const createProject = async (e) => {
    try {
      e.preventDefault();
      // data validation
      if (!projectData?.name.trim() || projectData.name === "") {
        alert("Title is requred!");
        return;
      }
      // post request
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
      }
      alert(data.message);
    } catch (error) {
      console.log(error);
    } finally {
      onClose();
    }
  };

  // update project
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
    } finally {
      onClose();
    }
  };

  return (
    <div className="fixed z-50 inset-0 flex flex-col items-center justify-center gap-4 bg-slate-200 p-2">
      <button onClick={onClose} className="absolute right-2 top-2 p-2 hover:bg-red-200">
        <FaTimes size={30} />
      </button>
      <form
        onSubmit={(e) => {
          isEdit ? updateProject(e) : createProject(e);
        }}
        className="p-4 flex flex-col gap-2 w-full sm:w-[480px]">
        <input
          type="text"
          className="form-input"
          placeholder="Enter project name"
          onChange={(e) => setProjectData((prev) => ({ ...prev, name: e.target.value }))}
          value={projectData.name}
          required
        />
        <input
          type="text"
          className="form-input"
          placeholder="Enter project description"
          onChange={(e) => setProjectData((prev) => ({ ...prev, description: e.target.value }))}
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
