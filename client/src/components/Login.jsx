import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaGithub, FaGoogle } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../constants.js";

function Login() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const error = searchParams.get("error");

  useEffect(() => {
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [token, navigate]);

  const handleGithubLogin = () => {
    window.location.assign(`${API_URL}/auth/github`);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Welcome to ProjectFlow</h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Sign in to manage your projects and tasks.</p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleGithubLogin}
            className="flex w-full items-center justify-center gap-3 rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">
            <FaGithub size={20} />
            Continue with GitHub
          </button>

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-lg border border-slate-200 bg-slate-100 px-5 py-3 font-semibold text-slate-500 opacity-80 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <FaGoogle size={19} />
            Continue with Google
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs dark:bg-slate-700">Soon</span>
          </button>
        </div>

        <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
          By continuing, you agree to use ProjectFlow responsibly.
        </p>
      </section>
    </div>
  );
}

export default Login;
