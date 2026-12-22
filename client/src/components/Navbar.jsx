import { useState, useEffect, useCallback, useRef } from "react";
import { FaBars, FaTimes, FaBell, FaCheckDouble, FaMoon, FaSun } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Link, useLocation } from "react-router-dom";
import { API_URL } from "../constants";

function Navbar() {
  const { token, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const notificationRef = useRef(null);
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const isDark = theme === "dark";
  const avatar = `/avatar/${user?.avatar || "avatar1.svg"}`;
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const fetchNotifications = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingNotifications(true);

      const response = await fetch(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch notifications.");
      }

      setNotifications(data.notifications || []);
    } catch (error) {
      console.error("Notification fetch error:", error.message);
    } finally {
      setLoadingNotifications(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      return;
    }

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [token, fetchNotifications]);

  useEffect(() => {
    setMenuOpen(false);
    setNotificationOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationOpen(false);
      }

      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleNotificationClick = async (notification) => {
    if (notification.isRead) return;

    try {
      const response = await fetch(`${API_URL}/notifications/${notification._id}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update notification.");
      }

      setNotifications((prev) =>
        prev.map((item) => (item._id === notification._id ? { ...item, isRead: true } : item)),
      );
    } catch (error) {
      console.error("Notification update error:", error.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const response = await fetch(`${API_URL}/notifications/read-all`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update notifications.");
      }

      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    } catch (error) {
      console.error("Mark all read error:", error.message);
    }
  };

  const iconButtonClass = `relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
    isDark ? "text-gray-300 hover:bg-gray-800 hover:text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
  }`;

  const textClass = isDark ? "text-gray-300" : "text-gray-700";

  const renderThemeButton = () => (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={iconButtonClass}>
      {isDark ? <FaSun size={18} className="text-yellow-400" /> : <FaMoon size={18} />}
    </button>
  );

  const renderNotifications = () => (
    <>
      <div
        className={`flex items-center justify-between border-b p-4 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
        <h3 className={isDark ? "font-semibold text-white" : "font-semibold text-gray-800"}>Notifications</h3>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1 text-xs text-violet-500 hover:text-violet-400">
            <FaCheckDouble />
            Mark all read
          </button>
        )}
      </div>

      <div className="max-h-80 overflow-y-auto">
        {loadingNotifications && notifications.length === 0 ? (
          <p className="p-5 text-center text-sm text-gray-500">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="p-5 text-center text-sm text-gray-500">No notifications yet.</p>
        ) : (
          notifications.map((notification) => (
            <button
              key={notification._id}
              onClick={() => handleNotificationClick(notification)}
              className={`w-full border-b p-4 text-left transition ${
                isDark ? "border-gray-700 hover:bg-gray-700" : "border-gray-100 hover:bg-gray-50"
              } ${!notification.isRead ? (isDark ? "bg-violet-950/40" : "bg-violet-50/70") : ""}`}>
              <div className="flex items-start gap-2">
                {!notification.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-600" />}

                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-800"}`}>
                    {notification.title}
                  </p>

                  <p className={`mt-1 break-words text-xs leading-5 ${isDark ? "text-gray-300" : "text-gray-600"}`}>
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">{new Date(notification.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </>
  );

  return (
    <nav
      className={`sticky top-0 z-50 h-16 border-b backdrop-blur-md transition-colors ${
        isDark ? "border-gray-800 bg-gray-900/95" : "border-gray-200 bg-white/95"
      }`}>
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="shrink-0 text-xl font-bold tracking-tight">
          <span className={isDark ? "text-white" : "text-gray-900"}>Project</span>
          <span className="text-violet-600">Flow</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            to="/"
            className={`text-sm font-medium transition hover:text-violet-500 ${
              location.pathname === "/" ? "text-violet-600" : textClass
            }`}>
            Home
          </Link>

          {token && (
            <Link
              to="/dashboard"
              className={`text-sm font-medium transition hover:text-violet-500 ${
                location.pathname.startsWith("/dashboard") ? "text-violet-600" : textClass
              }`}>
              Dashboard
            </Link>
          )}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 md:flex">
          {token ? (
            <>
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => {
                    setNotificationOpen((prev) => !prev);
                    setMenuOpen(false);
                  }}
                  className={iconButtonClass}
                  aria-label="Notifications"
                  aria-expanded={notificationOpen}>
                  <FaBell size={19} />

                  {unreadCount > 0 && (
                    <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-semibold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div
                    className={`absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border shadow-xl ${
                      isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"
                    }`}>
                    {renderNotifications()}
                  </div>
                )}
              </div>

              {renderThemeButton()}

              <Link
                to="/dashboard/profile"
                title="My Profile"
                className={`ml-2 flex items-center gap-2 rounded-xl border px-3 py-1.5 transition ${
                  isDark ? "border-gray-700 hover:bg-gray-800" : "border-gray-200 hover:bg-gray-50"
                }`}>
                <img
                  src={avatar}
                  alt="Profile"
                  className="h-8 w-8 rounded-full border border-violet-300 object-cover"
                />

                <span className={`max-w-28 truncate text-sm font-medium capitalize ${textClass}`}>{user?.name}</span>
              </Link>
            </>
          ) : (
            <>
              {renderThemeButton()}

              <Link to="/login" className="btn-primary ml-2">
                Login
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1 md:hidden">
          {token && (
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => {
                  setNotificationOpen((prev) => !prev);
                  setMenuOpen(false);
                }}
                className={iconButtonClass}
                aria-label="Notifications">
                <FaBell size={19} />

                {unreadCount > 0 && (
                  <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div
                  className={`absolute right-0 top-12 z-50 w-[calc(100vw-24px)] max-w-80 overflow-hidden rounded-xl border shadow-xl ${
                    isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"
                  }`}>
                  {renderNotifications()}
                </div>
              )}
            </div>
          )}

          {renderThemeButton()}

          <div ref={menuRef}>
            <button
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setNotificationOpen(false);
              }}
              className={iconButtonClass}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}>
              {menuOpen ? <FaTimes size={21} /> : <FaBars size={21} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          ref={menuRef}
          className={`absolute right-3 top-full z-50 w-60 rounded-xl border p-4 shadow-xl md:hidden ${
            isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"
          }`}>
          <div className="flex flex-col gap-4">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className={`text-sm font-medium hover:text-violet-500 ${textClass}`}>
              Home
            </Link>

            {token && (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className={`text-sm font-medium hover:text-violet-500 ${textClass}`}>
                  Dashboard
                </Link>

                <Link
                  to="/dashboard/projects"
                  onClick={() => setMenuOpen(false)}
                  className={`text-sm font-medium hover:text-violet-500 ${textClass}`}>
                  Projects
                </Link>

                <Link
                  to="/dashboard/profile"
                  onClick={() => setMenuOpen(false)}
                  className={`text-sm font-medium hover:text-violet-500 ${textClass}`}>
                  My Profile
                </Link>

                <div
                  className={`flex items-center gap-3 border-t pt-3 ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                  <img
                    src={avatar}
                    alt="Profile"
                    className="h-9 w-9 rounded-full border border-violet-300 object-cover"
                  />
                  <span className={`truncate text-sm font-medium capitalize ${textClass}`}>{user?.name}</span>
                </div>
              </>
            )}

            {!token && (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className={`text-sm font-medium hover:text-violet-500 ${textClass}`}>
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
