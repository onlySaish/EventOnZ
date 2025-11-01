import React, { useEffect, useRef, useState } from "react";
import { resetPasswordAsync, showPopup, verifyTokenAsync } from "../authSlice";
import { useNavigate, useParams } from "react-router";
import { useAppDispatch } from "../../../hooks";

function ResetPassword() {
  const dispatch = useAppDispatch();
  const { token } = useParams<{token : string}>();
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isPassSame, setIsPassSame] = useState<boolean>(false);
  const navigate = useNavigate();
  
  const passRef = useRef<HTMLInputElement>(null);
  const confirmPassRef = useRef<HTMLInputElement>(null);

  const toggleVisibility = (
    inputRef: React.RefObject<HTMLInputElement | null>,
    eyeIcon: HTMLElement
  ) => {
    const input = inputRef.current;
    if (!input) return;

    if (input.type === "password") {
      eyeIcon.classList.replace("fa-eye-slash", "fa-eye");
      input.type = "text";
    } else {
      eyeIcon.classList.replace("fa-eye", "fa-eye-slash");
      input.type = "password";
    }
  };


  useEffect(() => {
    setIsPassSame(password === confirmPassword);
  }, [password, confirmPassword]);

  useEffect(() => {
    const verifyToken = async () => {
      if (token) {
        const res = await dispatch(verifyTokenAsync(token));
        if (res.meta.requestStatus !== "fulfilled") navigate("/login");
      }
    };
    verifyToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isPassSame) {
      dispatch(showPopup({ message: "Passwords do not match!", duration: 3000, type: "error" }));
      return;
    }

    const res = await dispatch(resetPasswordAsync({ token: token!, newPassword: password }));
    if (res.meta.requestStatus === "fulfilled") navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-925 to-slate-900 pt-20 px-4">
      <div className="w-full max-w-md border border-white/10 bg-white/10 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.35)] rounded-2xl p-8">
        
        <h2 className="text-center text-3xl font-bold mb-6 text-white">
          Reset Password
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Password Input */}
          <div className="relative">
            <input
              type="password"
              id="pass"
              ref={passRef}
              className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
              placeholder=" "
              onChange={(e) => setPassword(e.target.value)}
            />
            <label
              htmlFor="pass"
              className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
            >
              Enter Password
            </label>
            <div
              onClick={(e) => toggleVisibility(passRef, e.currentTarget)}
              className="absolute right-4 top-4 text-slate-300 hover:cursor-pointer fa-solid fa-eye-slash text-lg"
            ></div>
          </div>

          {/* Confirm Password Input */}
          <div className="relative">
            <input
              type="password"
              id="confirm-pass"
              ref={confirmPassRef}
              className={`peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border ${confirmPassword && password ? (isPassSame ? "border-green-400" : "border-red-500") : "border-white/10"} focus:border-cyan-400`}
              placeholder=" "
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <label
              htmlFor="confirm-pass"
              className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300"
            >
              Confirm Password
            </label>
            <div
              onClick={(e) => toggleVisibility(confirmPassRef, e.currentTarget)}
              className="absolute right-4 top-4 text-slate-300 hover:cursor-pointer fa-solid fa-eye-slash text-lg"
            ></div>
          </div>

          {/* Reset Password Button */}
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold py-3 rounded-lg transition"
          >
            Reset Password
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
