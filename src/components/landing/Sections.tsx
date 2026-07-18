import { motion } from "motion/react";
import {
  Users,
  ShieldCheck,
  BellRing,
  Building2,
  Route,
  Siren,
  Radar,
  MapPin,
  FileText,
  UserCircle2,
  Cpu,
  LifeBuoy,
  CheckCircle2,
  ArrowRight,
  Star,
  Quote,
  Apple,
  PlayCircle,
  Phone,
  Navigation,
  UsersRound,
  BadgeCheck,
  Mail,
  Instagram,
  Twitter,
  Facebook,
  Youtube,
  Shield,
  Heart,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCounter } from "@/hooks/use-counter";
import phoneImg from "@/assets/phone-mockup.png";
import a1 from "@/assets/avatar-1.jpg";
import a2 from "@/assets/avatar-2.jpg";
import a3 from "@/assets/avatar-3.jpg";

/* ---------------- Stats strip ---------------- */
const STATS = [
  { icon: Users, value: "10K+", label: "Women Protected", bg: "bg-[#E4CFF0]", fg: "text-primary-deep" },
  { icon: ShieldCheck, value: "25K+", label: "Safe Journeys", bg: "bg-[#F5C4BC]", fg: "text-secondary" },
  { icon: BellRing, value: "15K+", label: "Alerts Sent", bg: "bg-[#F5A9A0]", fg: "text-white" },
  { icon: Building2, value: "500+", label: "Communities", bg: "bg-[#E4CFF0]", fg: "text-primary-deep" },
];

