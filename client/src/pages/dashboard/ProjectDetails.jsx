import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_URL } from "../../constants.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { FaArrowLeft, FaPencilAlt, FaHistory } from "react-icons/fa";
import ProjectModal from "../../components/ProjectModal.jsx";
import Task from "./Task.jsx";

function ProjectDetails() {
  const { projectId } = useParams();
  const { token } = useAuth();

  const [project, setProject] = useState(null);
  const [activities, setActivities] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    fetchProject();
    fetchActivities();
  }, [projectId, token]);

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

  async function fetchActivities() {
    try {
      setActivityLoading(true);

      const res = await fetch(`${API_URL}/activities/project/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch activities");
      }

      setActivities(Array.isArray(data) ? data : data.activities || []);
    } catch (error) {
      console.log(error);
    } finally {
      setActivityLoading(false);
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="px-4 container mx-auto text-gray-900 dark:text-gray-100">
      <div className="w-full flex justify-start py-4">
        <Link to="/dashboard/projects" className="flex items-center btn-primary gap-2 p-2">
          <FaArrowLeft /> Go Back
        </Link>
      </div>

      <div className="flex justify-between items-end gap-2 border-b pb-2 border-slate-300 dark:border-gray-700">
        <div>
          <p className="font-bold text-2xl capitalize">{project?.name}</p>

          {project?.description && (
            <p className="capitalize text-slate-700 dark:text-gray-400">{project.description}</p>
          )}
        </div>

        <span
          className="cursor-pointer text-violet-800 dark:text-violet-400 p-2 hover:bg-violet-100 dark:hover:bg-gray-800 rounded transition-colors"
          onClick={() => setIsModalOpen(true)}>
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

      {/* Activity Timeline */}
      <div className="mt-8 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <FaHistory className="text-violet-700 dark:text-violet-400" size={20} />
          <h2 className="text-xl font-bold">Activity History</h2>
        </div>

        {activityLoading ? (
          <p className="text-slate-500 dark:text-gray-400">Loading activities...</p>
        ) : activities.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-lg p-5 text-center text-slate-500 dark:text-gray-400">
            No activity recorded yet.
          </div>
        ) : (
          <div className="border-l-2 border-violet-200 dark:border-violet-900 ml-2 space-y-5">
            {activities.map((activity) => (
              <div key={activity._id} className="relative pl-6">
                <span className="absolute -left-[7px] top-1 w-3 h-3 rounded-full bg-violet-600 border-2 border-white dark:border-gray-950" />

                <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-lg p-4 shadow-sm dark:shadow-black/20">
                  <p className="font-medium text-slate-800 dark:text-gray-200">{activity.description}</p>

                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-2">{formatDate(activity.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProjectDetails;
