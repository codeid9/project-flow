import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GitHubCallback() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    try {
      const params = new URLSearchParams(window.location.hash.slice(1));

      const token = params.get("token");
      const user = params.get("user");

      window.history.replaceState(null, "", window.location.pathname);

      if (!token || !user) {
        throw new Error("GitHub authentication failed. Please try again.");
      }

      const userData = JSON.parse(user);

      login(userData, token);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      navigate(`/login?error=${encodeURIComponent(error.message)}`, {
        replace: true,
      });
    }
  }, [login, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />

        <h2 className="font-semibold text-slate-800 dark:text-white">Signing you in...</h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Please wait while we complete GitHub authentication.
        </p>
      </div>
    </div>
  );
}

export default GitHubCallback;