export function Stats() {
  return (
    <section className="relative z-10 mx-auto -mt-6 max-w-[1300px] px-6 lg:px-10">
      <div className="glass grid grid-cols-2 gap-6 rounded-3xl p-6 sm:p-8 md:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="flex items-center gap-4"
          >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${s.bg}`}>
              <s.icon className={`h-5 w-5 ${s.fg}`} />
            </div>
            <div>
              <div className="font-display text-3xl leading-none text-primary-deep">{s.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Features ---------------- */
const FEATURES = [
  { icon: Route, title: "AI Safe Route", desc: "Get AI-recommended safest routes in real-time", bg: "bg-[#E4CFF0]", fg: "text-primary-deep" },
  { icon: Siren, title: "Silent SOS", desc: "Discreet alerts to your trusted contacts", bg: "bg-[#F5A9A0]", fg: "text-white" },
  { icon: Radar, title: "Journey Guardian", desc: "Live monitoring and smart threat detection", bg: "bg-[#E4CFF0]", fg: "text-primary-deep" },
  { icon: MapPin, title: "Safe Zone Finder", desc: "Find nearby safe places, police stations & more", bg: "bg-[#F5C4BC]", fg: "text-secondary" },
  { icon: FileText, title: "Report & Alert", desc: "Report incidents and help build a safer community", bg: "bg-[#E4CFF0]", fg: "text-primary-deep" },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-[1300px] px-6 pt-16 lg:px-10 lg:pt-24">
      <div className="glass rounded-[32px] p-6 sm:p-10">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -6, scale: 1.03 }}
              className="group flex flex-col items-center rounded-2xl p-4 text-center transition"
            >
              <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${f.bg} transition group-hover:shadow-[0_15px_30px_-10px_rgba(111,44,90,0.4)]`}>
                <f.icon className={`h-6 w-6 ${f.fg}`} strokeWidth={2} />
              </div>
              <h3 className="font-serif text-lg font-semibold text-primary-deep">{f.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */
const STEPS = [
  { n: "01", icon: UserCircle2, title: "Create Your Profile", desc: "Set up your trusted contacts, safe zones, and personal preferences." },
  { n: "02", icon: Cpu, title: "Activate AI Protection", desc: "SHEield AI learns your routines and monitors risk in real-time." },
  { n: "03", icon: LifeBuoy, title: "Emergency Assistance", desc: "One tap sends live location and alerts to your contacts and police." },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-[1300px] px-6 py-24 lg:px-10">
      <SectionHeading eyebrow="How It Works" title={<>Your Safety in <span className="text-gradient">3 Simple Steps</span></>} />
      <div className="relative mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
        {/* dotted curve */}
        <svg className="pointer-events-none absolute inset-x-0 top-16 hidden h-24 w-full md:block" viewBox="0 0 1200 100" fill="none" preserveAspectRatio="none">
          <path d="M 200 50 Q 400 -30, 600 50 T 1000 50" stroke="#D9A4C8" strokeWidth="2" strokeDasharray="6 8" fill="none" />
        </svg>
        {STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.12 }}
            className="glass relative rounded-3xl p-8 text-center"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F5C4BC] to-[#D9A4C8] text-white shadow-[0_15px_30px_-10px_rgba(201,122,114,0.5)]">
              <s.icon className="h-7 w-7" />
            </div>
            <div className="font-display text-sm text-secondary">{s.n}</div>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-primary-deep">{s.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- AI Intelligence ---------------- */
const CHECKS = [
  "Risk Prediction — proactive analysis of your surroundings",
  "Threat Detection — machine learning trained on safety data",
  "Safe Route Planning — AI selects the safest path in real-time",
  "Behavior Monitoring — recognizes anomalies in your journey",
  "Real-time Alerts — instant notifications for you and contacts",
];

export function AIIntelligence() {
  return (
    <section id="intelligence" className="mx-auto max-w-[1300px] px-6 py-24 lg:px-10">
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-2 text-sm font-medium text-primary-deep ring-1 ring-white/60">
            <Cpu className="h-4 w-4" /> Safety Intelligence
          </div>
          <h2 className="mt-5 font-display text-[44px] leading-[1.05] text-foreground lg:text-[56px]">
            Powered by Advanced AI
            <br />
            for <span className="text-gradient">Real-Time Protection</span>
          </h2>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            A network of intelligent models works quietly in the background to keep you a step
            ahead — always aware, never intrusive.
          </p>
          <ul className="mt-8 space-y-4">
            {CHECKS.map((c, i) => (
              <motion.li
                key={c}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="flex items-start gap-3"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-[15px] text-foreground/80">{c}</span>
              </motion.li>
            ))}
          </ul>
          <button className="group mt-9 inline-flex items-center gap-3 rounded-full bg-primary-deep px-7 py-4 text-[16px] font-medium text-white shadow-[0_20px_40px_-12px_rgba(92,33,74,0.55)] transition hover:bg-primary-hover">
            Explore AI Features
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative flex justify-center"
        >
          <div className="absolute inset-0 -z-10 mx-auto my-auto h-[420px] w-[420px] rounded-full bg-gradient-to-br from-[#F8D7E5] to-[#EBD8F5] opacity-70 blur-3xl" />
          <motion.img
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            src={phoneImg}
            alt="SHEield AI safety app dashboard"
            className="relative max-h-[620px] w-auto drop-shadow-[0_40px_60px_rgba(111,44,90,0.25)]"
            loading="lazy"
          />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Testimonials ---------------- */
const TESTIMONIALS = [
  { avatar: a1, name: "Aanya Sharma", role: "Software Engineer", quote: "I feel safer walking home late. The silent SOS gave me real peace of mind — my family gets alerted the moment I need help." },
  { avatar: a2, name: "Amara Okafor", role: "University Student", quote: "The AI Safe Route is a game-changer. It rerouted me around an incident I didn't even know about. Genuinely brilliant." },
  { avatar: a3, name: "Mei Tanaka", role: "Journalist", quote: "SHEield AI feels designed for women, by women. Elegant, quiet, and always looking out for me on late-night assignments." },
];

export function Testimonials() {
  return (
    <section id="about" className="mx-auto max-w-[1300px] px-6 py-24 lg:px-10">
      <SectionHeading eyebrow="Testimonials" title={<>Trusted by <span className="text-gradient">Thousands of Women</span></>} />
      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            whileHover={{ y: -6 }}
            className="glass rounded-3xl p-7 transition"
          >
            <Quote className="h-8 w-8 text-accent" />
            <div className="mt-3 flex gap-0.5">
              {Array.from({ length: 5 }).map((_, k) => (
                <Star key={k} className="h-4 w-4 fill-secondary text-secondary" />
              ))}
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/80">"{t.quote}"</p>
            <div className="mt-6 flex items-center gap-3">
              <img src={t.avatar} alt={t.name} className="h-12 w-12 rounded-full object-cover" loading="lazy" />
              <div>
                <div className="text-sm font-semibold text-primary-deep">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Trust Strip (animated counters) ---------------- */
const TRUST = [
  { n: 25000, suffix: "K+", label: "Safe Journeys", divide: 1000 },
  { n: 15000, suffix: "K+", label: "Alerts Sent", divide: 1000 },
  { n: 10000, suffix: "K+", label: "Women Protected", divide: 1000 },
  { n: 500, suffix: "+", label: "Communities" },
  { n: 998, suffix: "%", label: "Uptime", format: (v: number) => (v / 10).toFixed(1) },
];

function TrustItem({ item, active }: { item: typeof TRUST[number]; active: boolean }) {
  const v = useCounter(item.n, 1600, active);
  const display = item.format ? item.format(v) : item.divide ? Math.round(v / item.divide) + item.suffix : v + item.suffix;
  return (
    <div className="text-center">
      <div className="font-display text-4xl text-white lg:text-5xl">{display}</div>
      <div className="mt-2 text-sm text-white/70">{item.label}</div>
    </div>
  );
}

export function TrustStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setActive(true),
      { threshold: 0.3 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <section className="mx-auto max-w-[1300px] px-6 lg:px-10">
      <div
        ref={ref}
        className="relative overflow-hidden rounded-[32px] p-10 shadow-[0_30px_80px_-20px_rgba(92,33,74,0.4)]"
        style={{ background: "linear-gradient(135deg, #6F2C5A 0%, #5C214A 50%, #7B3763 100%)" }}
      >
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#C97A72] opacity-30 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-[#D9A4C8] opacity-30 blur-3xl" />
        <div className="relative grid grid-cols-2 gap-8 md:grid-cols-5">
          {TRUST.map((t) => (
            <TrustItem key={t.label} item={t} active={active} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Download App CTA ---------------- */
export function DownloadCTA() {
  return (
    <section className="mx-auto max-w-[1300px] px-6 py-24 lg:px-10">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-2 text-sm font-medium text-primary-deep ring-1 ring-white/60">
            <BadgeCheck className="h-4 w-4" /> Available on iOS & Android
          </div>
          <h2 className="mt-5 font-display text-[42px] leading-[1.05] text-foreground lg:text-[54px]">
            Ready to Experience
            <br />
            <span className="text-gradient">AI Powered Safety?</span>
          </h2>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            Download SHEield AI free. Set up in minutes, protected for life.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button className="group flex items-center gap-3 rounded-2xl bg-primary-deep px-6 py-3.5 text-white transition hover:bg-primary-hover">
              <Apple className="h-7 w-7" />
              <div className="text-left">
                <div className="text-[11px] text-white/70">Download on the</div>
                <div className="text-lg font-semibold leading-tight">App Store</div>
              </div>
            </button>
            <button className="group flex items-center gap-3 rounded-2xl bg-primary-deep px-6 py-3.5 text-white transition hover:bg-primary-hover">
              <PlayCircle className="h-7 w-7" />
              <div className="text-left">
                <div className="text-[11px] text-white/70">Get it on</div>
                <div className="text-lg font-semibold leading-tight">Google Play</div>
              </div>
            </button>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative flex justify-center"
        >
          <div className="absolute inset-0 -z-10 mx-auto my-auto h-80 w-80 rounded-full bg-gradient-to-br from-[#F5C4BC] to-[#D9A4C8] opacity-60 blur-3xl" />
          <motion.img
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            src={phoneImg}
            alt="Phone with SHEield AI app"
            className="max-h-[560px] w-auto -rotate-6 drop-shadow-[0_40px_60px_rgba(111,44,90,0.25)]"
            loading="lazy"
          />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Emergency CTA ---------------- */
const EMERGENCY_FEATURES = [
  { icon: Siren, label: "One-tap SOS" },
  { icon: Navigation, label: "Live Location Sharing" },
  { icon: UsersRound, label: "Trusted Contacts" },
  { icon: Phone, label: "Nearby Police" },
];

export function EmergencyCTA() {
  return (
    <section id="contact" className="mx-auto max-w-[1300px] px-6 py-16 lg:px-10">
      <div className="glass grid items-center gap-10 rounded-[32px] p-8 sm:p-12 lg:grid-cols-2">
        <div className="flex justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="group relative flex h-52 w-52 items-center justify-center rounded-full text-white shadow-[0_30px_80px_-10px_rgba(245,107,107,0.6)]"
            style={{ background: "radial-gradient(circle at 30% 30%, #F5A9A0, #F56B6B 60%, #C94848)" }}
          >
            <motion.span
              animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 2.4, repeat: Infinity }}
              className="absolute inset-0 rounded-full border-2 border-[#F56B6B]"
            />
            <div className="text-center">
              <Siren className="mx-auto h-10 w-10" />
              <div className="mt-2 font-display text-3xl">SOS</div>
              <div className="text-xs opacity-90">Tap for help</div>
            </div>
          </motion.button>
        </div>
        <div>
          <h2 className="font-display text-[38px] leading-tight text-foreground lg:text-[48px]">
            When seconds matter,
            <br />
            <span className="text-gradient">SHEield AI acts.</span>
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {EMERGENCY_FEATURES.map((f) => (
              <div key={f.label} className="glass-soft flex items-center gap-3 rounded-2xl p-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5A9A0] text-white">
                  <f.icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-medium text-primary-deep">{f.label}</span>
              </div>
            ))}
          </div>
          <button className="group mt-7 inline-flex items-center gap-3 rounded-full bg-[#F56B6B] px-7 py-4 text-[16px] font-medium text-white shadow-[0_20px_40px_-12px_rgba(245,107,107,0.6)] transition hover:bg-[#E85555]">
            <Siren className="h-5 w-5" />
            Emergency SOS
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Newsletter ---------------- */
export function Newsletter() {
  return (
    <section className="mx-auto max-w-[1300px] px-6 py-16 lg:px-10">
      <div
        className="relative overflow-hidden rounded-[32px] p-10 sm:p-14"
        style={{ background: "linear-gradient(135deg, #5C214A 0%, #6F2C5A 50%, #7B3763 100%)" }}
      >
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#D9A4C8] opacity-25 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white ring-1 ring-white/20">
              <Mail className="h-3.5 w-3.5" /> Newsletter
            </div>
            <h3 className="mt-4 font-display text-[36px] leading-tight text-white lg:text-[46px]">
              Stay Updated,
              <br />
              Stay Safe.
            </h3>
            <p className="mt-3 max-w-md text-white/70">
              Monthly safety tips, product updates, and stories from the SHEield community.
            </p>
          </div>
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              required
              placeholder="your@email.com"
              className="flex-1 rounded-full border border-white/20 bg-white/10 px-6 py-4 text-white placeholder:text-white/50 backdrop-blur focus:border-white/40 focus:outline-none"
            />
            <button className="rounded-full bg-white px-7 py-4 font-medium text-primary-deep transition hover:bg-accent">
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */
export function Footer() {
  return (
    <footer className="mx-auto max-w-[1400px] px-6 pb-10 pt-8 lg:px-10">
      <div className="grid gap-10 border-t border-primary/10 pt-12 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#D9A4C8] to-[#6F2C5A]">
              <Shield className="h-6 w-6 text-white" strokeWidth={2.4} />
            </div>
            <div className="leading-tight">
              <div className="font-display text-xl text-primary-deep">
                SHEield <span className="text-secondary">AI</span>
              </div>
              <div className="text-[11px] text-muted-foreground">Your Safety, Our Priority</div>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
            An AI-powered safety companion built with care — helping women feel confident, informed,
            and protected wherever they go.
          </p>
          <div className="mt-5 flex gap-3">
            {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="glass-soft flex h-10 w-10 items-center justify-center rounded-full text-primary-deep transition hover:bg-primary hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <FooterCol title="Product" items={["Features", "AI Safe Route", "Silent SOS", "Safe Zones", "Pricing"]} />
        <FooterCol title="Company" items={["About Us", "Careers", "Press", "Partners", "Blog"]} />
        <FooterCol title="Resources" items={["Help Center", "Safety Tips", "Guides", "Community", "API"]} />
        <FooterCol
          title="Emergency"
          items={["India · 112", "USA · 911", "UK · 999", "Women Helpline · 1091", "Report Incident"]}
        />
      </div>

      <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-primary/10 pt-6 text-xs text-muted-foreground sm:flex-row">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {["Privacy", "Terms", "Cookies", "Accessibility", "Security", "Status"].map((l) => (
            <a key={l} href="#" className="hover:text-primary">{l}</a>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          © 2026 SHEield AI · Made with
          <Heart className="h-3.5 w-3.5 fill-[#F56B6B] text-[#F56B6B]" />
          for Women's Safety
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="font-serif text-sm font-semibold text-primary-deep">{title}</div>
      <ul className="mt-4 space-y-2.5">
        {items.map((i) => (
          <li key={i}>
            <a href="#" className="text-sm text-muted-foreground transition hover:text-primary">
              {i}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- shared ---------------- */
function SectionHeading({ eyebrow, title }: { eyebrow: string; title: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-1.5 text-xs font-medium tracking-wide text-primary-deep ring-1 ring-white/60">
        {eyebrow}
      </div>
      <h2 className="mt-4 font-display text-[40px] leading-[1.05] text-foreground lg:text-[54px]">
        {title}
      </h2>
    </div>
  );
}
