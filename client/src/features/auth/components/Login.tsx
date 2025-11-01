import React, { useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { googleAuthAsync, loginUserAsync, selectLoggedInUser } from "../authSlice";
import { useGoogleLogin } from '@react-oauth/google';
import { FcGoogle } from 'react-icons/fc';
import { useAppDispatch, useAppSelector } from "../../../hooks.js";

function Login() {
  const [identity, setIdentity] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectLoggedInUser);
  const passRef = useRef<HTMLInputElement>(null);

  const togglePassVisibility = (icon: HTMLElement) => {
    if (passRef.current) {
      const input = passRef.current;
      const iconElement = icon.querySelector("i");
      if (input.type === "password") {
        input.type = "text";
        iconElement?.classList.replace("fa-eye-slash", "fa-eye");
      } else {
        input.type = "password";
        iconElement?.classList.replace("fa-eye", "fa-eye-slash");
      }
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isEmail = identity.includes("@");

    const formData = new FormData();
    if (isEmail) {
      formData.append("email", identity);
    } else {
      formData.append("username", identity);
    }
    formData.append("password", password);

    dispatch(loginUserAsync(formData));
  };


  const handleGoogleLogin = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      dispatch(googleAuthAsync(tokenResponse.code));
    },
    onError: () => {
      alert('Google login failed');
    },
    flow: 'auth-code', 
  });

  if (user) return <Navigate to="/" replace />;

  return (
    <>
      {/* {user && <Navigate to="/" replace={true} />} */}

      <div className="relative min-h-screen flex flex-col gap-3 items-center justify-center bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4">
        <div className="w-full max-w-md border border-white/10 bg-white/10 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.35)] rounded-2xl p-8">
          
          <h2 className="text-center text-3xl font-bold mb-6 text-white">
            EventOnZ
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6 mb-4">
            {/* Identity Input */}
            <div className="relative">
              <input
                type="text"
                id="identity"
                className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
                placeholder=" "
                onChange={(e) => setIdentity(e.target.value)}
              />
              <label
                htmlFor="identity"
                className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
              >
                Email or Username
              </label>
            </div>

            {/* Password Input */}
            <div className="relative">
              <input
                type="password"
                id="password"
                className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
                placeholder=" "
                ref={passRef}
                onChange={(e) => setPassword(e.target.value)}
              />
              <label
                htmlFor="password"
                className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
              >
                Password 
              </label>
              <span
                className="absolute right-4 top-4 cursor-pointer text-slate-300 hover:text-white"
                onClick={(e) => togglePassVisibility(e.currentTarget)}
              >
                <i className="fa-solid fa-eye-slash"></i>
              </span>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold py-3 rounded-lg transition"
            >
              Login
            </button>
          </form>

          <button
            onClick={() => handleGoogleLogin()}
            className="flex items-center gap-3 bg-white text-black mx-auto px-6 py-3 rounded-xl shadow hover:shadow-md border border-white/20 transition-all duration-300"
          >
            <FcGoogle size={24} />
            <span className="text-sm font-medium">Continue with Google</span>
          </button>

          {/* Links */}
          <div className="text-center mt-6 text-slate-300">
            <p className="text-sm">
              Don't have an account?{" "}
              <Link to="/signup" className="text-cyan-300 hover:underline">
                Sign Up
              </Link>
            </p>
            <p className="text-sm mt-2">
              <Link to="/forgotpassword" className="text-cyan-300 hover:underline">
                Forgot Password?
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
