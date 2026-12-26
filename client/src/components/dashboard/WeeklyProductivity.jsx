import { useEffect, useState } from "react";
import { FaChartBar, FaCheckCircle, FaPlusCircle, FaTrophy } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../constants";

function WeeklyProductivity({ isDark }) {
  const { token } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWeeklyAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/tasks/weekly-analytics`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load weekly analytics");
        }

        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchWeeklyAnalytics();
  }, [token]);

  const panelClass = isDark ? "border-gray-700 bg-gray-800" : "border-slate-200 bg-white";

  const mutedClass = isDark ? "text-gray-400" : "text-slate-500";

  const formatDate = (dateString) => {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
    });
  };

  const formatFullDate = (dateString) => {
    if (!dateString) return "No activity yet";

    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
    });
  };

  if (loading) {
    return (
      <section className={`rounded-xl border p-6 ${panelClass}`}>
        <p className={`text-center text-sm ${mutedClass}`}>Loading weekly productivity...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className={`rounded-xl border p-6 ${panelClass}`}>
        <p className="text-center text-sm text-red-500">{error}</p>
      </section>
    );
  }

  if (!data) return null;

  const { days = [], summary = {} } = data;

  const maxValue = Math.max(1, ...days.flatMap((day) => [day.created, day.completed]));

  const stats = [
    {
      title: "Tasks Created",
      value: summary.totalCreated || 0,
      icon: <FaPlusCircle />,
      color: "text-blue-500",
      bg: isDark ? "bg-blue-950" : "bg-blue-100",
    },
    {
      title: "Tasks Completed",
      value: summary.totalCompleted || 0,
      icon: <FaCheckCircle />,
      color: "text-emerald-500",
      bg: isDark ? "bg-emerald-950" : "bg-emerald-100",
    },
    {
      title: "Daily Average",
      value: summary.dailyAverage ?? 0,
      icon: <FaChartBar />,
      color: "text-violet-500",
      bg: isDark ? "bg-violet-950" : "bg-violet-100",
    },
    {
      title: "Active Days",
      value: summary.activeDays || 0,
      icon: <FaTrophy />,
      color: "text-amber-500",
      bg: isDark ? "bg-amber-950" : "bg-amber-100",
    },
  ];

  return (
    <section className="min-w-0 space-y-4">
      <div>
        <h2 className="text-lg font-bold sm:text-xl">Weekly Productivity</h2>
        <p className={`mt-1 text-sm ${mutedClass}`}>Your task activity over the last 7 days.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className={`flex min-w-0 items-center gap-3 rounded-xl border p-4 shadow-sm ${panelClass}`}>
            <div className={`shrink-0 rounded-lg p-3 text-lg ${stat.bg} ${stat.color}`}>{stat.icon}</div>

            <div className="min-w-0">
              <p className={`text-xs sm:text-sm ${mutedClass}`}>{stat.title}</p>
              <h3 className="text-xl font-bold sm:text-2xl">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Weekly Chart */}
      <div className={`rounded-xl border p-4 shadow-sm sm:p-6 ${panelClass}`}>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold">Task Activity</h3>
            <p className={`mt-1 text-xs ${mutedClass}`}>Created vs completed tasks</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
              Created
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
              Completed
            </span>
          </div>
        </div>

        <div className="flex h-52 items-end justify-between gap-2 border-b border-dashed border-gray-300 pb-2 dark:border-gray-600 sm:gap-4">
          {days.map((day) => (
            <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <div className="flex h-full w-full items-end justify-center gap-1">
                <div
                  title={`Created: ${day.created}`}
                  className="w-1/3 max-w-7 rounded-t-md bg-blue-500 transition-all duration-300"
                  style={{
                    height: `${day.created > 0 ? Math.max((day.created / maxValue) * 100, 4) : 0}%`,
                  }}
                />

                <div
                  title={`Completed: ${day.completed}`}
                  className="w-1/3 max-w-7 rounded-t-md bg-emerald-500 transition-all duration-300"
                  style={{
                    height: `${day.completed > 0 ? Math.max((day.completed / maxValue) * 100, 4) : 0}%`,
                  }}
                />
              </div>

              <span className={`whitespace-nowrap text-[10px] sm:text-xs ${mutedClass}`}>{formatDate(day.date)}</span>
            </div>
          ))}
        </div>

        {days.every((day) => day.created === 0 && day.completed === 0) && (
          <p className={`mt-5 text-center text-sm ${mutedClass}`}>No task activity recorded during the last 7 days.</p>
        )}
      </div>

      {/* Most Productive Day */}
      <div
        className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${panelClass}`}>
        <div className="flex items-center gap-3">
          <div className={`rounded-lg p-3 ${isDark ? "bg-amber-950" : "bg-amber-100"} text-amber-500`}>
            <FaTrophy className="text-xl" />
          </div>

          <div>
            <h3 className="font-semibold">Most Productive Day</h3>
            <p className={`text-sm ${mutedClass}`}>Based on completed tasks</p>
          </div>
        </div>

        <div className="sm:text-right">
          <p className="font-bold text-amber-500">{formatFullDate(summary.mostProductiveDay)}</p>
          <p className={`text-xs ${mutedClass}`}>
            {summary.mostProductiveDay
              ? `${days.find((day) => day.date === summary.mostProductiveDay)?.completed || 0} tasks completed`
              : "Keep going to build your streak!"}
          </p>
        </div>
      </div>
    </section>
  );
}

export default WeeklyProductivity;
