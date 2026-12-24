import { useEffect, useMemo, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaCalendarAlt } from "react-icons/fa";
import { API_URL } from "../../constants";
import { useAuth } from "../../context/AuthContext";

const priorityColors = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-emerald-500",
};

const statusLabels = {
  todo: "Todo",
  "in-progress": "In Progress",
  done: "Done",
};

function Calendar() {
  const { token } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    const fetchCalendarTasks = async () => {
      try {
        setLoading(true);

        const res = await fetch(`${API_URL}/tasks/calendar`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch calendar tasks");
        }

        setTasks(data.tasks || []);
      } catch (error) {
        console.error("Calendar error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchCalendarTasks();
  }, [token]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  }, [year, month]);

  const getDateKey = (date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const tasksByDate = useMemo(() => {
    const grouped = {};

    tasks.forEach((task) => {
      if (!task.dueDate) return;

      const key = getDateKey(task.dueDate);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(task);
    });

    return grouped;
  }, [tasks]);

  const selectedTasks = tasksByDate[getDateKey(selectedDate)] || [];

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  const isToday = (day) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  const isSelected = (day) => {
    return day === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear();
  };

  return (
    <div className="p-4 sm:p-6 text-gray-900 dark:text-gray-100">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FaCalendarAlt className="text-violet-600" />
            Calendar
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your tasks by due date.</p>
        </div>

        <button
          onClick={() => {
            const today = new Date();
            setCurrentDate(today);
            setSelectedDate(today);
          }}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700">
          Today
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-3 sm:p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">
            {currentDate.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </h2>

          <div className="flex gap-2">
            <button
              onClick={() => changeMonth(-1)}
              className="rounded-lg border border-gray-200 p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
              aria-label="Previous month">
              <FaChevronLeft size={13} />
            </button>
            <button
              onClick={() => changeMonth(1)}
              className="rounded-lg border border-gray-200 p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
              aria-label="Next month">
              <FaChevronRight size={13} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-l border-t border-gray-200 dark:border-gray-700">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="border-r border-b border-gray-200 py-2 text-center text-xs font-semibold text-gray-500 dark:border-gray-700 sm:text-sm">
              {day}
            </div>
          ))}

          {calendarDays.map((day, index) => {
            const key = day ? getDateKey(new Date(year, month, day)) : null;
            const dayTasks = key ? tasksByDate[key] || [] : [];

            return (
              <button
                key={index}
                disabled={!day}
                onClick={() => setSelectedDate(new Date(year, month, day))}
                className={`
                  min-h-20 sm:min-h-28 border-r border-b border-gray-200 p-1 sm:p-2
                  text-left transition-colors dark:border-gray-700
                  ${!day ? "bg-gray-50 dark:bg-gray-950" : "hover:bg-violet-50 dark:hover:bg-gray-800"}
                  ${day && isSelected(day) ? "bg-violet-50 ring-2 ring-inset ring-violet-500 dark:bg-violet-500/10" : ""}
                `}>
                {day && (
                  <>
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium sm:text-sm ${
                        isToday(day) ? "bg-violet-600 text-white" : "text-gray-700 dark:text-gray-300"
                      }`}>
                      {day}
                    </span>

                    <div className="mt-1 space-y-1">
                      {dayTasks.slice(0, 2).map((task) => (
                        <div
                          key={task._id}
                          className={`truncate rounded px-1 py-0.5 text-[9px] text-white sm:text-xs ${
                            priorityColors[task.priority] || "bg-gray-500"
                          }`}
                          title={task.title}>
                          {task.title}
                        </div>
                      ))}

                      {dayTasks.length > 2 && (
                        <p className="text-[9px] text-violet-600 dark:text-violet-400 sm:text-xs">
                          +{dayTasks.length - 2} more
                        </p>
                      )}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-600 dark:text-gray-400">
          {Object.entries(priorityColors).map(([priority, color]) => (
            <div key={priority} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
              <span className="capitalize">{priority} priority</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="mb-4 font-semibold">
          Tasks for{" "}
          {selectedDate.toLocaleDateString("en-US", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          <span className="ml-2 text-sm font-normal text-gray-500">({selectedTasks.length})</span>
        </h2>

        {loading ? (
          <p className="py-5 text-center text-sm text-gray-500">Loading tasks...</p>
        ) : selectedTasks.length === 0 ? (
          <p className="py-5 text-center text-sm text-gray-500">No tasks due on this date.</p>
        ) : (
          <div className="space-y-3">
            {selectedTasks.map((task) => (
              <div
                key={task._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                <div>
                  <p className="font-medium">{task.title}</p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {task.project?.name || "Project"} · {statusLabels[task.status] || task.status}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium text-white ${
                    priorityColors[task.priority] || "bg-gray-500"
                  }`}>
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Calendar;
