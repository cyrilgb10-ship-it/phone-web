"use client";

import { useEffect, useRef } from "react";

const COLORS = [
  "#8052ff",
  "#ffb829",
  "#15846e",
  "#bd83ff",
  "#46a9ff",
  "#ec70c9",
];

export default function DalaParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let animationFrame = 0;

    const particles: {
      x: number;
      y: number;
      size: number;
      color: string;
      speed: number;
      angle: number;
      opacity: number;
    }[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const createParticles = () => {
      particles.length = 0;
      const count = Math.min(560, Math.max(220, Math.floor(width * height / 2300)));

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.sqrt(Math.random());
        const x = 0.5 + Math.cos(angle) * radius * 0.43;
        const y = 0.5 + Math.sin(angle) * radius * 0.34;

        particles.push({
          x,
          y,
          size: Math.random() * 2.1 + 0.6,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          speed: Math.random() * 0.00012 + 0.000035,
          angle: Math.random() * Math.PI * 2,
          opacity: Math.random() * 0.55 + 0.2,
        });
      }
    };

    createParticles();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (const particle of particles) {
        particle.angle += particle.speed;

        const driftX = Math.sin(particle.angle) * 0.008;
        const driftY = Math.cos(particle.angle * 0.8) * 0.008;

        const x = (particle.x + driftX) * width;
        const y = (particle.y + driftY) * height;
        const size = particle.size;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(particle.angle * 0.4);
        ctx.globalAlpha = particle.opacity;
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size, size);
        ctx.lineTo(-size, size);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      animationFrame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-55"
    />
  );
}
