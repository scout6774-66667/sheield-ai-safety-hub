import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import logoImg from "@/assets/logo-cinematic.png";

export type IntroStage = "checking" | "playing" | "exiting" | "complete";

interface CinematicLogoIntroProps {
  stage: IntroStage;
  onExit: () => void;
  onComplete: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  targetAlpha: number;
  color: string;
  angle: number;
  speed: number;
  orbitRadius: number;
}

interface RibbonPoint {
  x: number;
  y: number;
  phase: number;
  speed: number;
  amplitude: number;
  color: string;
}

const PARTICLE_COLORS = [
  "rgba(224, 40, 116, ", // Vivid Magenta
  "rgba(155, 44, 138, ", // Royal Plum/Purple
  "rgba(168, 85, 247, ", // Violet
  "rgba(251, 113, 133, ", // Rose Pink
  "rgba(253, 224, 71, ", // Warm Amber
];

export function CinematicLogoIntro({ stage, onExit, onComplete }: CinematicLogoIntroProps) {
  const [phase, setPhase] = useState<"ambient" | "reveal" | "hold">("ambient");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const hasDismissedRef = useRef<boolean>(false);
  const safetyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Idempotent exit handler
  const dismissIntro = useCallback(() => {
    if (hasDismissedRef.current) return;
    hasDismissedRef.current = true;

    // Remove locking classes
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("sheield-intro-active", "sheield-intro-pending");
      document.documentElement.classList.add("sheield-intro-bypassed");
      document.body.style.overflow = "";
    }

    // Cancel animation frame immediately to release GPU resources
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    // Begin controlled exit transition
    onExit();

    // After 550ms fadeout, signal completion to unmount
    setTimeout(() => {
      onComplete();
    }, 550);
  }, [onExit, onComplete]);

  // Phase scheduling when stage is 'playing': 0-2s ambient, 2-5s reveal, 5-6.8s hold, 6.8s exit
  useEffect(() => {
    if (stage !== "playing") return;

    // Phase transitions
    const t1 = setTimeout(() => setPhase("reveal"), 2000);
    const t2 = setTimeout(() => setPhase("hold"), 5000);
    const t3 = setTimeout(() => dismissIntro(), 6800);

    // Hard safety timeout (8.5s maximum) to guarantee site is never blocked
    safetyTimeoutRef.current = setTimeout(() => {
      dismissIntro();
    }, 8500);

    // Escape key listener for instant skip
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismissIntro();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [stage, dismissIntro]);

  // Canvas particle and flowing light trail renderer
  useEffect(() => {
    if (stage !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Initialize Particles
    const particles: Particle[] = [];
    const PARTICLE_COUNT = 90;
    const centerX = width / 2;
    const centerY = height / 2;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 50 + Math.random() * Math.max(width, height) * 0.45;
      particles.push({
        x: centerX + Math.cos(angle) * dist,
        y: centerY + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: 0.8 + Math.random() * 2.2,
        alpha: 0.1 + Math.random() * 0.6,
        targetAlpha: 0.2 + Math.random() * 0.8,
        color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
        angle: angle,
        speed: 0.005 + Math.random() * 0.015,
        orbitRadius: 100 + Math.random() * 120,
      });
    }

    // Initialize flowing light ribbons
    const ribbons: RibbonPoint[] = [
      {
        x: 0,
        y: height * 0.48,
        phase: 0,
        speed: 0.018,
        amplitude: 60,
        color: "rgba(224,40,116,0.6)",
      },
      {
        x: 0,
        y: height * 0.52,
        phase: 2.1,
        speed: 0.014,
        amplitude: 85,
        color: "rgba(155,44,138,0.5)",
      },
      {
        x: 0,
        y: height * 0.55,
        phase: 4.2,
        speed: 0.022,
        amplitude: 45,
        color: "rgba(251,113,133,0.5)",
      },
      {
        x: 0,
        y: height * 0.45,
        phase: 1.2,
        speed: 0.016,
        amplitude: 70,
        color: "rgba(253,224,71,0.35)",
      },
    ];

    startTimeRef.current = performance.now();

    const render = (time: number) => {
      const elapsed = time - startTimeRef.current;
      const progress = Math.min(elapsed / 7000, 1);

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // 1. Subtle horizontal floor reflection line & ground glow
      const floorY = cy + Math.min(width, height) * 0.26;
      const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
      floorGrad.addColorStop(0, "rgba(155, 44, 138, 0.08)");
      floorGrad.addColorStop(0.3, "rgba(224, 40, 116, 0.04)");
      floorGrad.addColorStop(1, "rgba(7, 3, 11, 0.95)");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, floorY, width, height - floorY);

      // Subtle anamorphic horizontal flare in center
      const flareAlpha = progress < 0.3 ? progress * 1.5 : Math.max(0.05, 0.45 - progress * 0.4);
      const flareGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, width * 0.55);
      flareGrad.addColorStop(0, `rgba(224, 40, 116, ${flareAlpha * 0.4})`);
      flareGrad.addColorStop(0.35, `rgba(155, 44, 138, ${flareAlpha * 0.25})`);
      flareGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = flareGrad;
      ctx.fillRect(0, cy - 100, width, 200);

      // 2. Flowing light ribbons (smooth Bézier trails)
      if (progress < 0.85) {
        const ribbonFade = progress < 0.2 ? progress / 0.2 : Math.max(0, (0.85 - progress) / 0.65);
        ctx.save();
        ctx.globalCompositeOperation = "screen";

        ribbons.forEach((ribbon) => {
          ribbon.phase += ribbon.speed;
          ctx.beginPath();
          ctx.moveTo(0, ribbon.y);

          const step = width / 6;
          for (let x = 0; x <= width; x += step) {
            const currentWave =
              Math.sin(ribbon.phase + (x / width) * Math.PI * 3) * ribbon.amplitude;
            const midX = x + step / 2;
            const nextWave =
              Math.sin(ribbon.phase + (midX / width) * Math.PI * 3) * ribbon.amplitude;
            ctx.quadraticCurveTo(x, ribbon.y + currentWave, midX, ribbon.y + nextWave);
          }

          ctx.strokeStyle = ribbon.color.replace(/[\d.]+\)$/, `${ribbonFade * 0.6})`);
          ctx.lineWidth = 2.5;
          ctx.shadowColor = "rgba(224, 40, 116, 0.6)";
          ctx.shadowBlur = 18;
          ctx.stroke();
        });
        ctx.restore();
      }

      // 3. Floating and vortex-converging particles
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      particles.forEach((p) => {
        // Between 1.5s (progress ~0.21) and 4.8s (progress ~0.68), particles swirl inward
        if (progress > 0.18 && progress < 0.72) {
          p.angle += p.speed * 2.2;
          const targetX = cx + Math.cos(p.angle) * p.orbitRadius;
          const targetY = cy + Math.sin(p.angle) * (p.orbitRadius * 1.15) - 10;
          p.x += (targetX - p.x) * 0.055;
          p.y += (targetY - p.y) * 0.055;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        // Pulse alpha
        p.alpha += (p.targetAlpha - p.alpha) * 0.03;
        if (Math.abs(p.targetAlpha - p.alpha) < 0.05) {
          p.targetAlpha = 0.2 + Math.random() * 0.75;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowColor = p.color + "0.8)";
        ctx.shadowBlur = 10;
        ctx.fill();
      });

      ctx.restore();

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [stage]);

  if (stage === "complete") {
    return null;
  }

  const isExiting = stage === "exiting";

  return (
    <div
      id="sheield-intro-stage"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#07030b] overflow-hidden select-none pointer-events-auto transition-opacity duration-550 ease-out ${
        isExiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background: "radial-gradient(circle at 50% 48%, #140722 0%, #090310 50%, #050208 100%)",
      }}
    >
      {/* During 'checking', render only the lightweight matching dark background */}
      {stage !== "checking" && (
        <>
          {/* Particle Canvas */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

          {/* Ambient Radial Vignette & Glow */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(224,40,116,0.15)_0%,rgba(155,44,138,0.12)_35%,transparent_70%)]" />

          {/* Skip intro button (Discreet glassmorphism pill) */}
          <button
            type="button"
            onClick={dismissIntro}
            className="absolute top-5 right-5 sm:top-8 sm:right-8 z-50 flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-medium tracking-wider text-white/80 hover:text-white border border-white/20 backdrop-blur-md transition-all cursor-pointer shadow-lg select-none group"
            aria-label="Skip intro"
          >
            <span>Skip intro</span>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono bg-white/15 rounded border border-white/25 text-white/70 group-hover:text-white">
              Esc
            </kbd>
          </button>

          {/* Central Logo Stage with Gentle Camera Push-in */}
          <div className="relative z-10 flex flex-col items-center justify-center px-4">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={
                phase === "ambient"
                  ? { scale: 0.95, opacity: 0.05 }
                  : phase === "reveal"
                    ? { scale: 0.99, opacity: 1 }
                    : { scale: 1.04, opacity: 1 } // Push-in hold
              }
              transition={{
                scale: { duration: 5.5, ease: [0.25, 1, 0.5, 1] },
                opacity: { duration: 2.2, ease: "easeOut" },
              }}
              className="relative flex items-center justify-center"
            >
              {/* Luminous Pulsing Shield Aura Behind Logo */}
              <motion.div
                animate={{
                  opacity: phase === "ambient" ? 0.2 : [0.4, 0.75, 0.45],
                  scale: phase === "ambient" ? 0.95 : [1, 1.06, 1],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -inset-6 sm:-inset-10 rounded-full bg-gradient-to-tr from-primary/30 via-secondary/40 to-primary/20 blur-2xl pointer-events-none"
              />

              {/* Pristine Logo Container */}
              <div className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-88 md:h-88 lg:w-96 lg:h-96 max-w-[85vw] max-h-[50vh] flex items-center justify-center">
                <img
                  src={logoImg}
                  alt="SHEield AI"
                  className="w-full h-full object-contain select-none pointer-events-none drop-shadow-[0_0_35px_rgba(224,40,116,0.45)] drop-shadow-[0_0_70px_rgba(155,44,138,0.3)]"
                  loading="eager"
                />

                {/* Diagonal Light Shimmer Sweep across the Shield (Phase: reveal) */}
                {phase === "reveal" && (
                  <motion.div
                    initial={{ x: "-140%", opacity: 0 }}
                    animate={{ x: "140%", opacity: [0, 0.85, 0.9, 0] }}
                    transition={{ duration: 2.4, ease: "easeInOut", delay: 0.3 }}
                    className="absolute inset-0 pointer-events-none overflow-hidden"
                    style={{
                      background:
                        "linear-gradient(115deg, transparent 25%, rgba(255,255,255,0.7) 48%, rgba(254,205,211,0.85) 52%, transparent 75%)",
                      mixBlendMode: "overlay",
                    }}
                  />
                )}
              </div>
            </motion.div>

            {/* Cinematic Typography Reveal (Phase: hold) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={
                phase === "hold"
                  ? { opacity: 1, y: 0 }
                  : phase === "reveal"
                    ? { opacity: 0.4, y: 8 }
                    : { opacity: 0, y: 16 }
              }
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="mt-6 sm:mt-8 text-center flex flex-col items-center pointer-events-none"
            >
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold tracking-[0.28em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-rose-100 via-pink-200 to-purple-200 drop-shadow-[0_2px_15px_rgba(224,40,116,0.6)] pl-[0.28em]">
                SHEIELD AI
              </h1>
              <p className="mt-2 text-[10px] sm:text-xs md:text-sm font-sans font-medium tracking-[0.22em] uppercase text-rose-200/80 drop-shadow pl-[0.22em]">
                Smart Technology. Stronger Women. Safer Tomorrow.
              </p>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
