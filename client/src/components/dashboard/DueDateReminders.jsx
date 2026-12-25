import { FaCalendarAlt, FaExclamationCircle, FaClock, FaCheckCircle } from "react-icons/fa";

const DueDateReminders = ({ reminders, isDark }) => {
  const getStatusStyle = (status) => {
    switch (status) {
      case "Overdue":
        return "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400";
      case "Due Today":
        return "bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400";
      case "Due Tomorrow":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400";
      default:
        return "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400";
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <section
      className={`rounded-2xl border p-5 ${isDark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200"}`}>
      <div className="flex items-center gap-2 mb-5">
        <FaCalendarAlt className="text-indigo-500" />
        <h2 className="text-lg font-semibold">Due Date Reminders</h2>
      </div>

      {reminders.length === 0 ? (
        <div className="py-8 text-center">
          <FaCheckCircle className="mx-auto mb-3 text-3xl text-green-500" />
          <p className="text-sm text-gray-500">No upcoming deadlines. You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reminders.map((task) => (
            <div
              key={task._id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl p-4 ${
                isDark ? "bg-gray-800" : "bg-gray-50"
              }`}>
              <div className="min-w-0">
                <p className="font-medium truncate">{task.title}</p>
                <p className="mt-1 text-xs text-gray-500">{formatDate(task.dueDate)}</p>
              </div>

              <span
                className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(task.reminderStatus)}`}>
                {task.reminderStatus}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default DueDateReminders;
