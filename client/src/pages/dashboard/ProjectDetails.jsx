import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_URL } from "../../constants.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { FaArrowLeft, FaArrowRight, FaPencilAlt } from "react-icons/fa";
import ProjectModal from "../../components/ProjectModal.jsx";
import Task from "./Task.jsx";

function ProjectDetails() {
  const { projectId } = useParams();
  const { token } = useAuth();
  const [project, setProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchProject();
  }, [projectId, token]);

  //   fetching project details
  async function fetchProject() {
    try {
      const res = await fetch(`${API_URL}/project/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch");
      }
      setProject(data);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="px-4 container mx-auto">
      <div className="w-full flex justify-start py-4">
        <Link to="/dashboard/projects" className="flex items-center btn-primary gap-2 p-2">
          <FaArrowLeft /> Go Back
        </Link>
      </div>
      <div className="flex justify-between items-end gap-2 border-b pb-2 border-slate-400">
        <div>
          <p className="font-bold text-2xl capitalize">{project?.name}</p>

          {project?.description && <p className="capitalize text-slate-700">{project.description}</p>}
        </div>
        <span className="cursor-pointer text-violet-800 p-2" onClick={() => setIsModalOpen(true)}>
          <FaPencilAlt size={20} />
        </span>
        {isModalOpen && (
          <ProjectModal
            project={project}
            onProjectUpdate={(project) => setProject((prev) => ({ ...prev, ...project }))}
            isEdit={true}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </div>

      <Task />
    </div>
  );
}

export default ProjectDetails;
