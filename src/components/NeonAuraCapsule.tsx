import React from 'react';
import { LiveSessionStatus } from '../hooks/useLiveSession';

interface NeonAuraCapsuleProps {
  status: LiveSessionStatus;
  audioLevel: number; // 0 to 1
  onClick: () => void;
}

export const NeonAuraCapsule: React.FC<NeonAuraCapsuleProps> = ({
  status,
  audioLevel,
  onClick,
}) => {
  const isSpeaking = status === 'speaking';
  const isListening = status === 'listening';
  const isConnecting = status === 'connecting';
  const isLive = isListening || isSpeaking;

  // Compute dynamic scale and glow based on audio energy
  const scale = isLive ? 1 + audioLevel * 0.12 : isConnecting ? 1.02 : 1;
  const glowIntensity = isLive
    ? 0.7 + audioLevel * 0.6
    : isConnecting
    ? 0.55
    : 0.45;

  return (
    <div className="relative flex items-center justify-center my-auto z-10 select-none">
      {/* Outer ambient electric flare */}
      <div
        className="absolute w-[440px] sm:w-[540px] h-[200px] sm:h-[240px] rounded-[100px] pointer-events-none transition-all duration-150"
        style={{
          background: isSpeaking
            ? 'radial-gradient(ellipse at center, rgba(96, 165, 250, 0.45) 0%, rgba(59, 130, 246, 0.2) 50%, transparent 75%)'
            : isListening
            ? 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.4) 0%, rgba(37, 99, 235, 0.2) 50%, transparent 75%)'
            : 'radial-gradient(ellipse at center, rgba(59, 130, 246, 0.25) 0%, transparent 70%)',
          filter: `blur(${35 + audioLevel * 25}px)`,
          transform: `scale(${scale * 1.15})`,
          opacity: glowIntensity,
        }}
      />

      {/* Main Interactive Neon Pill Button */}
      <button
        onClick={onClick}
        aria-label="Toggle AURA Live Voice Session"
        className="relative group cursor-pointer focus:outline-none transition-transform duration-200 active:scale-95"
        style={{
          transform: `scale(${scale})`,
        }}
      >
        <div
          className="relative flex items-center justify-center w-[300px] sm:w-[390px] md:w-[440px] h-[105px] sm:h-[135px] md:h-[145px] rounded-[70px] sm:rounded-[85px] bg-gradient-to-b from-[#070b16] via-[#05070e] to-[#020308] transition-all duration-150 overflow-hidden"
          style={{
            border: `2px solid rgba(147, 197, 253, ${0.85 + audioLevel * 0.15})`,
            boxShadow: `
              0 0 ${35 + audioLevel * 45}px rgba(59, 130, 246, ${glowIntensity}),
              0 0 ${75 + audioLevel * 60}px rgba(37, 99, 235, ${glowIntensity * 0.7}),
              inset 0 0 ${25 + audioLevel * 25}px rgba(96, 165, 250, 0.35)
            `,
          }}
        >
          {/* Subtle interior glossy electric highlight */}
          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-blue-500/5 to-blue-400/10 pointer-events-none" />

          {/* Electric Edge Light Arc */}
          <div
            className="absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-200 to-transparent opacity-80"
          />

          {/* Typographic Centerpiece matching image: "A U R A" */}
          <div className="relative flex items-center justify-center tracking-[0.45em] sm:tracking-[0.6em] text-2xl sm:text-4xl md:text-[42px] font-semibold select-none">
            <span
              className="text-white font-['Outfit',sans-serif] transition-all duration-150"
              style={{
                textShadow: `
                  0 0 10px rgba(255, 255, 255, 0.9),
                  0 0 25px rgba(147, 197, 253, 0.9),
                  0 0 45px rgba(59, 130, 246, 0.8)
                `,
              }}
            >
              A U R A
            </span>
          </div>

          {/* Dynamic pulsing wave effect when speaking */}
          {isLive && (
            <div
              className="absolute inset-0 rounded-[85px] border border-cyan-300 pointer-events-none transition-opacity duration-150"
              style={{
                opacity: 0.15 + audioLevel * 0.45,
                transform: `scale(${1 + audioLevel * 0.05})`,
              }}
            />
          )}
        </div>
      </button>
    </div>
  );
};
