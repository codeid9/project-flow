import { useEffect, useState } from "react";
import ProjectModal from "../../components/ProjectModal";
import { API_URL } from "../../constants";
import { useAuth } from "../../context/AuthContext";
import ProjectCard from "../../components/ProjectCard";
import SearchBox from "../../components/SearchBox";

function Project() {
  const { token } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectList, setProjectList] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyProjects();
  }, [token]);

  const fetchMyProjects = async () => {
    try {
      const res = await fetch(`${API_URL}/project/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setProjectList(data);
      setFilteredProjects(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  function handleSearchProject(search) {
    const filtered = projectList.filter((project) => project.name.toLowerCase().includes(search.trim().toLowerCase()));

    setFilteredProjects(filtered);
  }

  const handleProjectCreate = (project) => {
    const updatedProjects = [...projectList, project];
    setProjectList(updatedProjects);
    setFilteredProjects(updatedProjects);
    setIsModalOpen(false);
  };

  const handleProjectDelete = (id) => {
    const updatedProjects = projectList.filter((p) => p._id !== id);
    setProjectList(updatedProjects);
    setFilteredProjects(updatedProjects);
  };

  if (loading) {
    return (
      <div className="flex min-h-full items-center justify-center bg-gray-50 dark:bg-gray-950">
        <p className="text-2xl font-bold text-violet-600 sm:text-3xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 bg-gray-50 p-3 text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100 sm:gap-5 sm:p-4 lg:p-6">
      {/* Header */}
      <div className="border-b border-gray-200 py-2 dark:border-gray-700">
        <h1 className="text-xl font-semibold sm:text-2xl">{projectList.length} Projects</h1>
      </div>

      {/* Search and Create */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full min-w-0 sm:max-w-md sm:flex-1">
          <SearchBox onsearch={handleSearchProject} placeholder="Search Projects..." />
        </div>

        <button className="btn-primary w-full shrink-0 sm:w-auto" onClick={() => setIsModalOpen(true)}>
          Create Project
        </button>
      </div>

      {/* Project Modal */}
      {isModalOpen && (
        <ProjectModal onProjectCreate={handleProjectCreate} onClose={() => setIsModalOpen(false)} isEdit={false} />
      )}

      {/* Project Cards */}
      <div className="w-full min-w-0">
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((data) => (
              <ProjectCard key={data._id} data={data} onDelete={handleProjectDelete} />
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400 sm:text-base">
            {projectList.length > 0 ? "No matching projects found!" : "Projects not created yet!"}
          </p>
        )}
      </div>
    </div>
  );
}

export default Project;
