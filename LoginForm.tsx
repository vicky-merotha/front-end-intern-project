"use client";

/**
 * LoginForm.tsx
 * 
 * Bug Fix: DEV-15
 * Issue: Frontend was making API requests even with empty form values.
 *        Password error was showing below email field instead of password field.
 * Fix:   Added separate emailError and passwordError states.
 *        Each error now renders directly below its respective input field.
 * 
 * Author: Rohan Merotha
 * Date: June 2026
 */

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FormInput from "./FormInput";
import Button from "./Button";
import { AuthService } from "@/DataLayer/Services/AuthService";
import { toast } from "sonner";
import { AppRoutes } from "@/utils/routes";
import { useLoader } from "@/hooks/useLoader";
import { Loader2, X } from "lucide-react";
import { isValidEmail } from "@/utils/validation-utils";
import { Providers } from "@/DataLayer/Response/StrapiEnumTypes";

const ForgotPasswordModal = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const [email, setEmail] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    const provider: Providers = await AuthService.getProvider(email);
    if (provider == "google") {
      toast.error("This account uses Google login. Please sign in with Google.");
      return;
    }
    onSubmit(email);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-white/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-[#1e293b] border border-white/10 rounded-2xl shadow-2xl p-6">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-white">
          <X size={20} />
        </button>
        <div className="mb-6">
          <h3 className="text-xl font-bold text-white mb-2">Reset Password</h3>
          <p className="text-gray-400 text-sm">
            Enter the email address connected to your account and we'll send you a reset link.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <FormInput
            label="Email Address"
            placeholder="example@gmail.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="flex gap-3">
            <Button type="button" onClick={onClose} className="flex-1 cursor-pointer">Cancel</Button>
            <Button type="submit" className="flex-1 cursor-pointer">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Link"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const LoginForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // FIX (DEV-15): Separated into two distinct error states
  // Previously a single 'error' state was used and rendered below the email field,
  // causing password errors to appear in the wrong location.
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [isVisible, setIsVisible] = useState(false);
  const { showLoader, hideLoader } = useLoader();
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Reset both errors on each submission attempt
    setEmailError(null);
    setPasswordError(null);

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    // FIX: Validate email first, show error below email field
    if (!trimmedEmail) {
      const msg = "Email is required";
      toast.error(msg);
      setEmailError(msg);
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      const msg = "Please enter a valid email address";
      toast.error(msg);
      setEmailError(msg);
      return;
    }

    // FIX: Validate password, show error below password field
    if (!trimmedPassword) {
      const msg = "Password is required";
      toast.error(msg);
      setPasswordError(msg); // Now correctly sets passwordError instead of error
      return;
    }

    // All validations passed — now make the API call
    showLoader("Logging in...");
    AuthService.login(trimmedEmail, trimmedPassword)
      .then((response) => {
        if (response.success) {
          AuthService.checkSignupResponseExists().then((res) => {
            if (res.completed) {
              toast.success("Logged in Successfully");
              setIsVisible(false);
              setTimeout(() => navigate(AppRoutes.programs), 300);
              return;
            }
            toast.error(res.message);
            setIsVisible(false);
            setTimeout(() => navigate(AppRoutes.signupName), 300);
          });
        } else {
          let errorMessage = response.error.message?.toString() || "Something went wrong, please try later";
          if (errorMessage.includes("Server Error")) {
            errorMessage = "We are facing an issue right now, please try later!";
          }
          toast.error(errorMessage);
          setEmailError(errorMessage);
        }
      })
      .catch((error) => {
        console.error("Login error:", error);
        setEmailError("Something went wrong, please try again!");
      })
      .finally(() => {
        hideLoader();
      });
  };

  const handleGoogleLogin = async (event: React.MouseEvent) => {
    event.preventDefault();
    setEmailError(null);
    setPasswordError(null);
    window.location.href = `${import.meta.env.VITE_BACKEND_URL}/api/connect/google`;
  };

  const handleForgotPassword = async (reset_email: string) => {
    showLoader("Sending email...");
    try {
      const data = await AuthService.forgotPassword(reset_email);
      if (data?.ok) {
        toast.success("If this email is registered, you'll receive a password reset link shortly.");
      } else {
        throw new Error("Unexpected response");
      }
      setShowForgotModal(false);
    } catch (err) {
      console.error("Error sending email for forgot password", err);
      toast.error(err.message || "We couldn't process your request right now. Please try again.");
      setShowForgotModal(false);
    } finally {
      hideLoader();
    }
  };

  const handleNavigateToSignup = () => {
    setIsVisible(false);
    setTimeout(() => navigate(AppRoutes.signup), 300);
  };

  return (
    <div className="w-full flex items-center justify-center p-1 sm:p-2">
      {isLoading && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center flex-col gap-3">
          <Loader2 className="w-10 h-10 text-white animate-spin" />
          <p className="text-white font-medium">{loadingText}</p>
        </div>
      )}

      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        onSubmit={handleForgotPassword}
        isLoading={isLoading}
      />

      <div className={`w-full max-w-[600px] px-1 sm:px-4 rounded-md transition-all duration-500 ease-out ${
        isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-8 scale-95"
      }`}>
        <form className="mx-auto w-full max-w-[456px]" onSubmit={handleLogin}>
          <div className="w-full">
            <div className="flex-1 shrink self-stretch my-auto w-full basis-0 min-w-60">

              {/* Email Field */}
              <div className={`transition-all duration-600 delay-100 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
                <FormInput
                  label="Email"
                  placeholder="example@gmail.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {/* FIX: emailError renders below email field */}
                {emailError && (
                  <div className="mt-1 animate-pulse">
                    <p className="text-red-300 text-sm">{emailError}</p>
                  </div>
                )}
              </div>

              {/* Password Field */}
              <div className={`mt-7 transition-all duration-600 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
                <FormInput
                  label="Password"
                  placeholder="Enter your password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {/* FIX: passwordError now correctly renders below password field */}
                {passwordError && (
                  <div className="mt-1 animate-pulse">
                    <p className="text-red-300 text-sm">{passwordError}</p>
                  </div>
                )}
              </div>

              {/* Forgot Password */}
              <div className={`flex gap-10 justify-end items-center mt-7 w-full transition-all duration-600 delay-300 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
                <button
                  type="button"
                  className="font-semibold text-blue-400 underline hover:text-blue-300 transition-colors cursor-pointer"
                  onClick={() => setShowForgotModal(true)}
                >
                  Forgot Password?
                </button>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className={`flex flex-col mt-12 w-full transition-all duration-600 delay-400 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
            <Button type="submit" className="cursor-pointer hover:bg-blue-600">Login</Button>

            <div className="relative mt-5 flex items-center justify-center">
              <div className="h-px w-full bg-white/30"></div>
              <span className="absolute px-4 backdrop-blur-md text-white">or</span>
            </div>

            <button
              type="button"
              className="flex justify-center items-center gap-3 mt-5 px-6 py-3 rounded-xl bg-white text-gray-700 font-medium shadow-md border border-gray-200 hover:shadow-lg hover:scale-[1.05] active:scale-95 cursor-pointer"
              onClick={handleGoogleLogin}
            >
              Continue with Google
            </button>

            <div className={`flex gap-1.5 items-center self-center mt-5 text-base sm:text-xl transition-all duration-600 delay-500 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
              <p className="font-medium text-white text-center">Not registered yet?</p>
              <button
                type="button"
                className="font-semibold text-white underline hover:text-blue-300 transition-colors cursor-pointer"
                onClick={handleNavigateToSignup}
              >
                SignUp
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
