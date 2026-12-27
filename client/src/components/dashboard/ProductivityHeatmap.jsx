import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../constants";
import { FaFire, FaCheckCircle, FaCalendarCheck } from "react-icons/fa";

function ProductivityHeatmap({ isDark }) {
  const { token } = useAuth();

  const [days, setDays] = useState([]);
  const [summary, setSummary] = useState({
    totalCompleted: 0,
    activeDays: 0,
    maxCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProductivity = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API_URL}/tasks/monthly-productivity`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch productivity");
        }

        setDays(data.days || []);
        setSummary(data.summary || {});
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchProductivity();
  }, [token]);

  const getLevel = (count) => {
    if (count === 0) return isDark ? "bg-gray-700" : "bg-slate-100";
    if (count <= 2) return "bg-emerald-300";
    if (count <= 4) return "bg-emerald-500";
    return "bg-emerald-700";
  };

  const formatDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const panelClass = isDark
    ? "border-gray-700 bg-gray-800"
    : "border-slate-200 bg-white";

  const mutedClass = isDark ? "text-gray-400" : "text-slate-500";

  if (loading) {
    return (
      <div className={`rounded-2xl border p-6 ${panelClass}`}>
        <p className={`text-sm ${mutedClass}`}>Loading productivity heatmap...</p>
      </div>
    );
  }

  return (
    <section className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${panelClass}`}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <FaFire className="text-orange-500" />
            Productivity Heatmap
          </h2>
          <p className={`mt-1 text-sm ${mutedClass}`}>
            Your task completion activity over the last 30 days.
          </p>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          isDark ? "bg-gray-700 text-gray-300" : "bg-slate-100 text-slate-600"
        }`}>
          Last 30 Days
        </span>
      </div>

      {error ? (
        <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
          {error}
        </p>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className={`rounded-xl p-4 ${isDark ? "bg-gray-700/60" : "bg-slate-50"}`}>
              <div className="mb-2 flex items-center gap-2 text-emerald-500">
                <FaCheckCircle />
                <span className="text-xs font-medium">Tasks Completed</span>
              </div>
              <p className="text-2xl font-bold">{summary.totalCompleted || 0}</p>
            </div>

            <div className={`rounded-xl p-4 ${isDark ? "bg-gray-700/60" : "bg-slate-50"}`}>
              <div className="mb-2 flex items-center gap-2 text-blue-500">
                <FaCalendarCheck />
                <span className="text-xs font-medium">Active Days</span>
              </div>
              <p className="text-2xl font-bold">{summary.activeDays || 0}</p>
            </div>

            <div className={`rounded-xl p-4 ${isDark ? "bg-gray-700/60" : "bg-slate-50"}`}>
              <div className="mb-2 flex items-center gap-2 text-orange-500">
                <FaFire />
                <span className="text-xs font-medium">Best Day Activity</span>
              </div>
              <p className="text-2xl font-bold">{summary.maxCount || 0}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {days.map((day) => (
              <div
                key={day.date}
                title={`${formatDate(day.date)}: ${day.completed} tasks completed`}
                className={`h-7 w-7 rounded-md transition-transform hover:scale-125 ${getLevel(day.completed)}`}
              />
            ))}
          </div>

          <div className={`mt-4 flex flex-wrap items-center justify-between gap-3 text-xs ${mutedClass}`}>
            <span>Each square represents one day</span>

            <div className="flex items-center gap-2">
              <span>Less</span>
              <div className={`h-3 w-3 rounded-sm ${isDark ? "bg-gray-700" : "bg-slate-100"}`} />
              <div className="h-3 w-3 rounded-sm bg-emerald-300" />
              <div className="h-3 w-3 rounded-sm bg-emerald-500" />
              <div className="h-3 w-3 rounded-sm bg-emerald-700" />
              <span>More</span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default ProductivityHeatmap;
