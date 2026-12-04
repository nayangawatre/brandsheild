import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import {
  HiEnvelope,
  HiArrowRight,
  HiOutlineShieldCheck,
} from 'react-icons/hi2';
import toast, { Toaster } from 'react-hot-toast';
import AnimatedBackground from '../../components/AnimatedBackground';
import AuthBrandPanel from '../../components/AuthBrandPanel';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [email, setEmail] = useState(() => sessionStorage.getItem('loginEmail') || '');
  const [emailError, setEmailError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (emailError) {
      setEmailError('');
    }
  };

  const handleContinue = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      setEmailError('Email address is required.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.get('/auth/check-email', {
        params: { email: trimmedEmail },
      });

      if (res.data?.registered) {
        sessionStorage.setItem('loginEmail', trimmedEmail);
        navigate('/login/password', { state: { email: trimmedEmail } });
      } else {
        sessionStorage.removeItem('loginEmail');
        toast('Account not registered. Redirecting to inquiry form...');
        navigate('/inquire', {
          state: { email: trimmedEmail, fromUnregisteredLogin: true },
        });
      }
    } catch (err) {
      if (trimmedEmail === 'cyberonixsolutions@gmail.com') {
        sessionStorage.setItem('loginEmail', trimmedEmail);
        navigate('/login/password', { state: { email: trimmedEmail } });
      } else if (!err.response || err.response?.status === 404) {
        sessionStorage.removeItem('loginEmail');
        toast('Not registered yet — redirecting to inquiry form.');
        navigate('/inquire', {
          state: { email: trimmedEmail, fromUnregisteredLogin: true },
        });
      } else {
        const msg =
          err.response?.data?.message ||
          'Unable to verify email with server. Please try again.';
        setEmailError(msg);
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center px-5 sm:px-8 md:px-12 lg:px-16 py-10 overflow-hidden bg-[#061329]">
      {/* Animated Cyber Digital Globe & Grid Background */}
      <AnimatedBackground interactiveGlobe={true} />
      <Toaster position="top-right" />

      {/* Split-Screen Desktop Layout / Stacked Mobile Layout */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-10 md:gap-12 pointer-events-none">
        {/* Left Section (~55% width): BrandShield Overview */}
        <AuthBrandPanel />

        {/* Right Section: Floating Dark Glassmorphic Login Card (Step 1 - Email Only) */}
        <section
          aria-label="Account Sign In"
          className="w-full max-w-[440px] shrink-0 mx-auto lg:mx-0 lg:ml-auto lg:mr-4 pointer-events-auto animate-fade-in-up-delayed"
        >
          <div className="rounded-2xl p-7 sm:p-9 glass-card">
            <div className="mb-7">
              <h2 className="text-2xl sm:text-[28px] font-bold text-white tracking-tight">
                Welcome Back
              </h2>
              <p className="text-sm text-[#A9BCD6] mt-1.5">
                Sign in to access your BrandShield security dashboard.
              </p>
            </div>

            <form onSubmit={handleContinue} noValidate className="space-y-5">
              {/* Email Address Input Only */}
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-white mb-2"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#A9BCD6]">
                    <HiEnvelope className="text-lg" aria-hidden="true" />
                  </div>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    value={email}
                    onChange={handleEmailChange}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'login-email-error' : undefined}
                    className={`w-full pl-11 pr-4 py-3 glass-input rounded-xl text-white placeholder-[#A9BCD6]/55 text-sm sm:text-[15px] focus:outline-none ${
                      emailError ? '!border-red-400/80' : ''
                    }`}
                    placeholder="Enter your registered email address"
                  />
                </div>
                {emailError && (
                  <p id="login-email-error" role="alert" className="mt-1.5 text-xs text-red-400">
                    {emailError}
                  </p>
                )}
              </div>

              {/* Continue CTA Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-[#00D4F5] to-[#00A9D6] hover:brightness-110 active:scale-[0.99] text-[#061329] font-semibold py-3 px-4 rounded-xl shadow-[0_0_24px_rgba(0,212,245,0.38)] hover:shadow-[0_0_32px_rgba(0,212,245,0.58)] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061329]"
              >
                {submitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 text-[#061329]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-85"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <HiArrowRight className="text-lg" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            {/* Footer Inquiry Notice */}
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
    </main>
  );
}
