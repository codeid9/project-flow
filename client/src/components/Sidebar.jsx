import { useEffect, useState } from "react";
import { FaHome, FaUser, FaSignOutAlt, FaBars, FaTimes, FaChartLine, FaFolderOpen } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobileMenu, setIsMobileMenu] = useState(window.innerWidth < 768);

  const { logout } = useAuth();
  const location = useLocation();

  const navlinks = [
    {
      label: "Home",
      icon: <FaHome size={20} />,
      path: "/",
    },
    {
      label: "Dashboard",
      icon: <FaChartLine size={20} />,
      path: "/dashboard",
    },
    {
      label: "Projects",
      icon: <FaFolderOpen size={20} />,
      path: "/dashboard/projects",
    },
    {
      label: "Profile",
      icon: <FaUser size={20} />,
      path: "/dashboard/profile",
    },
  ];

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;

      setIsMobileMenu(mobile);
      setIsOpen(!mobile);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
    }

    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <>
      {/* Mobile Menu Button - Always Visible */}
      {isMobileMenu && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open navigation menu"
          className="fixed top-4 left-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600 text-white shadow-lg hover:bg-violet-700 transition-colors">
          <FaBars size={20} />
        </button>
      )}

      {/* Mobile Overlay */}
      {isMobileMenu && isOpen && (
        <div onClick={() => setIsOpen(false)} className="fixed inset-0 z-40 bg-black/40 md:hidden" />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:relative
          top-0 left-0
          h-screen
          flex flex-col
          border-r border-gray-200
          bg-white
          transition-all duration-300
          z-50
          ${
            isMobileMenu
              ? `w-64 ${isOpen ? "translate-x-0" : "-translate-x-full"}`
              : `${isOpen ? "w-64" : "w-20"} translate-x-0`
          }
        `}>
        {/* Top */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b px-4">
          <Link
            to="/"
            onClick={() => isMobileMenu && setIsOpen(false)}
            className={`
              flex items-center overflow-hidden whitespace-nowrap
              transition-all duration-300
              ${isOpen ? "w-40 opacity-100" : "w-0 opacity-0"}
            `}>
            <span className="flex gap-1 text-xl font-bold">
              Project <span className="text-violet-600">Flow</span>
            </span>
          </Link>

          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
            className="shrink-0 rounded-lg p-2 hover:bg-violet-100 hover:text-violet-700">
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
                      ? "bg-violet-100 text-violet-700 font-semibold"
                      : "text-gray-700 hover:bg-gray-100"
                  }
                `}>
                {navlink.icon}
                {isOpen && <span>{navlink.label}</span>}
              </Link>
            ))}
          </div>
        </nav>

        {/* Logout */}
        <div className="shrink-0 border-t p-3">
          <button
            onClick={logout}
            title={!isOpen ? "Logout" : ""}
            className={`
              flex w-full items-center rounded-lg py-3
              text-red-600 hover:bg-red-50
              transition-colors duration-200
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
