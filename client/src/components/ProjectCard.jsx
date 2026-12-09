import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";

function ProjectCard({ data, onDelete }) {
  const [cardData, setCardData] = useState({});
  const { token } = useAuth();

  useEffect(() => {
    setCardData(data);
  }, [cardData]);

  const handleProjectDelete = async () => {
    try {
      const confirmDeletation = confirm("Are you sure want to delete this project?");
      if (!confirmDeletation) return;
      const res = await fetch(`${API_URL}/project/${cardData?._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });
      const data = await res.json();
      onDelete(data.project._id);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-4 rounded border border-slate-400 hover:border-violet-400 transition-all duration-200 max-w-80 hover:shadow-lg flex flex-col">
      <h1 className="text-xl capitalize font-semibold">{cardData.name}</h1>
      <p className="text-slate-700 my-2 flex-1">{cardData.description || "NO description available."}</p>

      <div className="flex items-center justify-between">
        <Link to={`/dashboard/projects/${data._id}`} className="text-violet-950 hover:underline font-bold text-sm">
          View Project
        </Link>
        <span
          className="text-red-950 hover:border-red-400 hover:bg-red-200 cursor-pointer border p-2 rounded"
          onClick={handleProjectDelete}>
          <FaTrash />
        </span>
      </div>
    </div>
  );
}

export default ProjectCard;
