import { motion } from "motion/react";
import { ArrowRight, Play, Sparkles, Bell, Route, Shield, Siren } from "lucide-react";
import heroImg from "@/assets/hero-woman.jpg";

const float = (delay = 0) => ({
  animate: { y: [0, -10, 0] },
  transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const, delay },
});

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pt-4 pb-20 lg:pb-32">
      {/* Ambient blobs */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#F8D7E5] opacity-50 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-[#EBD8F5] opacity-50 blur-3xl" />

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:px-10">
        {/* Left */}
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-2 text-sm font-medium text-primary-deep ring-1 ring-white/60"
          >
            <Sparkles className="h-4 w-4" />
            AI-Powered Women Safety Companion
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-6 font-display text-[52px] leading-[1.02] text-foreground sm:text-[64px] lg:text-[78px]"
          >
            Smart Technology.
            <br />
            Stronger Women.
            <br />
            <span className="text-gradient inline-flex items-center gap-3">
              Safer Tomorrow.
              <svg width="46" height="42" viewBox="0 0 46 42" fill="none" className="inline-block">
                <path
                  d="M23 38 C 6 26, 4 10, 15 6 C 21 4, 23 10, 23 14 C 23 10, 25 4, 31 6 C 42 10, 40 26, 23 38 Z"
                  stroke="#C97A72"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
          >
            SHEield AI uses advanced AI to predict risks, deliver real-time alerts, and
            provide smart tools that keep you safe every step of the way.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <button className="group inline-flex items-center gap-3 rounded-full bg-primary-deep px-7 py-4 text-[17px] font-medium text-white shadow-[0_20px_40px_-12px_rgba(92,33,74,0.55)] transition hover:bg-primary-hover hover:shadow-[0_25px_50px_-12px_rgba(92,33,74,0.7)]">
              Get Started
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
            </button>
            <button className="glass group inline-flex items-center gap-3 rounded-full px-6 py-4 text-[17px] font-medium text-primary-deep transition hover:scale-[1.02]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/60">
                <Play className="ml-0.5 h-3.5 w-3.5 fill-primary-deep text-primary-deep" />
              </span>
              Watch Video
            </button>
          </motion.div>
        </div>

        {/* Right — illustration with floating cards */}
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="relative aspect-square overflow-hidden rounded-[36px] shadow-[0_40px_100px_-30px_rgba(111,44,90,0.35)]"
          >
            <img
              src={heroImg}
              alt="Woman with backpack facing sunset city protected by AI shield"
              className="h-full w-full object-cover"
              width={1280}
              height={1280}
            />
          </motion.div>

          {/* Live Safety Alerts */}
          <motion.div
            {...float(0)}
            className="glass absolute -top-2 right-0 flex w-[240px] items-center gap-3 rounded-2xl p-3.5 sm:right-[-10px] lg:right-[-30px]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5A9A0]">
              <Bell className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-foreground">Live Safety Alerts</div>
              <div className="text-[11px] text-muted-foreground">3 new alerts in your area</div>
            </div>
          </motion.div>

          {/* AI Safe Route */}
          <motion.div
            {...float(1.5)}
            className="glass absolute right-[-10px] top-[38%] flex w-[240px] items-center gap-3 rounded-2xl p-3.5 lg:right-[-40px]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E4CFF0]">
              <Route className="h-5 w-5 text-primary-deep" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-foreground">AI Safe Route</div>
              <div className="text-[11px] text-muted-foreground">
                Safer route <span className="text-secondary">12% more safe</span>
              </div>
            </div>
          </motion.div>

          {/* Emergency SOS */}
          <motion.div
            {...float(3)}
            className="glass absolute right-2 top-[62%] flex w-[240px] items-center gap-3 rounded-2xl p-3.5 lg:right-[-20px]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F19A94] text-white">
              <span className="text-[10px] font-bold">SOS</span>
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-foreground">Emergency SOS</div>
              <div className="text-[11px] text-muted-foreground">Press to alert trusted contacts</div>
            </div>
          </motion.div>

          {/* Safe Zone */}
          <motion.div
            {...float(0.8)}
            className="glass absolute left-4 top-[36%] flex items-center gap-3 rounded-2xl p-3 lg:left-[-30px]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/70">
              <Shield className="h-4 w-4 text-primary-deep" />
            </div>
            <div className="pr-1">
              <div className="text-[11px] text-muted-foreground">You are in</div>
              <div className="text-[13px] font-semibold text-primary">Safe Zone</div>
            </div>
          </motion.div>

          {/* AI Safety Score */}
          <motion.div
            {...float(2.2)}
            className="glass absolute -bottom-4 left-2 w-[240px] rounded-2xl p-4 lg:left-[-30px]"
          >
            <div className="flex items-center justify-between">
              <div className="text-[12px] font-medium text-muted-foreground">AI Safety Score</div>
              <Siren className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-display text-3xl text-foreground">92</span>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
            <div className="text-xs font-medium text-primary">Excellent</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-accent/40">
              <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-secondary to-primary" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
