import { useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

function Navbar() {
  const { token, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const avatar = `/avatar/${user?.avatar || "avatar1.svg"}`;

  return (
    <nav className="sticky top-0 h-16 z-50 flex border-b bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex w-full items-center justify-between px-4">
        {/* Logo */}
        <h1 className="text-xl font-bold">
          <Link to="/">
            Project <span className="text-violet-600">Flow</span>
          </Link>
        </h1>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-6 md:flex">
          <Link to="/">Home</Link>

          {token && (
            <>
              <Link to="/dashboard" className="btn-primary">
                Dashboard
              </Link>

              <div className="flex items-center gap-2">
                <img
                  src={avatar}
                  alt="Profile avatar"
                  className="w-9 h-9 rounded-full object-cover border border-violet-200"
                />
                <span className="text-sm font-medium capitalize">{user?.name}</span>
              </div>
            </>
          )}

          {!token && (
            <Link to="/login" className="btn-primary">
              Login
            </Link>
          )}
        </div>

        {/* Mobile Button */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="rounded p-2 hover:bg-gray-100 md:hidden">
          {menuOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="absolute right-4 top-full w-56 rounded-lg border bg-white p-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-4">
            <Link to="/" onClick={() => setMenuOpen(false)}>
              Home
            </Link>

            {token && (
              <Link to="/dashboard" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
            )}

            {!token && (
              <Link to="/login" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
            )}

            {token && user && (
              <div className="border-t pt-3 flex items-center gap-3">
                <img
                  src={avatar}
                  alt="Profile avatar"
                  className="w-10 h-10 rounded-full object-cover border border-violet-200"
                />
                <span className="text-sm font-medium capitalize">{user.name}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
