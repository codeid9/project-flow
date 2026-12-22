import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../constants";
import {
  FaUser,
  FaEnvelope,
  FaCalendarAlt,
  FaCamera,
  FaEdit,
  FaLock,
  FaTimes,
  FaEye,
  FaEyeSlash,
  FaCheck,
} from "react-icons/fa";

const avatars = Array.from({ length: 10 }, (_, i) => `avatar${i + 1}.svg`);

function DashProfile() {
  const { user, token, updateUser } = useAuth();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || "avatar1.svg");
  const [saving, setSaving] = useState(false);
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const initials = user?.name
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const cardClass = "rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900";
  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white p-3 text-gray-900 outline-none focus:border-violet-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400";
  const labelClass = "mb-2 block text-sm font-medium text-slate-600 dark:text-gray-300";
  const mutedClass = "text-slate-500 dark:text-gray-400";
  const modalClass = "max-h-[90vh] w-full overflow-y-auto rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900";

  const handleEditOpen = () => {
    setName(user?.name || "");
    setError("");
    setMessage("");
    setIsEditOpen(true);
  };

  const handleAvatarOpen = () => {
    setSelectedAvatar(user?.avatar || "avatar1.svg");
    setAvatarError("");
    setIsAvatarOpen(true);
  };

  const handleAvatarUpdate = async () => {
    try {
      setAvatarSaving(true);
      setAvatarError("");
      setMessage("");

      const response = await fetch(`${API_URL}/auth/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar: selectedAvatar }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Avatar update failed.");

      updateUser(data.user);
      setIsAvatarOpen(false);
      setMessage("Profile avatar updated successfully!");
    } catch (err) {
      setAvatarError(err.message || "Something went wrong.");
    } finally {
      setAvatarSaving(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/auth/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim() }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Profile update failed.");

      updateUser(data.user);
      setMessage("Profile updated successfully!");
      setIsEditOpen(false);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }

    try {
      setPasswordSaving(true);
      setPasswordError("");
      setPasswordMessage("");

      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(passwordData),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Password change failed.");

      setPasswordMessage(data.message);
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setIsPasswordOpen(false);
      setMessage("Password changed successfully!");
    } catch (err) {
      setPasswordError(err.message || "Something went wrong.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const handlePasswordModalOpen = () => {
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordError("");
    setPasswordMessage("");
    setMessage("");
    setIsPasswordOpen(true);
  };

  const renderPasswordInput = (label, field, visibilityKey) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <input
          type={showPassword[visibilityKey] ? "text" : "password"}
          value={passwordData[field]}
          onChange={(e) => setPasswordData({ ...passwordData, [field]: e.target.value })}
          placeholder={`Enter ${label.toLowerCase()}`}
          required
          className={`${inputClass} pr-11`}
        />
        <button
          type="button"
          onClick={() =>
            setShowPassword({
              ...showPassword,
              [visibilityKey]: !showPassword[visibilityKey],
            })
          }
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-gray-400">
          {showPassword[visibilityKey] ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 text-gray-900 dark:text-gray-100">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className={`${mutedClass} mt-1`}>Manage your personal information and account details.</p>
      </div>

      {message && (
        <p className="rounded-lg bg-green-100 p-3 text-sm text-green-700 dark:bg-green-900/30 dark:text-green-400">
          {message}
        </p>
      )}
      {error && (
        <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">{error}</p>
      )}

      <div className={cardClass}>
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative">
            <img
              src={`/avatar/${user?.avatar || "avatar1.svg"}`}
              alt="Profile avatar"
              className="h-24 w-24 rounded-full border-2 border-violet-100 object-cover"
            />
            <button
              type="button"
              onClick={handleAvatarOpen}
              title="Change profile avatar"
              className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-violet-600 p-2 text-white hover:bg-violet-700 dark:border-gray-900">
              <FaCamera size={13} />
            </button>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold capitalize">{user?.name || "User Name"}</h2>
            <p className={`${mutedClass} mt-1`}>{user?.email || "user@example.com"}</p>
            <span className="mt-3 inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-400">
              Active Account
            </span>
          </div>

          <button type="button" onClick={handleEditOpen} className="btn-primary flex items-center gap-2">
            <FaEdit /> Edit Profile
          </button>
        </div>
      </div>

      <div className={`${cardClass} space-y-5`}>
        <div>
          <h2 className="text-lg font-bold">Personal Information</h2>
          <p className={`${mutedClass} mt-1 text-sm`}>Your basic account information.</p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Full Name</label>
            <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-gray-700">
              <FaUser className="text-violet-500" />
              <span className="capitalize">{user?.name || "Not available"}</span>
            </div>
          </div>

          <div>
            <label className={labelClass}>Email Address</label>
            <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-gray-700">
              <FaEnvelope className="text-violet-500" />
              <span className="break-all">{user?.email || "Not available"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className={`${cardClass} space-y-5`}>
        <div>
          <h2 className="text-lg font-bold">Account Information</h2>
          <p className={`${mutedClass} mt-1 text-sm`}>Information about your account.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400">
            <FaCalendarAlt />
          </div>
          <div>
            <p className={`${mutedClass} text-sm`}>Account Status</p>
            <p className="font-semibold">Active</p>
          </div>
        </div>
      </div>

      <div className={cardClass}>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400">
              <FaLock />
            </div>
            <div>
              <h2 className="font-bold">Password & Security</h2>
              <p className={`${mutedClass} text-sm`}>Keep your account secure.</p>
            </div>
          </div>
          <button type="button" onClick={handlePasswordModalOpen} className="btn-primary">
            Change Password
          </button>
        </div>
      </div>

      {isAvatarOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className={`${modalClass} max-w-lg`}>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Choose Your Avatar</h2>
                <p className={`${mutedClass} mt-1 text-sm`}>Select an avatar for your profile.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAvatarOpen(false)}
                className="text-slate-500 hover:text-red-500">
                <FaTimes />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:grid-cols-5">
              {avatars.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`relative rounded-xl border-2 p-2 transition ${
                    selectedAvatar === avatar
                      ? "border-violet-600 bg-violet-50 dark:bg-violet-500/20"
                      : "border-slate-200 hover:border-violet-300 dark:border-gray-700"
                  }`}>
                  <img
                    src={`/avatar/${avatar}`}
                    alt={avatar}
                    className="aspect-square w-full rounded-full object-cover"
                  />
                  {selectedAvatar === avatar && (
                    <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-white">
                      <FaCheck size={11} />
                    </span>
                  )}
                </button>
              ))}
            </div>

            {avatarError && <p className="mt-4 text-sm text-red-600">{avatarError}</p>}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsAvatarOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-slate-600 dark:border-gray-600 dark:text-gray-300">
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAvatarUpdate}
                disabled={avatarSaving}
                className="btn-primary disabled:opacity-60">
                {avatarSaving ? "Saving..." : "Save Avatar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className={`${modalClass} max-w-md`}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Edit Profile</h2>
              <button type="button" onClick={() => setIsEditOpen(false)} className="text-slate-500 hover:text-red-500">
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Email Address</label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 p-3 text-slate-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-slate-600 dark:border-gray-600 dark:text-gray-300">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isPasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className={`${modalClass} max-w-md`}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Change Password</h2>
              <button
                type="button"
                onClick={() => setIsPasswordOpen(false)}
                className="text-slate-500 hover:text-red-500">
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              {renderPasswordInput("Current Password", "currentPassword", "current")}
              {renderPasswordInput("New Password", "newPassword", "new")}
              {renderPasswordInput("Confirm New Password", "confirmPassword", "confirm")}

              {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPasswordOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-slate-600 dark:border-gray-600 dark:text-gray-300">
                  Cancel
                </button>
                <button type="submit" disabled={passwordSaving} className="btn-primary disabled:opacity-60">
                  {passwordSaving ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashProfile;
