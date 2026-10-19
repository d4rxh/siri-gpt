import React, { useEffect, useRef } from 'react';
import { VoiceState } from '../types';

interface SiriOrbProps {
  state: VoiceState;
  volume: number; // 0 to 1
  frequencies?: number[];
  size?: number;
  onOrbClick?: () => void;
}

export const SiriOrb: React.FC<SiriOrbProps> = ({
  state,
  volume = 0,
  frequencies = [],
  size = 280,
  onOrbClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);
  const currentVolRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Retina display resolution
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const baseRadius = size * 0.32;

    const render = () => {
      // Time step
      const dt = state === 'thinking' ? 0.035 : state === 'speaking' ? 0.024 : 0.016;
      timeRef.current += dt;
      const t = timeRef.current;

      // Smooth volume interpolation for liquid organic response
      currentVolRef.current += (volume - currentVolRef.current) * 0.2;
      const v = Math.min(currentVolRef.current, 1);

      ctx.clearRect(0, 0, size, size);

      // Dynamic scale and distortion based on state
      let scale = 1.0;
      let waveAmp = 0;

      if (state === 'listening') {
        scale = 1.0 + v * 0.35 + Math.sin(t * 2.5) * 0.02;
        waveAmp = 4 + v * 14;
      } else if (state === 'thinking') {
        scale = 0.98 + Math.sin(t * 3.5) * 0.04;
        waveAmp = 6 + Math.sin(t * 4) * 3;
      } else if (state === 'speaking') {
        scale = 1.03 + v * 0.38 + Math.sin(t * 4.5) * 0.03;
        waveAmp = 7 + v * 16;
      } else {
        // idle: calming natural breath
        scale = 1.0 + Math.sin(t * 1.8) * 0.03;
        waveAmp = 2.5 + Math.sin(t * 2) * 1.2;
      }

      const currentRadius = baseRadius * scale;

      // 1. SOFT ETHEREAL OUTER AMBIENT GLOW (Diffused aura)
      const outerAuraRadius = currentRadius * 1.65;
      const auraGrad = ctx.createRadialGradient(cx, cy, currentRadius * 0.5, cx, cy, outerAuraRadius);

      if (state === 'listening') {
        auraGrad.addColorStop(0, `rgba(41, 151, 255, ${0.45 + v * 0.3})`);
        auraGrad.addColorStop(0.5, `rgba(175, 82, 222, ${0.25 + v * 0.2})`);
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (state === 'thinking') {
        auraGrad.addColorStop(0, 'rgba(175, 82, 222, 0.55)');
        auraGrad.addColorStop(0.5, 'rgba(255, 45, 85, 0.3)');
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (state === 'speaking') {
        auraGrad.addColorStop(0, `rgba(255, 45, 85, ${0.5 + v * 0.3})`);
        auraGrad.addColorStop(0.5, `rgba(175, 82, 222, ${0.3 + v * 0.2})`);
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        // idle
        auraGrad.addColorStop(0, 'rgba(41, 151, 255, 0.3)');
        auraGrad.addColorStop(0.6, 'rgba(175, 82, 222, 0.15)');
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerAuraRadius, 0, Math.PI * 2);
      ctx.fill();

      // 2. LIQUID ORGANIC FLUID SPHERE (Harmonic multi-layer surface)
      // Generates a smooth, blobbing, silky spherical surface
      const numPoints = 72;
      ctx.save();
      ctx.beginPath();

      for (let i = 0; i <= numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2;

        // Harmonic waves (smooth sine/cosine superposition, no sharp spikes)
        const w1 = Math.sin(angle * 3 + t * 2.2);
        const w2 = Math.cos(angle * 2 - t * 1.8);
        const w3 = Math.sin(angle * 5 + t * 3.1) * 0.5;

        // Frequency influence from microphone if available
        const freqIdx = i % (frequencies.length || 1);
        const freqVal = (frequencies[freqIdx] || 0) * (state === 'listening' || state === 'speaking' ? 8 : 1);

        const r = currentRadius + (w1 + w2 + w3) * waveAmp + freqVal;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();

      // Fluid interior chromatic gradient (Angle-rotated)
      const gradAngle = t * 0.8;
      const gx1 = cx + Math.cos(gradAngle) * currentRadius;
      const gy1 = cy + Math.sin(gradAngle) * currentRadius;
      const gx2 = cx + Math.cos(gradAngle + Math.PI) * currentRadius;
      const gy2 = cy + Math.sin(gradAngle + Math.PI) * currentRadius;

      const sphereGrad = ctx.createLinearGradient(gx1, gy1, gx2, gy2);

      if (state === 'listening') {
        sphereGrad.addColorStop(0, '#2997ff');
        sphereGrad.addColorStop(0.35, '#00f5d4');
        sphereGrad.addColorStop(0.7, '#af52de');
        sphereGrad.addColorStop(1, '#ff2d55');
      } else if (state === 'thinking') {
        sphereGrad.addColorStop(0, '#af52de');
        sphereGrad.addColorStop(0.35, '#ff2d55');
        sphereGrad.addColorStop(0.7, '#2997ff');
        sphereGrad.addColorStop(1, '#5ac8fa');
      } else if (state === 'speaking') {
        sphereGrad.addColorStop(0, '#ff2d55');
        sphereGrad.addColorStop(0.4, '#af52de');
        sphereGrad.addColorStop(0.75, '#2997ff');
        sphereGrad.addColorStop(1, '#fee440');
      } else {
        // idle
        sphereGrad.addColorStop(0, '#2997ff');
        sphereGrad.addColorStop(0.5, '#af52de');
        sphereGrad.addColorStop(1, '#5ac8fa');
      }

      ctx.fillStyle = sphereGrad;
      ctx.shadowColor = state === 'speaking' ? '#ff2d55' : state === 'thinking' ? '#af52de' : '#2997ff';
      ctx.shadowBlur = 30 + v * 25;
      ctx.fill();
      ctx.restore();

      // 3. INTERNAL SILK WAVE (Adds 3D optical depth and silky translucency)
      ctx.save();
      ctx.beginPath();
      const innerRadius = currentRadius * 0.82;
      for (let i = 0; i <= numPoints; i++) {
        const angle = (i / numPoints) * Math.PI * 2;
        const w1 = Math.cos(angle * 2 + t * 2.5);
        const w2 = Math.sin(angle * 4 - t * 1.5) * 0.4;
        const r = innerRadius + (w1 + w2) * (waveAmp * 0.6);
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      const innerGrad = ctx.createLinearGradient(
        cx - innerRadius * 0.8,
        cy - innerRadius * 0.8,
        cx + innerRadius * 0.8,
        cy + innerRadius * 0.8
      );
      innerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
      innerGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.1)');
      innerGrad.addColorStop(1, 'rgba(0, 0, 0, 0.25)');

      ctx.fillStyle = innerGrad;
      ctx.fill();
      ctx.restore();

      // 4. PRISTINE OPALESCENT CORE (Center glow)
      const coreR = currentRadius * 0.38 * (0.95 + Math.sin(t * 3) * 0.05);
      const coreGrad = ctx.createRadialGradient(
        cx - coreR * 0.25,
        cy - coreR * 0.25,
        0,
        cx,
        cy,
        coreR * 1.3
      );
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      coreGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.6)');
      coreGrad.addColorStop(0.8, 'rgba(255, 255, 255, 0.1)');
      coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 1.3, 0, Math.PI * 2);
      ctx.fill();

      // 5. SUBTLE SPECULAR HIGHLIGHT (Gives realistic liquid glass sheen)
      const specX = cx - currentRadius * 0.32;
      const specY = cy - currentRadius * 0.35;
      const specR = currentRadius * 0.22;
      const specGrad = ctx.createRadialGradient(specX, specY, 0, specX, specY, specR);
      specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
      specGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
      specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.arc(specX, specY, specR, 0, Math.PI * 2);
      ctx.fill();

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [state, volume, frequencies, size]);

  return (
    <div
      onClick={onOrbClick}
      className="relative flex items-center justify-center cursor-pointer select-none transition-transform active:scale-95 group"
      title="Tap to speak"
    >
      <canvas ref={canvasRef} className="rounded-full pointer-events-auto" />
    </div>
  );
};
