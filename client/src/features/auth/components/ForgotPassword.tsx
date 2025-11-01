import React, { useState} from "react";
import { forgotPasswordAsync } from "../authSlice";
import { Link } from "react-router-dom";
import { useAppDispatch } from "../../../hooks";

function ForgotPasswordByEmail() {
  const [email, setEmail] = useState<string>("");
  const dispatch = useAppDispatch();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(forgotPasswordAsync(email));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4">
      <div className="w-full max-w-md border border-white/10 bg-white/10 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.35)] rounded-2xl p-8">
        
        <h2 className="text-center text-3xl font-bold mb-6 text-white">
          Forgot Password
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Input */}
          <div className="relative">
            <input
              type="email"
              id="email"
              className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
              placeholder=" "
              onChange={(e) => setEmail(e.target.value)}
            />
            <label
              htmlFor="email"
              className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
            >
              Enter Registered Email
            </label>
          </div>

          {/* Reset Password Button */}
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold py-3 rounded-lg transition"
          >
            Reset Password
          </button>
        </form>

        {/* Links */}
        <div className="text-center mt-6 text-slate-300">
          <p className="text-sm">
            Remembered your password?{" "}
            <Link to="/login" className="text-cyan-300 hover:underline">
              Return to Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordByEmail;
