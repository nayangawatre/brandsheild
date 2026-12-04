import { useState, useEffect } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiLockClosed,
  HiArrowRight,
  HiArrowLeft,
  HiEnvelope,
  HiEye,
  HiEyeSlash,
  HiOutlineShieldCheck,
  HiXMark,
} from 'react-icons/hi2';
import toast, { Toaster } from 'react-hot-toast';
import AnimatedBackground from '../../components/AnimatedBackground';
import AuthBrandPanel from '../../components/AuthBrandPanel';

export default function LoginPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const email = location.state?.email || sessionStorage.getItem('loginEmail') || '';
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (!forgotOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setForgotOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [forgotOpen]);

  if (!email) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      setErrorMsg('Password is required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const userData = await login(email, password);
      sessionStorage.removeItem('loginEmail');
      toast.success('Welcome back to BrandShield');
      navigate(userData?.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Invalid password. Please check your credentials and try again.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center px-5 sm:px-8 md:px-12 lg:px-16 py-10 overflow-hidden bg-[#061329]">
      <AnimatedBackground interactiveGlobe={true} />
      <Toaster position="top-right" />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-10 md:gap-12 pointer-events-none">
        <AuthBrandPanel />

        {/* Right Section: Step 2 - Password Card */}
        <section
          aria-label="Password Verification"
          className="w-full max-w-[440px] shrink-0 mx-auto lg:mx-0 lg:ml-auto lg:mr-4 pointer-events-auto animate-fade-in-up-delayed"
        >
          <div className="rounded-2xl p-7 sm:p-9 glass-card">
            <div className="mb-6">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A9BCD6] hover:text-[#00D4F5] transition-colors mb-4"
              >
                <HiArrowLeft className="text-sm" />
                <span>Back</span>
              </Link>
              <h2 className="text-2xl sm:text-[28px] font-bold text-white tracking-tight">
                Welcome Back
              </h2>
              <p className="text-sm text-[#A9BCD6] mt-1.5">
                Enter your password to access your BrandShield security dashboard.
              </p>
            </div>

            {/* Selected Email Pill */}
            <div className="mb-5 px-3.5 py-2.5 rounded-xl glass-input flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <HiEnvelope className="text-[#00D4F5] text-base shrink-0" aria-hidden="true" />
                <span className="text-sm text-white truncate">{email}</span>
              </div>
              <Link
                to="/login"
                className="text-xs font-medium text-[#00D4F5] hover:text-cyan-300 shrink-0 hover:underline"
              >
                Change
              </Link>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-5 px-4 py-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs sm:text-sm"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-white mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A9BCD6]">
                    <HiLockClosed className="text-lg" aria-hidden="true" />
                  </div>
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoFocus
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    aria-invalid={Boolean(errorMsg)}
                    className={`w-full pl-11 pr-11 py-3 glass-input rounded-xl text-white placeholder-[#A9BCD6]/55 text-sm sm:text-[15px] focus:outline-none ${
                      errorMsg ? '!border-red-400/80' : ''
                    }`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#A9BCD6] hover:text-[#00D4F5] transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <HiEyeSlash className="text-lg" aria-hidden="true" />
                    ) : (
                      <HiEye className="text-lg" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="mt-2.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-xs sm:text-[13px] font-medium text-[#00D4F5] hover:text-cyan-300 hover:underline transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-[#00D4F5] to-[#00A9D6] hover:brightness-110 active:scale-[0.99] text-[#061329] font-semibold py-3 px-4 rounded-xl shadow-[0_0_24px_rgba(0,212,245,0.38)] hover:shadow-[0_0_32px_rgba(0,212,245,0.58)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base cursor-pointer"
              >
                {submitting ? (
                  <span>Signing In...</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <HiArrowRight className="text-lg" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#00D4F5]/20 flex flex-col items-center gap-2 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs text-[#A9BCD6]">
                <HiOutlineShieldCheck className="text-[#00D4F5] text-sm" aria-hidden="true" />
                <span>Secure access &middot; Authorized personnel only</span>
              </div>
              <div className="text-xs text-[#A9BCD6]/85">
                Not registered yet?{' '}
                <Link
                  to="/inquire"
                  className="text-[#00D4F5] hover:text-cyan-300 font-medium hover:underline"
                >
                  Submit an inquiry
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040c1c]/75 backdrop-blur-sm"
          onClick={() => setForgotOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6 sm:p-7 glass-card relative animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              aria-label="Close password recovery dialog"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#A9BCD6] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <HiXMark className="text-lg" />
            </button>

            <h3 id="forgot-password-title" className="text-lg font-bold text-white">
              Password Recovery
            </h3>
            <p className="text-sm text-[#A9BCD6] mt-2 leading-relaxed">
              For enterprise security compliance, BrandShield account passwords are managed and reset through your organization administrator.
            </p>
            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#A9BCD6] hover:text-white border border-slate-700/80 hover:border-slate-500 transition-colors cursor-pointer"
              >
                Close
              </button>
              <Link
                to="/inquire"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-[#00D4F5] to-[#00A9D6] text-[#061329] hover:brightness-110 transition-all"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
