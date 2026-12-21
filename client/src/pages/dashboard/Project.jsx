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
      <div className="flex items-center justify-center min-h-full">
        <p className="text-violet-600 font-bold text-2xl sm:text-3xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 p-3 sm:p-4 lg:p-6 flex flex-col gap-4 sm:gap-5">
      {/* Header */}
      <div className="py-2 border-b">
        <h1 className="text-xl sm:text-2xl font-semibold">{projectList.length} Projects</h1>
      </div>

      {/* Search and Create */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="w-full sm:flex-1 sm:max-w-md min-w-0">
          <SearchBox onsearch={handleSearchProject} placeholder="Search Projects..." />
        </div>

        <button className="btn-primary w-full sm:w-auto shrink-0" onClick={() => setIsModalOpen(true)}>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProjects.map((data) => (
              <ProjectCard key={data._id} data={data} onDelete={handleProjectDelete} />
            ))}
          </div>
        ) : (
          <p className="text-center py-10 text-sm sm:text-base">
            {projectList.length > 0 ? "No matching projects found!" : "Projects not created yet!"}
          </p>
        )}
      </div>
    </div>
  );
}

export default Project;
