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

      if (!response.ok) {
        throw new Error(data.message || "Avatar update failed.");
      }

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

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
      }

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

      if (!response.ok) {
        throw new Error(data.message || "Password change failed.");
      }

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
      <label className="block text-sm font-medium text-slate-600 mb-2">{label}</label>

      <div className="relative">
        <input
          type={showPassword[visibilityKey] ? "text" : "password"}
          value={passwordData[field]}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              [field]: e.target.value,
            })
          }
          placeholder={`Enter ${label.toLowerCase()}`}
          required
          className="w-full border border-slate-300 rounded-lg p-3 pr-11 outline-none focus:border-violet-500"
        />

        <button
          type="button"
          onClick={() =>
            setShowPassword({
              ...showPassword,
              [visibilityKey]: !showPassword[visibilityKey],
            })
          }
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
          {showPassword[visibilityKey] ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-4 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-slate-500 mt-1">Manage your personal information and account details.</p>
      </div>

      {message && <p className="rounded-lg bg-green-100 text-green-700 p-3 text-sm">{message}</p>}

      {error && <p className="rounded-lg bg-red-100 text-red-700 p-3 text-sm">{error}</p>}

      {/* Profile Overview */}
      <div className="border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative">
            <img
              src={`/avatar/${user?.avatar || "avatar1.svg"}`}
              alt="Profile avatar"
              className="w-24 h-24 rounded-full object-cover border-2 border-violet-100"
            />

            <button
              type="button"
              onClick={handleAvatarOpen}
              title="Change profile avatar"
              className="absolute bottom-0 right-0 bg-violet-600 text-white p-2 rounded-full border-2 border-white hover:bg-violet-700">
              <FaCamera size={13} />
            </button>
          </div>

          <div className="text-center sm:text-left flex-1">
            <h2 className="text-xl font-bold capitalize">{user?.name || "User Name"}</h2>
            <p className="text-slate-500 mt-1">{user?.email || "user@example.com"}</p>
            <span className="inline-block mt-3 text-xs font-semibold bg-violet-100 text-violet-700 px-3 py-1 rounded-full">
              Active Account
            </span>
          </div>

          <button type="button" onClick={handleEditOpen} className="btn-primary flex items-center gap-2">
            <FaEdit /> Edit Profile
          </button>
        </div>
      </div>

      {/* Personal Information */}
      <div className="border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold">Personal Information</h2>
          <p className="text-sm text-slate-500 mt-1">Your basic account information.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="text-sm font-medium text-slate-600">Full Name</label>
            <div className="mt-2 flex items-center gap-3 border border-slate-200 rounded-lg p-3">
              <FaUser className="text-violet-500" />
              <span className="capitalize">{user?.name || "Not available"}</span>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-600">Email Address</label>
            <div className="mt-2 flex items-center gap-3 border border-slate-200 rounded-lg p-3">
              <FaEnvelope className="text-violet-500" />
              <span className="break-all">{user?.email || "Not available"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold">Account Information</h2>
          <p className="text-sm text-slate-500 mt-1">Information about your account.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-violet-100 text-violet-600 p-3 rounded-lg">
            <FaCalendarAlt />
          </div>
          <div>
            <p className="text-sm text-slate-500">Account Status</p>
            <p className="font-semibold">Active</p>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-violet-100 text-violet-600 p-3 rounded-lg">
              <FaLock />
            </div>
            <div>
              <h2 className="font-bold">Password & Security</h2>
              <p className="text-sm text-slate-500">Keep your account secure.</p>
            </div>
          </div>

          <button type="button" onClick={handlePasswordModalOpen} className="btn-primary">
            Change Password
          </button>
        </div>
      </div>

      {/* Avatar Selection Modal */}
      {isAvatarOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Choose Your Avatar</h2>
                <p className="text-sm text-slate-500 mt-1">Select an avatar for your profile.</p>
              </div>

              <button
                type="button"
                onClick={() => setIsAvatarOpen(false)}
                className="text-slate-500 hover:text-red-500">
                <FaTimes />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
              {avatars.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`relative rounded-xl p-2 border-2 transition ${
                    selectedAvatar === avatar
                      ? "border-violet-600 bg-violet-50"
                      : "border-slate-200 hover:border-violet-300"
                  }`}>
                  <img
                    src={`/avatar/${avatar}`}
                    alt={avatar}
                    className="w-full aspect-square object-cover rounded-full"
                  />

                  {selectedAvatar === avatar && (
                    <span className="absolute -top-2 -right-2 bg-violet-600 text-white rounded-full w-6 h-6 flex items-center justify-center">
                      <FaCheck size={11} />
                    </span>
                  )}
                </button>
              ))}
            </div>

            {avatarError && <p className="text-sm text-red-600 mt-4">{avatarError}</p>}

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setIsAvatarOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600">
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

      {/* Edit Profile Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-slate-800">Edit Profile</h2>

              <button type="button" onClick={() => setIsEditOpen(false)} className="text-slate-500 hover:text-red-500">
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Full Name</label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Email Address</label>

                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full border border-slate-200 bg-slate-100 text-slate-500 rounded-lg p-3 cursor-not-allowed"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600">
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

      {/* Change Password Modal */}
      {isPasswordOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-slate-800">Change Password</h2>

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
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600">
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
