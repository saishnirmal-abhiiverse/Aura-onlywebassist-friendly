import React, { useEffect, useRef } from 'react';
import { AuraState } from '../types/aura';

interface AuraOrbProps {
  state: AuraState;
  audioLevel: number; // 0 to 1
  onClick?: () => void;
  size?: number;
}

export const AuraOrb: React.FC<AuraOrbProps> = ({
  state,
  audioLevel,
  onClick,
  size = 320,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const stateRef = useRef(state);
  const audioLevelRef = useRef(audioLevel);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    audioLevelRef.current = audioLevel;
  }, [audioLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const particles: Array<{ x: number; y: number; size: number; speed: number; angle: number; radius: number; color: string }> = [];

    // Initialize ambient particles
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: 0,
        y: 0,
        size: 1 + Math.random() * 2,
        speed: 0.005 + Math.random() * 0.015,
        angle: Math.random() * Math.PI * 2,
        radius: 60 + Math.random() * 70,
        color: i % 2 === 0 ? 'rgba(56, 189, 248, 0.6)' : 'rgba(168, 85, 247, 0.6)',
      });
    }

    const render = () => {
      time += 0.03;
      const currentState = stateRef.current;
      const currentAudio = audioLevelRef.current;

      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Determine palette based on state
      let color1 = 'rgba(6, 182, 212, ';    // cyan
      let color2 = 'rgba(147, 51, 234, ';   // purple
      let color3 = 'rgba(59, 130, 246, ';   // blue

      let pulse = Math.sin(time * 1.5) * 6;
      let coreScale = 1;

      if (currentState === 'listening') {
        color1 = 'rgba(16, 185, 129, ';   // emerald
        color2 = 'rgba(6, 182, 212, ';    // cyan
        color3 = 'rgba(99, 102, 241, ';   // indigo
        coreScale = 1 + currentAudio * 0.45;
        pulse = Math.sin(time * 4) * (8 + currentAudio * 20);
      } else if (currentState === 'thinking') {
        color1 = 'rgba(168, 85, 247, ';   // purple
        color2 = 'rgba(236, 72, 153, ';   // pink
        color3 = 'rgba(99, 102, 241, ';   // indigo
        pulse = Math.sin(time * 3) * 10;
        coreScale = 1.05;
      } else if (currentState === 'searching') {
        color1 = 'rgba(14, 165, 233, ';   // sky
        color2 = 'rgba(245, 158, 11, ';   // amber
        color3 = 'rgba(16, 185, 129, ';   // emerald
        pulse = Math.sin(time * 3.5) * 8;
      } else if (currentState === 'acting') {
        color1 = 'rgba(245, 158, 11, ';   // amber
        color2 = 'rgba(249, 115, 22, ';   // orange
        color3 = 'rgba(6, 182, 212, ';    // cyan
        pulse = Math.sin(time * 3) * 12;
      } else if (currentState === 'speaking') {
        color1 = 'rgba(56, 189, 248, ';   // light blue
        color2 = 'rgba(168, 85, 247, ';   // violet
        color3 = 'rgba(236, 72, 153, ';   // magenta
        coreScale = 1 + currentAudio * 0.4;
        pulse = Math.sin(time * 3.5) * (10 + currentAudio * 22);
      } else if (currentState === 'error') {
        color1 = 'rgba(239, 68, 68, ';    // red
        color2 = 'rgba(249, 115, 22, ';   // orange
        color3 = 'rgba(185, 28, 28, ';
        pulse = Math.sin(time * 5) * 5;
      } else if (currentState === 'confirmation') {
        color1 = 'rgba(245, 158, 11, ';   // amber
        color2 = 'rgba(16, 185, 129, ';   // emerald
        color3 = 'rgba(59, 130, 246, ';
        pulse = Math.sin(time * 2) * 6;
      }

      const baseRadius = 88 * coreScale + pulse;

      // 1. Outermost Ambient Glow
      const ambientGrad = ctx.createRadialGradient(
        centerX, centerY, baseRadius * 0.3,
        centerX, centerY, baseRadius * 2.2
      );
      ambientGrad.addColorStop(0, `${color1}0.25)`);
      ambientGrad.addColorStop(0.5, `${color2}0.12)`);
      ambientGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = ambientGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 2. Orbital Gyroscope Rings
      ctx.save();
      ctx.translate(centerX, centerY);

      const ringCount = currentState === 'thinking' ? 4 : 3;
      for (let r = 0; r < ringCount; r++) {
        ctx.beginPath();
        const rotSpeed = currentState === 'thinking' ? (time * 1.8 * (r % 2 === 0 ? 1 : -1)) : (time * 0.6 * (r % 2 === 0 ? 1 : -1));
        const ringRad = baseRadius + (r * 18);
        ctx.arc(0, 0, ringRad, rotSpeed, rotSpeed + Math.PI * 1.3);
        ctx.strokeStyle = r === 0 ? `${color1}0.4)` : `${color2}0.25)`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 16]);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Floating Sparkle Particles
      particles.forEach((p) => {
        p.angle += p.speed * (currentState === 'thinking' ? 2.5 : 1);
        const px = centerX + Math.cos(p.angle) * (p.radius * coreScale);
        const py = centerY + Math.sin(p.angle) * (p.radius * coreScale);

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // 4. Central Chromatic Plasma Sphere
      const grad = ctx.createRadialGradient(
        centerX - baseRadius * 0.25,
        centerY - baseRadius * 0.25,
        baseRadius * 0.1,
        centerX,
        centerY,
        baseRadius
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      grad.addColorStop(0.2, `${color1}0.85)`);
      grad.addColorStop(0.6, `${color2}0.75)`);
      grad.addColorStop(0.9, `${color3}0.4)`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0.1)');

      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.shadowColor = `${color1}0.7)`;
      ctx.shadowBlur = 28 + (currentAudio * 25);
      ctx.fill();
      ctx.restore();

      // 5. Specular Sheen / Glass Highlight
      ctx.beginPath();
      ctx.ellipse(
        centerX - baseRadius * 0.28,
        centerY - baseRadius * 0.28,
        baseRadius * 0.38,
        baseRadius * 0.2,
        Math.PI / 4,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fill();

      // 6. Sound Reactive Acoustic Halo (When listening or speaking)
      if (currentState === 'listening' || currentState === 'speaking') {
        const waves = 3;
        for (let w = 1; w <= waves; w++) {
          const waveRadius = baseRadius + (w * 16 * (1 + currentAudio));
          ctx.beginPath();
          ctx.arc(centerX, centerY, waveRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `${color1}${Math.max(0.08, (0.4 - w * 0.1) * (0.6 + currentAudio))})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
      }

      animRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animRef.current) {
        cancelAnimationFrame(animRef.current);
      }
    };
  }, []);

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label="Aura Central Assistant Orb"
      className="relative flex items-center justify-center cursor-pointer select-none group transition-transform duration-300 active:scale-95"
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="w-full h-full pointer-events-auto"
      />
      {/* Subtle hover pulse indicator */}
      <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none ring-1 ring-cyan-500/20" />
    </div>
  );
};
