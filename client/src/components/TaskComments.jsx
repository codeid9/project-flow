import { useEffect, useState } from "react";
import { API_URL } from "../constants";
import { useAuth } from "../context/AuthContext";
import { FaPaperPlane } from "react-icons/fa";

function TaskComments({ taskId }) {
  const { token } = useAuth();

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchComments();
  }, [taskId, token]);

  async function fetchComments() {
    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/comments/task/${taskId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch comments");
      }

      setComments(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();

    if (!commentText.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      const res = await fetch(`${API_URL}/comments/task/${taskId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          text: commentText.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to add comment");
      }

      setComments((prev) => [data, ...prev]);
      setCommentText("");
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="mt-4 border-t border-slate-200 dark:border-gray-700 pt-3">
      <form onSubmit={handleAddComment} className="flex gap-2">
        <input
          type="text"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Write a comment..."
          className="min-w-0 flex-1 border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 rounded-md px-3 py-2 text-sm outline-none focus:border-violet-500"
        />

        <button
          type="submit"
          disabled={submitting || !commentText.trim()}
          className="bg-violet-700 hover:bg-violet-800 text-white px-3 rounded-md disabled:opacity-50 transition-colors">
          <FaPaperPlane />
        </button>
      </form>

      {error && <p className="text-red-600 dark:text-red-400 text-xs mt-2">{error}</p>}

      <div className="mt-4 space-y-3">
        {loading ? (
          <p className="text-sm text-slate-500 dark:text-gray-400">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-gray-400">No comments yet.</p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment._id}
              className="bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-md p-3">
              <div className="flex justify-between gap-2 flex-wrap">
                <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                  {comment.user?.name || "Unknown User"}
                </span>

                <span className="text-xs text-slate-500 dark:text-gray-400">{formatDate(comment.createdAt)}</span>
              </div>

              <p className="text-sm text-slate-700 dark:text-gray-300 mt-2 break-words">{comment.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default TaskComments;
