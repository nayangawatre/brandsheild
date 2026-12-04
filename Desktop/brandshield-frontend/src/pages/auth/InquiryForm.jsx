import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../../api/axios';
import {
  HiShieldCheck,
  HiUser,
  HiEnvelope,
  HiPhone,
  HiBuildingOffice2,
  HiGlobeAlt,
  HiArrowRight,
  HiCheckCircle,
} from 'react-icons/hi2';
import toast, { Toaster } from 'react-hot-toast';
import AnimatedBackground from '../../components/AnimatedBackground';

const WEB3FORMS_ACCESS_KEY = '076b92e9-e5ee-4b90-a01d-577b4b91bd7b';

export default function InquiryForm() {
  const location = useLocation();
  const prefilledEmail = location.state?.email || '';
  const fromUnregisteredLogin = Boolean(location.state?.fromUnregisteredLogin);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(prefilledEmail);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phoneNumber.trim();
    const trimmedCompany = companyName.trim();
    const trimmedWebsite = companyWebsite.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !trimmedCompany) {
      toast.error('Please complete all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const web3Promise = fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `BrandShield Access Inquiry - ${trimmedName} (${trimmedCompany})`,
          from_name: 'BrandShield Access Inquiry',
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          company: trimmedCompany,
          website: trimmedWebsite || 'N/A',
          message: trimmedMessage || 'No additional notes provided',
        }),
      }).then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Web3Forms submission failed');
        }
        return data;
      });

      const backendPromise = api.post('/inquiries', {
        fullName: trimmedName,
        email: trimmedEmail,
        phoneNumber: trimmedPhone,
        companyName: trimmedCompany,
        companyWebsite: trimmedWebsite || null,
        message: trimmedMessage || null,
      });

      const [web3Outcome, backendOutcome] = await Promise.allSettled([
        web3Promise,
        backendPromise,
      ]);

      if (web3Outcome.status === 'fulfilled' || backendOutcome.status === 'fulfilled') {
        setSubmitted(true);
        toast.success('Inquiry submitted successfully!');
      } else {
        const msg =
          web3Outcome.reason?.message ||
          backendOutcome.reason?.response?.data?.message ||
          'Failed to submit inquiry. Please try again.';
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden bg-[#061329]">
      <AnimatedBackground interactiveGlobe={true} />
      <Toaster position="top-right" />

      <div className="relative z-10 w-full max-w-lg">
        {/* Brand Header */}
        <div className="flex items-center justify-center gap-3 mb-7">
          <div className="w-10 h-10 rounded-lg bg-[#0f1a3d] border border-slate-700/80 flex items-center justify-center">
            <HiShieldCheck className="text-cyan-400 text-2xl" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Brand<span className="text-cyan-400">Shield</span>
            </h1>
            <p className="text-xs text-slate-400">Brand Protection & Threat Intelligence</p>
          </div>
        </div>

        {/* Confirmation Screen */}
        {submitted ? (
          <div className="relative rounded-2xl p-8 sm:p-9 glass-card text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 mb-4 shadow-xl shadow-emerald-500/20">
              <HiCheckCircle className="text-3xl" />
            </div>

            <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
              Inquiry Submitted Successfully!
            </h2>

            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              Thank you, <span className="font-semibold text-cyan-300">{fullName}</span>. Your organization request for{' '}
              <span className="font-semibold text-cyan-300">{companyName}</span> has been received by our security operations team.
            </p>

            <div className="p-4 rounded-xl glass-input text-left space-y-2 mb-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Next Steps
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                1. Our administrator will review your inquiry and <span className="text-white font-medium">contact you shortly</span> via email (<span className="text-cyan-300">{email}</span>) or mobile (<span className="text-cyan-300">{phoneNumber}</span>).
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                2. Once your organization is verified, the administrator will provision your login credentials.
              </p>
            </div>

            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 w-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition-colors text-sm cursor-pointer"
            >
              Return to Login Portal
            </Link>
          </div>
        ) : (
          /* Glassmorphic Access Inquiry Form */
          <div className="relative rounded-2xl p-7 sm:p-8 glass-card">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-white tracking-tight">Request platform access</h2>
              <p className="text-xs text-slate-300/80 mt-1">
                Submit your organization details to inquire for an enterprise account
              </p>
              {fromUnregisteredLogin && prefilledEmail && (
                <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-[#00D4F5]/10 border border-[#00D4F5]/30 text-xs text-cyan-200">
                  No registered account found for <span className="font-semibold text-white">{prefilledEmail}</span>. Submit an inquiry below and our admin will provision your access.
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Personal Details */}
              <div className="pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 mb-3">
                  <HiUser className="text-sm" /> Contact Person Details
                </span>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                      Full Name *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <HiUser className="text-lg" />
                      </div>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
                        placeholder="e.g. Rahul Patil"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                        Business Email *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <HiEnvelope className="text-lg" />
                        </div>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
                          placeholder="name@company.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                        Mobile Number *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <HiPhone className="text-lg" />
                        </div>
                        <input
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          required
                          className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
                          placeholder="+91 98765 43210"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Company Details */}
              <div className="pt-3 border-t border-white/10">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 mb-3">
                  <HiBuildingOffice2 className="text-sm" /> Company Details
                </span>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                      Company Name *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <HiBuildingOffice2 className="text-lg" />
                      </div>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        required
                        className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
                        placeholder="e.g. Demo Organization Pvt Ltd"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                      Company Website / Monitored Domain
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <HiGlobeAlt className="text-lg" />
                      </div>
                      <input
                        type="text"
                        value={companyWebsite}
                        onChange={(e) => setCompanyWebsite(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
                        placeholder="https://example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                      Monitoring Requirements / Notes
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={2}
                      className="w-full px-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none resize-none"
                      placeholder="e.g. Need typosquatting and impersonation defense for our brands."
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                {submitting ? (
                  <span>Submitting inquiry...</span>
                ) : (
                  <>
                    <span>Submit inquiry</span>
                    <HiArrowRight className="text-base" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-7 pt-5 border-t border-white/10 text-center text-xs text-slate-300">
              Already have an approved account?{' '}
              <Link
                to="/login"
                className="text-cyan-400 hover:text-cyan-300 font-semibold transition hover:underline"
              >
                Sign in here
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
