import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../constants";
import {
  FaFolder,
  FaTasks,
  FaCheckCircle,
  FaClock,
  FaArrowRight,
  FaCalendar,
  FaExclamationTriangle,
  FaChartBar,
  FaBell,
} from "react-icons/fa";

// Reusable chart component
function ChartCard({ title, items, total }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 p-4 shadow-sm sm:p-5">
      <h3 className="mb-5 text-lg font-bold">{title}</h3>

      {total > 0 ? (
        <div className="space-y-5">
          {items.map((item) => {
            const percentage = Math.round((item.count / total) * 100);

            return (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={`h-3 w-3 shrink-0 rounded-full ${item.color}`} />
                    <span className="text-sm text-slate-600">{item.label}</span>
                  </div>

                  <span className="shrink-0 text-sm font-semibold">
                    {item.count} ({percentage}%)
                  </span>
                </div>

                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-slate-500">No task data available yet.</p>
      )}

      <p className="mt-5 text-xs text-slate-400">Total Tasks: {total}</p>
    </div>
  );
}

function Dashboard() {
  const { user, token } = useAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const projectRes = await fetch(`${API_URL}/project/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const projectData = await projectRes.json();

      if (!projectRes.ok) {
        throw new Error(projectData.message || "Failed to fetch projects");
      }

      setProjects(projectData);

      const taskResponses = await Promise.all(
        projectData.map(async (project) => {
          const res = await fetch(`${API_URL}/tasks/project/${project._id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.message || "Failed to fetch tasks");
          }

          return Array.isArray(data) ? data : data.tasks || [];
        }),
      );

      setTasks(taskResponses.flat());

      const notificationRes = await fetch(`${API_URL}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const notificationData = await notificationRes.json();

      if (notificationRes.ok) {
        setNotifications(notificationData.notifications || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const completedTasks = tasks.filter((task) => task.status === "done");
  const pendingTasks = tasks.filter((task) => task.status !== "done");

  const recentProjects = [...projects].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);

  const recentTasks = [...tasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  const recentNotifications = [...notifications]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  const statusChartItems = [
    {
      label: "To Do",
      count: tasks.filter((task) => task.status === "todo").length,
      color: "bg-slate-500",
    },
    {
      label: "In Progress",
      count: tasks.filter((task) => task.status === "in-progress").length,
      color: "bg-blue-500",
    },
    {
      label: "Completed",
      count: completedTasks.length,
      color: "bg-emerald-500",
    },
  ];

  const priorityChartItems = [
    {
      label: "High",
      count: tasks.filter((task) => task.priority === "high").length,
      color: "bg-rose-500",
    },
    {
      label: "Medium",
      count: tasks.filter((task) => task.priority === "medium").length,
      color: "bg-amber-500",
    },
    {
      label: "Low",
      count: tasks.filter((task) => task.priority === "low").length,
      color: "bg-emerald-500",
    },
  ];

  // Due Date Reminders
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const reminderTasks = tasks
    .filter((task) => {
      if (!task.dueDate || task.status === "done") return false;

      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      return dueDate <= nextWeek;
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const getReminderStatus = (dueDate) => {
    const date = new Date(dueDate);
    date.setHours(0, 0, 0, 0);

    if (date < today) {
      return {
        label: "Overdue",
        style: "bg-rose-100 text-rose-700",
      };
    }

    if (date.getTime() === today.getTime()) {
      return {
        label: "Due Today",
        style: "bg-amber-100 text-amber-700",
      };
    }

    if (date.getTime() === tomorrow.getTime()) {
      return {
        label: "Due Tomorrow",
        style: "bg-blue-100 text-blue-700",
      };
    }

    return {
      label: "Upcoming",
      style: "bg-emerald-100 text-emerald-700",
    };
  };

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      icon: <FaFolder />,
      color: "text-violet-600",
      bg: "bg-violet-100",
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: <FaTasks />,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Completed Tasks",
      value: completedTasks.length,
      icon: <FaCheckCircle />,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks.length,
      icon: <FaClock />,
      color: "text-amber-600",
      bg: "bg-amber-100",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center px-4">
        <p className="text-center text-xl font-bold text-violet-600">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-7 p-4 sm:p-5 lg:p-6 xl:space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="break-words text-xl font-bold capitalize sm:text-2xl">Welcome back, {user?.name}! 👋</h1>
        <p className="mt-1 text-sm text-slate-500 sm:text-base">Here's what's happening with your projects.</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 p-4 shadow-sm sm:gap-4 sm:p-5">
            <div className={`${stat.bg} ${stat.color} shrink-0 rounded-lg p-3 text-xl sm:p-4`}>{stat.icon}</div>

            <div className="min-w-0">
              <p className="text-sm text-slate-500">{stat.title}</p>
              <h2 className="text-2xl font-bold">{stat.value}</h2>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Notifications */}
      <section className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FaBell className="shrink-0 text-violet-600" />
            <h2 className="text-lg font-bold sm:text-xl">Recent Notifications</h2>
          </div>

          <span className="text-sm font-semibold text-violet-600">{unreadNotifications} Unread</span>
        </div>

        {recentNotifications.length > 0 ? (
          <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
            {recentNotifications.map((notification) => (
              <div
                key={notification._id}
                className={`flex min-w-0 items-start gap-3 p-3 sm:p-4 ${
                  !notification.isRead ? "bg-violet-50/60" : "bg-white"
                }`}>
                <div className="shrink-0 rounded-lg bg-violet-100 p-3 text-violet-600">
                  <FaBell />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words font-semibold">{notification.title}</h3>

                    {!notification.isRead && (
                      <span className="rounded-full bg-violet-100 px-2 py-1 text-xs text-violet-700">Unread</span>
                    )}
                  </div>

                  <p className="mt-1 break-words text-sm text-slate-600">{notification.message}</p>

                  <p className="mt-2 text-xs text-slate-400">{new Date(notification.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border p-6 text-center text-slate-500">No notifications yet.</p>
        )}
      </section>

      {/* Dashboard Charts */}
      <section className="min-w-0">
        <div className="mb-4 flex items-center gap-2">
          <FaChartBar className="text-violet-600" />
          <h2 className="text-lg font-bold sm:text-xl">Task Analytics</h2>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard title="Tasks by Status" items={statusChartItems} total={tasks.length} />

          <ChartCard title="Tasks by Priority" items={priorityChartItems} total={tasks.length} />
        </div>
      </section>

      {/* Due Date Reminders */}
      <section className="min-w-0">
        <div className="mb-4 flex items-center gap-2">
          <FaCalendar className="text-violet-600" />
          <h2 className="text-lg font-bold sm:text-xl">Due Date Reminders</h2>
        </div>

        {reminderTasks.length > 0 ? (
          <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
            {reminderTasks.map((task) => {
              const reminder = getReminderStatus(task.dueDate);

              return (
                <div key={task._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold">{task.title}</h3>

                    <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                      <FaCalendar className="shrink-0" />
                      {new Date(task.dueDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    {reminder.label === "Overdue" && <FaExclamationTriangle className="text-rose-600" />}

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${reminder.style}`}>
                      {reminder.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border p-6 text-center text-slate-500">
            No upcoming deadlines. You're all caught up!
          </p>
        )}
      </section>

      {/* Recent Projects */}
      <section className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold sm:text-xl">Recent Projects</h2>

          <Link to="/dashboard/projects" className="flex items-center gap-2 text-sm font-semibold text-violet-600">
            View All <FaArrowRight />
          </Link>
        </div>

        {recentProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {recentProjects.map((project) => {
              const projectTasks = tasks.filter(
                (task) => task.project === project._id || task.project?._id === project._id,
              );

              const completed = projectTasks.filter((task) => task.status === "done").length;

              const progress = projectTasks.length ? Math.round((completed / projectTasks.length) * 100) : 0;

              return (
                <Link
                  key={project._id}
                  to={`/dashboard/projects/${project._id}`}
                  className="min-w-0 rounded-xl border border-slate-200 p-4 transition hover:border-violet-400 hover:shadow-md">
                  <div className="mb-3 flex min-w-0 items-center gap-3">
                    <div className="shrink-0 rounded-lg bg-violet-100 p-3 text-violet-600">
                      <FaFolder />
                    </div>

                    <h3 className="line-clamp-1 min-w-0 font-semibold capitalize">{project.name}</h3>
                  </div>

                  <p className="line-clamp-2 break-words text-sm text-slate-500">
                    {project.description || "No description available"}
                  </p>

                  <div className="mt-4">
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-slate-600">Progress</span>
                      <span className="font-semibold text-violet-600">{progress}%</span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-violet-600 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      {completed} of {projectTasks.length} tasks completed
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border p-6 text-center text-slate-500">No projects created yet.</p>
        )}
      </section>

      {/* Recent Tasks */}
      <section className="min-w-0">
        <h2 className="mb-4 text-lg font-bold sm:text-xl">Recent Tasks</h2>

        {recentTasks.length > 0 ? (
          <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
            {recentTasks.map((task) => (
              <div key={task._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="break-words font-semibold">{task.title}</h3>
                  <p className="mt-1 text-sm capitalize text-slate-500">{task.status}</p>
                </div>

                <span
                  className={`self-start rounded-full px-3 py-1 text-xs font-semibold capitalize sm:self-center ${
                    task.priority === "high"
                      ? "bg-rose-100 text-rose-600"
                      : task.priority === "medium"
                        ? "bg-amber-100 text-amber-600"
                        : "bg-emerald-100 text-emerald-600"
                  }`}>
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border p-6 text-center text-slate-500">No tasks created yet.</p>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
