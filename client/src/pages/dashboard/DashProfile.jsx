import { useAuth } from "../../context/AuthContext";
import { FaUser, FaEnvelope, FaCalendarAlt, FaCamera, FaEdit, FaLock } from "react-icons/fa";

function DashProfile() {
  const { user } = useAuth();

  const initials = user?.name
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="p-4 max-w-5xl mx-auto space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-slate-500 mt-1">Manage your personal information and account details.</p>
      </div>

      {/* Profile Overview */}
      <div className="border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-3xl font-bold">
              {initials || <FaUser />}
            </div>

            <button
              type="button"
              title="Change profile photo"
              className="absolute bottom-0 right-0 bg-violet-600 text-white p-2 rounded-full border-2 border-white">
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

          <button type="button" className="btn-primary flex items-center gap-2">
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

          <button type="button" className="btn-primary">
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
}

export default DashProfile;
