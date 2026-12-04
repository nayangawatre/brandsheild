import {
  HiOutlineShieldCheck,
  HiMagnifyingGlass,
  HiOutlineBell,
} from 'react-icons/hi2';

const FEATURES = [
  {
    icon: HiOutlineShieldCheck,
    title: 'Domain & Brand Monitoring',
    description: 'Detect suspicious domains and brand impersonation.',
  },
  {
    icon: HiMagnifyingGlass,
    title: 'Threat Detection',
    description: 'Identify fraudulent websites and digital threats.',
  },
  {
    icon: HiOutlineBell,
    title: 'Real-Time Alerts',
    description: 'Receive timely notifications when threats are detected.',
  },
];

export default function AuthBrandPanel() {
  return (
    <section
      aria-label="BrandShield Overview"
      className="w-full lg:w-[55%] max-w-[640px] flex flex-col justify-center pointer-events-auto animate-fade-in-up"
    >
      {/* Top Logo & Tagline */}
      <div className="flex items-center gap-3.5 pb-6 border-b border-[#00D4F5]/20">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
          <svg
            viewBox="0 0 40 44"
            className="w-11 h-11 drop-shadow-[0_0_14px_rgba(0,212,245,0.55)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bsShieldGrad" x1="4" y1="2" x2="36" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#00D4F5" />
                <stop offset="100%" stopColor="#00A9D6" />
              </linearGradient>
            </defs>
            <path
              d="M20 2.5L4.5 8.8V20.5C4.5 30.8 11.1 39.7 20 42C28.9 39.7 35.5 30.8 35.5 20.5V8.8L20 2.5Z"
              stroke="url(#bsShieldGrad)"
              strokeWidth="3.2"
              strokeLinejoin="round"
              fill="rgba(0, 212, 245, 0.12)"
            />
            <path
              d="M13.5 22.2L18 26.7L27.5 16.5"
              stroke="#00D4F5"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <div className="text-3xl sm:text-[34px] font-bold tracking-tight leading-none text-white">
            Brand<span className="text-[#00D4F5]">Shield</span>
          </div>
          <p className="text-sm text-[#A9BCD6] mt-1">Your Brand, Our Shield.</p>
        </div>
      </div>

      {/* Main Heading & Description */}
      <div className="pt-7 space-y-5">
        <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-bold text-white tracking-tight leading-[1.15]">
          Protecting Your Brand
          <br />
          in the{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D4F5] via-[#38e8ff] to-[#00A9D6]">
            Digital World.
          </span>
        </h1>

        <p className="text-[#A9BCD6] text-base sm:text-[17px] leading-relaxed max-w-[540px]">
          BrandShield continuously monitors the digital landscape to identify fake websites, domain impersonation, and online threats targeting your brand.
        </p>
      </div>

      {/* Three Feature Highlights */}
      <div className="mt-8 space-y-5">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <div key={title} className="group flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00D4F5]/10 border border-[#00D4F5]/35 shadow-[0_0_16px_rgba(0,212,245,0.12)] group-hover:border-[#00D4F5]/80 group-hover:bg-[#00D4F5]/15 group-hover:shadow-[0_0_22px_rgba(0,212,245,0.3)] group-hover:scale-105 transition-all duration-300 flex items-center justify-center shrink-0">
              <Icon className="text-[#00D4F5] text-xl" aria-hidden="true" />
            </div>
            <div className="pt-0.5">
              <h3 className="text-base sm:text-[17px] font-semibold text-white leading-snug group-hover:text-[#00D4F5] transition-colors">
                {title}
              </h3>
              <p className="text-sm text-[#A9BCD6] mt-0.5 leading-snug">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Attribution */}
      <footer className="mt-10 pt-5 border-t border-[#00D4F5]/20 text-xs sm:text-[13px] text-[#A9BCD6]/90">
        &copy; 2026 BrandShield. All rights reserved. &nbsp;|&nbsp; Powered by CyberOnix Solutions
      </footer>
    </section>
  );
}
