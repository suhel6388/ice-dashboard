import { useEffect, useState } from "react";
import { supabase_client } from "../utils/supabaseClient";
import { useNavigate } from "react-router-dom";
import { FaUser, FaSignOutAlt, FaChevronDown } from "react-icons/fa";

export default function ProfileMenu() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    getUser();
  }, []);

  const getUser = async () => {
    const {
      data: { user },
    } = await supabase_client.auth.getUser();

    setUser(user);
  };

  const handleLogout = async () => {
    await supabase_client.auth.signOut();
    navigate("/login");
  };

  return (
    <div className="relative">
      {/* Profile Button */}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 px-3 py-2 bg-white border rounded-lg shadow-sm hover:bg-gray-50"
      >
        {user?.user_metadata?.avatar_url ? (
          <img
            src={user.user_metadata.avatar_url}
            alt="Profile"
            className="w-10 h-10 rounded-full object-cover"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
            {user?.email?.charAt(0).toUpperCase() || "U"}
          </div>
        )}

        <div className="hidden md:block text-left">
          <p className="font-medium text-gray-800">
            {user?.user_metadata?.full_name || "User"}
          </p>
          <p className="text-xs text-gray-500">{user?.email}</p>
        </div>

        <FaChevronDown className="text-gray-500" />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border overflow-hidden z-50">
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              {user?.user_metadata?.avatar_url ? (
                <img
                  src={user.user_metadata.avatar_url}
                  alt="Profile"
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                  {user?.email?.charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-800">
                  {user?.user_metadata?.full_name || "User"}
                </h3>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>
          </div>

          <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 transition">
            <FaUser />
            <span>Profile</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}