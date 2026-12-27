import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { API_URL } from "../../constants";

import DashboardAnalytics from "../../components/dashboard/DashboardAnalytics";
import ProjectPerformance from "../../components/dashboard/ProjectPerformance";
import RecentNotifications from "../../components/dashboard/RecentNotifications";
import DueDateReminders from "../../components/dashboard/DueDateReminders";
import RecentTasks from "../../components/dashboard/RecentTasks";
import DashboardStats from "../../components/dashboard/DashboardStats";
import WeeklyProductivity from "../../components/dashboard/WeeklyProductivity";
import ProductivityHeatmap from "../../components/dashboard/ProductivityHeatmap";

function Dashboard() {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";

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
        headers: { Authorization: `Bearer ${token}` },
      });

      const projectData = await projectRes.json();

      if (!projectRes.ok) {
        throw new Error(projectData.message || "Failed to fetch projects");
      }

      setProjects(projectData);

      const taskResponses = await Promise.all(
        projectData.map(async (project) => {
          const res = await fetch(`${API_URL}/tasks/project/${project._id}`, {
            headers: { Authorization: `Bearer ${token}` },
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
        headers: { Authorization: `Bearer ${token}` },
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

  const recentProjects = [...projects].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);

  const recentTasks = [...tasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  const recentNotifications = [...notifications]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  // Due date reminders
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
    .map((task) => {
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      let reminderStatus = "Upcoming";

      if (dueDate < today) {
        reminderStatus = "Overdue";
      } else if (dueDate.getTime() === today.getTime()) {
        reminderStatus = "Due Today";
      } else if (dueDate.getTime() === tomorrow.getTime()) {
        reminderStatus = "Due Tomorrow";
      }

      return { ...task, reminderStatus };
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  if (loading) {
    return (
      <div className={`flex min-h-64 items-center justify-center px-4 ${isDark ? "text-white" : ""}`}>
        <p className="text-center text-xl font-bold text-violet-600">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className={`min-w-0 space-y-7 p-4 sm:p-5 lg:p-6 xl:space-y-8 ${isDark ? "text-gray-100" : "text-gray-900"}`}>
      {/* Welcome */}
      <div>
        <h1 className="break-words text-xl font-bold capitalize sm:text-2xl">Welcome back, {user?.name}! 👋</h1>

        <p className={`mt-1 text-sm sm:text-base ${isDark ? "text-gray-400" : "text-slate-500"}`}>
          Here's what's happening with your projects.
        </p>
      </div>

      {/* Dashboard Statistics */}
      <DashboardStats projects={projects} tasks={tasks} isDark={isDark} />

      {/* Weekly Productivity */}
      <WeeklyProductivity isDark={isDark} />

      {/* 30-Day Productivity Heatmap */}
      <ProductivityHeatmap isDark={isDark} />

      {/* Recent Notifications */}
      <RecentNotifications notifications={recentNotifications} unreadCount={unreadNotifications} isDark={isDark} />

      {/* Dashboard Analytics */}
      <DashboardAnalytics tasks={tasks} isDark={isDark} />

      {/* Due Date Reminders */}
      <DueDateReminders reminders={reminderTasks} isDark={isDark} />

      {/* Project Performance */}
      <ProjectPerformance projects={recentProjects} tasks={tasks} isDark={isDark} />

      {/* Recent Tasks */}
      <RecentTasks tasks={recentTasks} isDark={isDark} />
    </div>
  );
}

export default Dashboard;
