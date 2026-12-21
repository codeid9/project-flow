import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaTwitter, FaArrowUp } from "react-icons/fa";

function Footer() {
  return (
    <footer className="bg-[#101116] text-gray-400 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="text-2xl font-bold text-white">
              Project<span className="text-violet-500">Flow</span>
            </Link>

            <p className="mt-4 text-sm leading-7 max-w-xs">
              Organize your projects, manage your tasks, and keep your workflow moving forward.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <div className="flex flex-col gap-3 text-sm">
              <Link to="/" className="hover:text-violet-400 transition">
                Home
              </Link>
              <Link to="/login" className="hover:text-violet-400 transition">
                Login
              </Link>
              <Link to="/register" className="hover:text-violet-400 transition">
                Get Started
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Features</h3>
            <div className="flex flex-col gap-3 text-sm">
              <span>Project Management</span>
              <span>Task Tracking</span>
              <span>Progress Overview</span>
              <span>Smart Notifications</span>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Connect</h3>
            <p className="text-sm mb-4">Follow the journey of ProjectFlow.</p>

            <div className="flex items-center gap-4 text-xl">
              <a
                href="https://github.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="hover:text-violet-400 transition">
                <FaGithub />
              </a>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="hover:text-violet-400 transition">
                <FaLinkedin />
              </a>
              <a
                href="https://x.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="hover:text-violet-400 transition">
                <FaTwitter />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} ProjectFlow. All rights reserved.</p>

          <a href="#top" className="flex items-center gap-2 hover:text-violet-400 transition">
            Back to top <FaArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
