import { useNavigate } from "react-router-dom";
import { FaLock, FaHome, FaArrowLeft } from "react-icons/fa";

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
            <FaLock className="text-red-600 text-4xl" />
          </div>
        </div>

        <h1 className="mt-6 text-4xl font-bold text-slate-800">
          401
        </h1>

        <h2 className="mt-2 text-2xl font-semibold text-slate-700">
          Unauthorized Access
        </h2>

        <p className="mt-4 text-slate-500">
          Sorry, you don't have permission to access this page.
          Please contact the administrator if you believe this is a mistake.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
          >
            <FaArrowLeft />
            Go Back
          </button>

          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
          >
            <FaHome />
            Home
          </button>
        </div>
      </div>
    </div>
  );
}