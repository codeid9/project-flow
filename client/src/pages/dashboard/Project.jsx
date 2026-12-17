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

  // fetch all projects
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

  // search project
  function handleSearchProject(search) {
    const filtered = projectList.filter((project) => project.name.toLowerCase().includes(search.trim().toLowerCase()));
    setFilteredProjects(filtered);
  }
  if (loading)
    return (
      <div className="flex items-center justify-center min-h-full">
        <p className="text-violet-600 font-bold text-3xl">Loading...</p>
      </div>
    );

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="py-2 border-b">
        <h1 className="text-xl">{projectList.length} Projects</h1>
      </div>
      <div className="flex justify-between gap-2">
        <SearchBox onsearch={handleSearchProject} placeholder="Search Projects..." />
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          Create Project
        </button>
        {/* project modal */}
        {isModalOpen && (
          <ProjectModal
            onProjectCreate={(project) => setProjectList((prev) => [...prev, project])}
            onClose={() => setIsModalOpen(false)}
            isEdit={false}
          />
        )}
      </div>
      <div>
        {/* project cards render */}
        <div className="w-fit mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects && filteredProjects.length > 0 ? (
            filteredProjects.map((data) => (
              <ProjectCard
                key={data._id}
                data={data}
                onDelete={(id) => {
                  setProjectList((prev) => prev.filter((p) => p._id !== id));
                }}
              />
            ))
          ) : (
            <p className="text-center w-full">Projects not created yet!</p>
          )}
        </div>
        {/* make pagination if need */}
      </div>
    </div>
  );
}

export default Project;
