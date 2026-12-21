import { useState, useEffect, useCallback, useRef } from "react";
import { FaBars, FaTimes, FaBell, FaCheckDouble } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { API_URL } from "../constants";

function Navbar() {
  const { token, user } = useAuth();
  const location = useLocation();
  const notificationRef = useRef(null);
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const avatar = `/avatar/${user?.avatar || "avatar1.svg"}`;

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  const fetchNotifications = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingNotifications(true);

      const response = await fetch(`${API_URL}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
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

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setNotificationOpen(false);
  }, [location.pathname]);

  // Close dropdown when clicking outside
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
        headers: {
          Authorization: `Bearer ${token}`,
        },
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
        headers: {
          Authorization: `Bearer ${token}`,
        },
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

  const toggleNotifications = () => {
    setNotificationOpen((prev) => !prev);
    setMenuOpen(false);
  };

  const renderNotifications = () => (
    <>
      <div className="flex items-center justify-between border-b p-4">
        <h3 className="font-semibold text-gray-800">Notifications</h3>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1 text-xs text-violet-600 hover:text-violet-800">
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
              className={`w-full border-b p-4 text-left transition hover:bg-gray-50 ${
                !notification.isRead ? "bg-violet-50/70" : ""
              }`}>
              <div className="flex items-start gap-2">
                {!notification.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet-600" />}

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-800">{notification.title}</p>

                  <p className="mt-1 break-words text-xs leading-5 text-gray-600">{notification.message}</p>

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
    <nav className="sticky top-0 z-50 h-16 border-b border-gray-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <h1 className="shrink-0 text-xl font-bold">
          <Link to="/">
            Project <span className="text-violet-600">Flow</span>
          </Link>
        </h1>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-6 md:flex">
          <Link to="/" className="text-sm font-medium text-gray-700 hover:text-violet-600">
            Home
          </Link>

          {token && (
            <>
              <Link to="/dashboard" className="btn-primary">
                Dashboard
              </Link>

              {/* Desktop Notifications */}
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={toggleNotifications}
                  className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100"
                  aria-label="Notifications"
                  aria-expanded={notificationOpen}>
                  <FaBell size={20} />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-semibold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
                    {renderNotifications()}
                  </div>
                )}
              </div>

              <Link to="/dashboard/profile" className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-gray-50">
                <img
                  src={avatar}
                  alt="Profile avatar"
                  className="h-9 w-9 rounded-full border border-violet-200 object-cover"
                />

                <span className="text-sm font-medium capitalize text-gray-700">{user?.name}</span>
              </Link>
            </>
          )}

          {!token && (
            <Link to="/login" className="btn-primary">
              Login
            </Link>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          {token && (
            <div className="relative" ref={notificationRef}>
              <button
                onClick={toggleNotifications}
                className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100"
                aria-label="Notifications"
                aria-expanded={notificationOpen}>
                <FaBell size={20} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="absolute right-0 top-12 z-50 w-[calc(100vw-24px)] max-w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
                  {renderNotifications()}
                </div>
              )}
            </div>
          )}

          <div ref={menuRef}>
            <button
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setNotificationOpen(false);
              }}
              className="rounded-lg p-2 text-gray-700 hover:bg-gray-100"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}>
              {menuOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          ref={menuRef}
          className="absolute right-3 top-full z-50 w-56 rounded-xl border border-gray-200 bg-white p-4 shadow-xl md:hidden">
          <div className="flex flex-col gap-4">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium text-gray-700 hover:text-violet-600">
              Home
            </Link>

            {token && (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-gray-700 hover:text-violet-600">
                  Dashboard
                </Link>

                <Link
                  to="/dashboard/projects"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-gray-700 hover:text-violet-600">
                  Projects
                </Link>

                <Link
                  to="/dashboard/profile"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-gray-700 hover:text-violet-600">
                  Profile
                </Link>
              </>
            )}

            {!token && (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-gray-700 hover:text-violet-600">
                Login
              </Link>
            )}

            {token && user && (
              <div className="flex items-center gap-3 border-t pt-3">
                <img
                  src={avatar}
                  alt="Profile avatar"
                  className="h-10 w-10 rounded-full border border-violet-200 object-cover"
                />

                <span className="text-sm font-medium capitalize text-gray-700">{user.name}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
