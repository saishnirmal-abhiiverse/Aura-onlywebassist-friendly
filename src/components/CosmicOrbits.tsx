import React from 'react';

interface CosmicOrbitsProps {
  activeLevel: number;
  isLive: boolean;
}

export const CosmicOrbits: React.FC<CosmicOrbitsProps> = ({ activeLevel, isLive }) => {
  const pulseFactor = isLive ? 1 + activeLevel * 0.15 : 1;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* Deep ambient radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-[160px] opacity-40 transition-all duration-300"
        style={{
          background: isLive
            ? `radial-gradient(circle, rgba(59, 130, 246, ${0.35 + activeLevel * 0.3}) 0%, rgba(30, 58, 138, 0.2) 60%, transparent 80%)`
            : 'radial-gradient(circle, rgba(30, 58, 138, 0.25) 0%, rgba(15, 23, 42, 0.1) 70%, transparent 80%)',
          transform: `translate(-50%, -50%) scale(${pulseFactor})`,
        }}
      />

      {/* SVG Cosmic Dotted Orbits matching the reference screenshot */}
      <svg
        className="w-full h-full absolute inset-0 opacity-80"
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="orbitGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#60a5fa" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Orbit Path 1: Large sweeping tilted ellipse extending across top-left to bottom-right */}
        <path
          d="M 180 80 C 450 -60, 960 40, 1180 340 C 1320 540, 1260 820, 940 880 C 620 940, 240 760, 200 480 C 170 280, 480 60, 900 60 C 1200 60, 1350 320, 1300 580"
          stroke="rgba(147, 197, 253, 0.45)"
          strokeWidth="1.25"
          strokeDasharray="3 7"
          className="transition-all duration-700"
          style={{
            strokeDashoffset: isLive ? 12 : 0,
            opacity: 0.6 + activeLevel * 0.4,
          }}
        />

        {/* Orbit Path 2: Inner loop embracing the central capsule */}
        <ellipse
          cx="720"
          cy="450"
          rx="380"
          ry="280"
          transform="rotate(-28 720 450)"
          stroke="rgba(147, 197, 253, 0.4)"
          strokeWidth="1.2"
          strokeDasharray="2.5 6.5"
          className="transition-all duration-500"
          style={{
            opacity: 0.7 + activeLevel * 0.3,
          }}
        />

        {/* Orbit Path 3: Steeper vertical tilted track */}
        <ellipse
          cx="760"
          cy="440"
          rx="480"
          ry="220"
          transform="rotate(42 760 440)"
          stroke="rgba(147, 197, 253, 0.35)"
          strokeWidth="1.1"
          strokeDasharray="2 8"
          style={{
            opacity: 0.5 + activeLevel * 0.3,
          }}
        />

        {/* Orbit Path 4: Soft background wide counter-orbit */}
        <ellipse
          cx="680"
          cy="460"
          rx="560"
          ry="320"
          transform="rotate(-15 680 460)"
          stroke="rgba(96, 165, 250, 0.25)"
          strokeWidth="1"
          strokeDasharray="3 9"
        />
      </svg>
    </div>
  );
};
