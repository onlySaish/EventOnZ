import React, { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom';
import { googleAuthAsync, selectLoggedInUser, sendOtpAsync, showPopup } from '../authSlice';
import { useGoogleLogin } from '@react-oauth/google';
import { FcGoogle } from 'react-icons/fc';
import { useAppDispatch, useAppSelector } from '../../../hooks';

interface SignupStep1Props {
  nextStep: (data: { email: string; password: string }) => void;
}

interface FormState {
  email: string;
  password: string;
  confirmPassword: string;
}

const SignupStep1: React.FC<SignupStep1Props> = ({ nextStep }) => {
  const [form, setForm] = useState<FormState>({ email: "", password: "", confirmPassword: "" });
  const [isPassSame, setIsPassSame] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectLoggedInUser);
  
  const passRef = useRef<HTMLInputElement>(null);
  const confirmPassRef = useRef<HTMLInputElement>(null);

  const togglePassVisibility = (eyeIcon: HTMLElement) => {
    if (passRef.current) {
      const input = passRef.current;
      const iconElement = eyeIcon.querySelector('i');
      if (input.type === 'password') {
        input.type = 'text';
        iconElement?.classList.replace('fa-eye-slash', 'fa-eye');
      } else {
        input.type = 'password';
        iconElement?.classList.replace('fa-eye', 'fa-eye-slash');
      }
    }
  };

  const toggleConfirmPassVisibility = (eyeIcon: HTMLElement) => {
    if (confirmPassRef.current) {
      const input = confirmPassRef.current;
      const iconElement = eyeIcon.querySelector('i');
      if (input.type === 'password') {
        input.type = 'text';
        iconElement?.classList.replace('fa-eye-slash', 'fa-eye');
      } else {
        input.type = 'password';
        iconElement?.classList.replace('fa-eye', 'fa-eye-slash');
      }
    }
  };

  const isPassSameChecker = () => {
    setIsPassSame(form.password === form.confirmPassword);
  }
    
  useEffect(() => {
    isPassSameChecker();
  },[form.password, form.confirmPassword])

	const handleSubmit = async(e: React.FormEvent<HTMLFormElement>) => {
	  e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
    
    if (!emailRegex.test(form.email)) {
      dispatch(
        showPopup({
          message: 'Please enter a valid email address.',
          duration: 3000,
          type: 'error',
        })
      );
      return;
    }

    if (!passwordRegex.test(form.password)) {
      dispatch(
        showPopup({
          message: 'Password must be at least 8 characters long and include a number and special character.',
          duration: 3000,
          type: 'error',
        })
      );
      return;
    }

	  if (!isPassSame) {
	    dispatch(
	      showPopup({
	        message: "Passwords do not match!",
	        duration: 3000,
	        type: "error",
	      })
	    );
	    return;
	  }
		
	  const response = await dispatch(sendOtpAsync({ email: form.email, password: form.password }));
	  if (response.meta.requestStatus === "fulfilled") {
      nextStep({ 
        email: form.email, 
        password: form.password
      });
	  }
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
    <div className="h-fit w-11/12 md:w-8/12 lg:w-3/6 xl:w-2/6 border border-white/10 bg-white/10 backdrop-blur-xl flex flex-col justify-center items-center rounded-2xl p-8 shadow-[0_10px_40px_rgba(0,0,0,0.35)]">
      <h2 className="text-center text-3xl font-bold mb-6 text-white">Create Account</h2>

      <form onSubmit={handleSubmit} className="w-full flex flex-col space-y-4 mb-4">
        {/* Email Input */}
        <div className="relative">
          <input
            type="email"
            className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
            placeholder=" "
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <label className="absolute left-4 top-2 text-gray-400 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-focus:top-1 peer-focus:text-sm peer-focus:text-blue-400">
            Enter Email
          </label>
        </div>

        {/* Password Input */}
        <div className="relative">
          <input
            type="password"
            className="peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border border-white/10 focus:border-cyan-400"
            placeholder=" "
            ref={passRef}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <label className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300">
            Enter Password
          </label>
          <span
            className="absolute right-4 top-4 z-10 cursor-pointer text-slate-300 hover:text-white"
            onClick={(e) => togglePassVisibility(e.currentTarget)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                togglePassVisibility(e.currentTarget);
              }
            }}
            role="button"
            tabIndex={0}
          >
            <i className="fa-solid fa-eye-slash"></i>
          </span>
        </div>

        {/* Confirm Password Input */}
        <div className="relative">
          <input
            type="password"
            className={`peer w-full bg-white/10 text-white px-4 pt-5 pb-2 rounded-md outline-none border ${
              form.confirmPassword && form.password
                ? isPassSame
                  ? "border-green-400"
                  : "border-red-600"
                : "border-white/10"
            } focus:border-cyan-400`}
            placeholder=" "
            ref={confirmPassRef}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          />
          <label className="absolute left-4 top-2 text-slate-300 text-sm transition-all peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400 peer-focus:top-1 peer-focus:text-sm peer-focus:text-cyan-300">
            Confirm Password
          </label>
          <span
            className="absolute right-4 top-4 z-10 cursor-pointer text-slate-300 hover:text-white"
            onClick={(e) => toggleConfirmPassVisibility(e.currentTarget)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleConfirmPassVisibility(e.currentTarget);
              }
            }}
            role="button"
            tabIndex={0}
          >
            <i className="fa-solid fa-eye-slash"></i>
          </span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold py-3 rounded-lg transition"
        >
          Submit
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
          Already have an account?{' '}
          <Link to="/login" className="text-cyan-300 hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
    </>
  )
}

export default SignupStep1