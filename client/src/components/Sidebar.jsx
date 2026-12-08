import { useEffect, useState } from "react";
import { FaHome, FaUser, FaCog, FaSignOutAlt, FaBars, FaTimes, FaChartLine, FaFolderOpen } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobileMenu, setIsMobileMenu] = useState(window.innerWidth < 768);

  const { logout } = useAuth();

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
    {
      label: "Settings",
      icon: <FaCog size={20} />,
      path: "/dashboard/settings",
    },
  ];

  // Detect mobile/desktop
  useEffect(() => {
    const handleResize = () => {
      setIsMobileMenu(window.innerWidth < 768);
      if (isMobileMenu) setIsOpen(false);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <aside
      className={`
        fixed md:relative
        h-screen
        flex flex-col
        border-r
        bg-white
        transition-all duration-300
        z-40

        ${isMobileMenu ? `w-64 ${isOpen ? "left-0" : "-left-64"}` : `${isOpen ? "w-64" : "w-20"} left-0`}
      `}>
      {/* Top */}
      <div className={`flex h-16 items-center justify-center border-b px-8`}>
        <Link
          to="/"
          className={`flex items-center overflow-hidden shrink-0 transition-all duration-300 ${isOpen ? "w-40 opacity-100" : "w-0 opacity-0"} `}>
          <span className="text-xl font-bold flex gap-1 whitespace-nowrap">
            Project <span className="text-violet-600">Flow</span>
          </span>
        </Link>

        {/* Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            rounded-lg p-2 
            hover:bg-violet-100
            hover:text-violet-950 ${isMobileMenu ? "right-8 fixed bg-violet-100 shadow-md" : "relative"}
            
          `}>
          {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-3 flex-1">
        <div className="space-y-2">
          {navlinks.map((navlink) => (
            <Link
              to={navlink.path}
              key={navlink.path}
              className={`
                flex items-center rounded-lg py-3
                hover:bg-gray-100
                ${isOpen ? "gap-3 px-4" : "justify-center"}
              `}
              onClick={() => setIsOpen(false)}>
              {navlink.icon}

              {isOpen && <span>{navlink.label}</span>}
            </Link>
          ))}
        </div>
      </nav>

      {/* Logout */}
      <div className="border-t p-3">
        <button
          onClick={logout}
          className={`
            flex w-full items-center rounded-lg py-3
            text-red-600 hover:bg-red-50
            ${isOpen ? "gap-3 px-4" : "justify-center"}
          `}>
          <FaSignOutAlt size={20} />

          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
