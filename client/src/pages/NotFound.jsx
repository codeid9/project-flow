import { Link, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaHome, FaExclamationTriangle } from "react-icons/fa";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-5 py-12 text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-100 text-3xl text-violet-600 dark:bg-violet-950 dark:text-violet-400">
          <FaExclamationTriangle />
        </div>

        <h1 className="text-8xl font-extrabold tracking-tight text-violet-600 sm:text-9xl">404</h1>

        <h2 className="mt-6 text-2xl font-bold sm:text-3xl">Page Not Found</h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-gray-500 dark:text-gray-400 sm:text-base">
          Oops! The page you're looking for doesn't exist, may have been moved, or the link might be incorrect.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800">
            <FaArrowLeft size={13} />
            Go Back
          </button>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700">
            <FaHome size={15} />
            Back to Home
          </Link>
        </div>

        <p className="mt-12 text-xs text-gray-400 dark:text-gray-500">ProjectFlow · Keep your work moving forward.</p>
      </div>
    </div>
  );
}

export default NotFound;
