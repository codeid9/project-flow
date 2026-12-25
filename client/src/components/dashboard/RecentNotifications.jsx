import { FaBell } from "react-icons/fa";

function RecentNotifications({ notifications, unreadCount, isDark }) {
  const panelClass = isDark ? "border-gray-700 bg-gray-800" : "border-slate-200 bg-white";

  const mutedClass = isDark ? "text-gray-400" : "text-slate-500";
  const dividerClass = isDark ? "divide-gray-700" : "divide-slate-200";

  return (
    <section className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FaBell className="shrink-0 text-violet-600" />
          <h2 className="text-lg font-bold sm:text-xl">Recent Notifications</h2>
        </div>

        <span className="text-sm font-semibold text-violet-500">{unreadCount} Unread</span>
      </div>

      {notifications.length > 0 ? (
        <div className={`divide-y overflow-hidden rounded-xl border ${panelClass} ${dividerClass}`}>
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`flex min-w-0 items-start gap-3 p-3 sm:p-4 ${
                !notification.isRead ? (isDark ? "bg-violet-950/40" : "bg-violet-50/60") : ""
              }`}>
              <div className="shrink-0 rounded-lg bg-violet-100 p-3 text-violet-600">
                <FaBell />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="break-words font-semibold">{notification.title}</h3>

                  {!notification.isRead && (
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        isDark ? "bg-violet-900 text-violet-200" : "bg-violet-100 text-violet-700"
                      }`}>
                      Unread
                    </span>
                  )}
                </div>

                <p className={`mt-1 break-words text-sm ${mutedClass}`}>{notification.message}</p>

                <p className="mt-2 text-xs text-slate-400">{new Date(notification.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className={`rounded-xl border p-6 text-center ${panelClass} ${mutedClass}`}>No notifications yet.</p>
      )}
    </section>
  );
}

export default RecentNotifications;
