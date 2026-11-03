import { motion } from "motion/react";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCounter } from "@/hooks/use-counter";
import heroImg from "@/assets/hero-woman.jpg";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function StatItem({ label, target, suffix }: { label: string; target: number; suffix: string }) {
  const animatedValue = useCounter(target, 1600, true);
  const displayVal =
    target >= 1000 ? Math.round(animatedValue / 1000) + suffix : animatedValue + suffix;

  return (
    <div className="text-center px-4 py-2">
      <div className="font-display text-3xl font-bold text-[#6D2E5B] md:text-4xl">{displayVal}</div>
      <div className="mt-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </div>
    </div>
  );
}

export function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      const x = clientX / innerWidth - 0.5;
      const y = clientY / innerHeight - 0.5;
      setMousePosition({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative w-full min-h-screen overflow-hidden bg-[#FFF9F6] flex flex-col justify-between pt-[90px] pb-8 lg:pb-6 px-6 lg:px-10"
    >
      {/* Background Image with Slow Zoom (Ken Burns) and Mouse Parallax */}
      <div className="absolute inset-0 z-0 select-none">
        <motion.img
          src={heroImg}
          alt="Woman with backpack facing sunset city protected by AI shield"
          className="h-full w-full object-cover origin-center"
          width={1280}
          height={1280}
          style={{
            x: mousePosition.x * -12,
            y: mousePosition.y * -12,
          }}
          animate={{ scale: 1.02 }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear",
          }}
        />
      </div>

      {/* Subtle Premium Gradient Overlay */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,249,246,0.88) 0%, rgba(255,249,246,0.40) 50%, rgba(255,249,246,0.10) 100%)",
        }}
      />

      {/* Top spacing element for flex alignment */}
      <div className="h-2 lg:h-4" />

      {/* Hero Content (Left, Center Aligned vertically) */}
      <div className="relative z-20 mx-auto w-full max-w-[1400px] flex-1 flex items-center">
        <div className="max-w-xl text-left">
          {/* Sparkle Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide text-[#6D2E5B] ring-1 ring-[#6D2E5B]/20 bg-[#FFF9F6]/80 backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#6D2E5B]" />
            <span>AI-Powered Women's Safety Companion</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mt-4 lg:mt-6 font-display text-[38px] sm:text-[50px] lg:text-[64px] xl:text-[72px] leading-[1.05] text-foreground"
          >
            Smart Technology.
            <br />
            Stronger Women.
            <br />
            <span className="text-gradient">Safer Tomorrow.</span>
          </motion.h1>

          {/* Body Text */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-4 lg:mt-6 text-base lg:text-lg leading-relaxed text-muted-foreground max-w-lg"
          >
            SHEield AI uses advanced AI to predict risks, provide real-time alerts, recommend safer
            routes, and empower women with intelligent safety tools for every journey.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-6 lg:mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => {
                const featuresSection = document.getElementById("features");
                if (featuresSection) {
                  featuresSection.scrollIntoView({ behavior: "smooth" });
                } else {
                  window.location.href = "/signup";
                }
              }}
              className="relative overflow-hidden group inline-flex items-center gap-2 rounded-full bg-[#6D2E5B] px-8 py-4 text-[17px] font-semibold text-white shadow-[0_20px_40px_-12px_rgba(109,46,91,0.4)] transition hover:scale-[1.02] hover:bg-[#5C274D] duration-300"
            >
              <span
                className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"
                style={{ transform: "skewX(-20deg)" }}
              />
              Get Started →
            </button>
            <button
              type="button"
              onClick={() => setIsVideoOpen(true)}
              className="relative overflow-hidden group inline-flex items-center gap-3 rounded-full px-7 py-4 text-[17px] font-semibold text-[#6D2E5B] transition hover:scale-[1.02] duration-300 cursor-pointer"
              style={{
                background: "rgba(255,255,255,.45)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,.5)",
              }}
            >
              <span
                className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"
                style={{ transform: "skewX(-20deg)" }}
              />
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/80 shadow-sm transition group-hover:scale-110">
                <Play className="ml-0.5 h-3.5 w-3.5 fill-[#6D2E5B] text-[#6D2E5B]" />
              </span>
              Watch Video
            </button>
          </motion.div>
        </div>
      </div>

      {/* Video Modal Dialog */}
      <Dialog open={isVideoOpen} onOpenChange={setIsVideoOpen}>
        <DialogContent className="max-w-4xl w-[94vw] sm:w-[90vw] md:w-[85vw] p-4 sm:p-6 bg-[#160b14]/95 text-white border border-[#6D2E5B]/40 rounded-3xl shadow-[0_25px_60px_-15px_rgba(109,46,91,0.6)] backdrop-blur-2xl overflow-hidden">
          <DialogHeader className="pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-[#6D2E5B]/50 border border-[#6D2E5B]">
                <Play className="h-3.5 w-3.5 fill-pink-300 text-pink-300 ml-0.5" />
              </span>
              <DialogTitle className="text-xl font-display font-bold text-white tracking-wide">
                SHEield AI Overview
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs sm:text-sm text-pink-100/70 pt-1 text-left">
              Discover how AI-powered protection, real-time alerts, and intelligent safety tools
              safeguard every journey.
            </DialogDescription>
          </DialogHeader>

          <div className="relative mt-2 w-full overflow-hidden rounded-2xl bg-black/90 aspect-video shadow-2xl border border-white/10 flex items-center justify-center">
            {isVideoOpen && (
              <video
                src="/gemini_generated_video_ac2a0145.mp4"
                controls
                autoPlay
                playsInline
                className="h-full w-full object-contain rounded-2xl"
              >
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Floating Statistics Bar (Bottom) */}
      <div className="relative z-20 mt-auto w-full pt-4 pb-2">
        {/* Statistics Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mx-auto w-full max-w-4xl rounded-3xl p-5 border border-white/40 shadow-sm"
          style={{
            background: "rgba(255, 255, 255, 0.45)",
            backdropFilter: "blur(18px)",
            boxShadow: "0 20px 50px rgba(80, 50, 70, 0.08)",
          }}
        >
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#6D2E5B]/10">
            <div className="md:divide-x-0">
              <StatItem label="Women Protected" target={10000} suffix="K+" />
            </div>
            <div className="pt-2 md:pt-0">
              <StatItem label="Safe Journeys" target={25000} suffix="K+" />
            </div>
            <div className="pt-2 md:pt-0">
              <StatItem label="Alerts Sent" target={15000} suffix="K+" />
            </div>
            <div className="pt-2 md:pt-0">
              <StatItem label="Communities" target={500} suffix="+" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
