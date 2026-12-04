import CyberGlobe from './CyberGlobe';

export default function AnimatedBackground({ interactiveGlobe = false }) {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      style={{
        background: 'radial-gradient(circle at 76% 52%, #081A35 0%, #061329 52%, #040c1c 100%)',
      }}
    >
      {/* 1. Subtle Digital Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0, 212, 245, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0, 212, 245, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '52px 52px',
          maskImage: 'radial-gradient(ellipse at 65% 50%, rgba(0, 0, 0, 1) 25%, rgba(0, 0, 0, 0.1) 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 65% 50%, rgba(0, 0, 0, 1) 25%, rgba(0, 0, 0, 0.1) 85%)',
        }}
      />

      {/* 2. Soft Blue & Cyan Radial Lighting Behind Right-Side Globe */}
      <div
        className="absolute -bottom-24 -right-24 w-[680px] h-[680px] lg:w-[860px] lg:h-[860px] rounded-full blur-[130px] animate-pulse-glow"
        style={{
          background:
            'radial-gradient(circle at center, rgba(0, 212, 245, 0.22) 0%, rgba(0, 169, 214, 0.12) 45%, transparent 72%)',
        }}
      />

      {/* 3. Digital Cyber Globe Matched to Reference Screenshot Size & Right-Bottom Placement */}
      <div
        className={`fixed bottom-0 right-0 translate-x-[14%] translate-y-[16%] w-[78vw] h-[78vw] opacity-45 sm:opacity-70 sm:w-[64vw] sm:h-[64vw] lg:opacity-100 lg:w-[58vw] lg:h-[58vw] min-w-[360px] min-h-[360px] max-w-[920px] max-h-[920px] z-[1] ${
          interactiveGlobe ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <CyberGlobe className="w-full h-full" interactive={interactiveGlobe} />
      </div>
    </div>
  );
}
