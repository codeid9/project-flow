import { useEffect, useState } from "react";
import {
  FaHome,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaChartLine,
  FaFolderOpen,
  FaCalendarAlt,
  FaSun,
  FaMoon,
} from "react-icons/fa";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobileMenu, setIsMobileMenu] = useState(window.innerWidth < 768);

  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const location = useLocation();
  const isDark = theme === "dark";

  const navlinks = [
    { label: "Home", icon: <FaHome size={20} />, path: "/" },
    { label: "Dashboard", icon: <FaChartLine size={20} />, path: "/dashboard" },
    { label: "Projects", icon: <FaFolderOpen size={20} />, path: "/dashboard/projects" },
    { label: "Calendar", icon: <FaCalendarAlt size={20} />, path: "/dashboard/calendar" },
    { label: "Profile", icon: <FaUser size={20} />, path: "/dashboard/profile" },
  ];

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileMenu(mobile);
      setIsOpen(!mobile);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/dashboard") return location.pathname === "/dashboard";

    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <>
      {isMobileMenu && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open navigation menu"
          className="fixed top-4 left-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600 text-white shadow-lg transition-colors hover:bg-violet-700">
          <FaBars size={20} />
        </button>
      )}

      {isMobileMenu && isOpen && (
        <div onClick={() => setIsOpen(false)} className="fixed inset-0 z-40 bg-black/40 md:hidden" />
      )}

      <aside
        className={`
          fixed md:relative top-0 left-0 h-screen
          flex flex-col
          border-r border-gray-200 bg-white
          dark:border-gray-700 dark:bg-gray-900
          transition-all duration-300 z-50
          ${
            isMobileMenu
              ? `w-64 ${isOpen ? "translate-x-0" : "-translate-x-full"}`
              : `${isOpen ? "w-64" : "w-20"} translate-x-0`
          }
        `}>
        {/* Sidebar Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 px-4 dark:border-gray-700">
          <Link
            to="/"
            onClick={() => isMobileMenu && setIsOpen(false)}
            className={`
              flex items-center overflow-hidden whitespace-nowrap
              transition-all duration-300
              ${isOpen ? "w-40 opacity-100" : "w-0 opacity-0"}
            `}>
            <span className="flex gap-1 text-xl font-bold text-gray-900 dark:text-white">
              Project <span className="text-violet-600">Flow</span>
            </span>
          </Link>

          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
            className="shrink-0 rounded-lg p-2 text-gray-600 transition-colors hover:bg-violet-100 hover:text-violet-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-violet-400">
            {isMobileMenu ? <FaTimes size={20} /> : isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3">
          <div className="space-y-2">
            {navlinks.map((navlink) => (
              <Link
                to={navlink.path}
                key={navlink.path}
                title={!isOpen ? navlink.label : ""}
                onClick={() => isMobileMenu && setIsOpen(false)}
                className={`
                  flex items-center rounded-lg py-3
                  transition-colors duration-200
                  ${isOpen ? "gap-3 px-4" : "justify-center"}
                  ${
                    isActive(navlink.path)
                      ? "bg-violet-100 font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-400"
                      : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                  }
                `}>
                {navlink.icon}
                {isOpen && <span>{navlink.label}</span>}
              </Link>
            ))}
          </div>
        </nav>

        {/* Theme Toggle + Logout */}
        <div className="shrink-0 space-y-2 border-t border-gray-200 p-3 dark:border-gray-700">
          <button
            onClick={toggleTheme}
            title={!isOpen ? (isDark ? "Switch to Light Mode" : "Switch to Dark Mode") : ""}
            aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className={`
              flex w-full items-center rounded-lg py-3
              text-gray-700 transition-colors duration-200
              hover:bg-violet-100 hover:text-violet-700
              dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-violet-400
              ${isOpen ? "gap-3 px-4" : "justify-center"}
            `}>
            {isDark ? <FaSun size={20} /> : <FaMoon size={20} />}
            {isOpen && <span>{isDark ? "Light Mode" : "Dark Mode"}</span>}
          </button>

          <button
            onClick={logout}
            title={!isOpen ? "Logout" : ""}
            className={`
              flex w-full items-center rounded-lg py-3
              text-red-600 transition-colors duration-200
              hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10
              ${isOpen ? "gap-3 px-4" : "justify-center"}
            `}>
            <FaSignOutAlt size={20} />
            {isOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
