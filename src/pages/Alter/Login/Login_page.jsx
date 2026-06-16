import { useState } from "react";
import { supabase_client } from "../../../utils/supabaseClient";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

export default function Login() {
  const [loginType, setLoginType] = useState("user");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Email Login
  const handleLogin = async (e) => {
    e.preventDefault();

    const loadingToast = toast.loading("Logging in...");

    try {
      setLoading(true);

      const { data: signInData, error } =
        await supabase_client.auth.signInWithPassword({
          email: loginId,
          password,
        });

      if (error) {
        toast.error(error.message, { id: loadingToast });
        return;
      }

      const user = signInData?.user;

      if (!user) {
        toast.error("User not found", { id: loadingToast });
        return;
      }

      const { data: profile, error: profileError } =
        await supabase_client
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) {
        toast.error(profileError.message, { id: loadingToast });
        return;
      }

      if (!profile) {
        toast.error("No profile found for this account. Contact admin.", {
          id: loadingToast,
        });
        await supabase_client.auth.signOut();
        return;
      }

      // Check selected role
      if (profile.role !== loginType) {
        await supabase_client.auth.signOut();
        toast.error(`This account is not registered as ${loginType}`, {
          id: loadingToast,
        });
        return;
      }

      toast.success("Login successful!", { id: loadingToast });

      if (profile.role === "admin") {
        navigate("/Dashboard");
      } else {
        navigate("/user");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleLogin = async () => {
    // const loadingToast = toast.loading("Redirecting to Google...");

    // const { error } =
    //   await supabase_client.auth.signInWithOAuth({
    //     provider: "google",
    //     options: {
    //       redirectTo: `${window.location.origin}/auth/callback`,
    //     },
    //   });

    // if (error) {
    //   toast.error(error.message, { id: loadingToast });
    // } else {
    //   toast.dismiss(loadingToast);
    // }
    toast.error("Coming soon ")
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Toaster position="top-right" />

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center text-slate-800">
          Login
        </h1>

        <p className="text-center text-slate-500 mt-2 mb-8">
          Institute Management System
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Login Type */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Login Type
            </label>

            <select
              value={loginType}
              onChange={(e) => setLoginType(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
          </div>

          {/* Login ID */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Login ID / User ID
            </label>

            <input
              type="email"
              placeholder="Enter Email"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              required
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="
              w-full
              py-3
              rounded-xl
              text-white
              font-semibold
              bg-gradient-to-r
              from-blue-700
              to-blue-500
              hover:from-blue-800
              hover:to-blue-600
              shadow-lg
              transition-all
              disabled:opacity-50
            "
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-300"></div>
            
            <span className="text-gray-500 text-sm">OR</span>
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="
              w-full
              flex
              items-center
              justify-center
              gap-3
              py-3
              border
              border-gray-300
              rounded-xl
              bg-white
              hover:bg-gray-50
              transition-all
            "
          >
            
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt="Google"
              className="w-5 h-5"
            />
            <span className="font-medium">Continue with Google</span>
          </button>
             <label className="block text-sm font-semibold text-slate-700 mb-2">
                admin_id - serajaliking@gmail.com
              <br />
              Password - 12345
            </label>
        </form>
      </div>
    </div>
  );
}