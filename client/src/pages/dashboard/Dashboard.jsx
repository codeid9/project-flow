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
    <div className="border border-slate-200 rounded-xl p-5 shadow-sm">
      <h3 className="font-bold text-lg mb-5">{title}</h3>

      {total > 0 ? (
        <div className="space-y-5">
          {items.map((item) => {
            const percentage = Math.round((item.count / total) * 100);

            return (
              <div key={item.label}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${item.color}`} />
                    <span className="text-sm text-slate-600">{item.label}</span>
                  </div>

                  <span className="text-sm font-semibold">
                    {item.count} ({percentage}%)
                  </span>
                </div>

                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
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
        <p className="text-sm text-slate-500 text-center py-8">No task data available yet.</p>
      )}

      <p className="text-xs text-slate-400 mt-5">Total Tasks: {total}</p>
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

      // Fetch Notifications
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

  // Notification Data
  const recentNotifications = [...notifications]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  // Task Status Chart Data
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

  // Task Priority Chart Data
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
      <div className="flex justify-center items-center min-h-64">
        <p className="text-violet-600 font-bold text-xl">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold capitalize">Welcome back, {user?.name}! 👋</h1>
        <p className="text-slate-500 mt-1">Here's what's happening with your projects.</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.title} className="border border-slate-200 rounded-xl p-5 flex items-center gap-4 shadow-sm">
            <div className={`${stat.bg} ${stat.color} p-4 rounded-lg text-xl`}>{stat.icon}</div>

            <div>
              <p className="text-slate-500 text-sm">{stat.title}</p>
              <h2 className="text-2xl font-bold">{stat.value}</h2>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Notifications */}
      <section>
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <FaBell className="text-violet-600" />
            <h2 className="text-xl font-bold">Recent Notifications</h2>
          </div>

          <span className="text-sm font-semibold text-violet-600">{unreadNotifications} Unread</span>
        </div>

        {recentNotifications.length > 0 ? (
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
            {recentNotifications.map((notification) => (
              <div
                key={notification._id}
                className={`p-4 flex items-start gap-3 ${!notification.isRead ? "bg-violet-50/60" : "bg-white"}`}>
                <div className="bg-violet-100 text-violet-600 p-3 rounded-lg">
                  <FaBell />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{notification.title}</h3>

                    {!notification.isRead && (
                      <span className="text-xs bg-violet-100 text-violet-700 px-2 py-1 rounded-full">Unread</span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 mt-1">{notification.message}</p>

                  <p className="text-xs text-slate-400 mt-2">{new Date(notification.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 border rounded-xl p-6 text-center">No notifications yet.</p>
        )}
      </section>

      {/* Dashboard Charts */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <FaChartBar className="text-violet-600" />
          <h2 className="text-xl font-bold">Task Analytics</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartCard title="Tasks by Status" items={statusChartItems} total={tasks.length} />

          <ChartCard title="Tasks by Priority" items={priorityChartItems} total={tasks.length} />
        </div>
      </section>

      {/* Due Date Reminders */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <FaCalendar className="text-violet-600" />
          <h2 className="text-xl font-bold">Due Date Reminders</h2>
        </div>

        {reminderTasks.length > 0 ? (
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
            {reminderTasks.map((task) => {
              const reminder = getReminderStatus(task.dueDate);

              return (
                <div key={task._id} className="p-4 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <h3 className="font-semibold">{task.title}</h3>

                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                      <FaCalendar />
                      {new Date(task.dueDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {reminder.label === "Overdue" && <FaExclamationTriangle className="text-rose-600" />}

                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${reminder.style}`}>
                      {reminder.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-slate-500 border rounded-xl p-6 text-center">
            No upcoming deadlines. You're all caught up!
          </p>
        )}
      </section>

      {/* Recent Projects */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Recent Projects</h2>

          <Link to="/dashboard/projects" className="text-violet-600 flex items-center gap-2 text-sm font-semibold">
            View All <FaArrowRight />
          </Link>
        </div>

        {recentProjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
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
                  className="border border-slate-200 rounded-xl p-4 hover:border-violet-400 hover:shadow-md transition">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-violet-100 text-violet-600 p-3 rounded-lg">
                      <FaFolder />
                    </div>

                    <h3 className="font-semibold capitalize line-clamp-1">{project.name}</h3>
                  </div>

                  <p className="text-sm text-slate-500 line-clamp-2">
                    {project.description || "No description available"}
                  </p>

                  {/* Project Progress */}
                  <div className="mt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">Progress</span>
                      <span className="font-semibold text-violet-600">{progress}%</span>
                    </div>

                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-violet-600 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <p className="text-xs text-slate-500 mt-2">
                      {completed} of {projectTasks.length} tasks completed
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-slate-500 border rounded-xl p-6 text-center">No projects created yet.</p>
        )}
      </section>

      {/* Recent Tasks */}
      <section>
        <h2 className="text-xl font-bold mb-4">Recent Tasks</h2>

        {recentTasks.length > 0 ? (
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-200">
            {recentTasks.map((task) => (
              <div key={task._id} className="p-4 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h3 className="font-semibold">{task.title}</h3>
                  <p className="text-sm text-slate-500 capitalize mt-1">{task.status}</p>
                </div>

                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full capitalize ${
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
          <p className="text-slate-500 border rounded-xl p-6 text-center">No tasks created yet.</p>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
