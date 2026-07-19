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
import logoImg from "@/assets/logo.png";
import aboutImg from "@/assets/about-illustration.png";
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
            <img src={logoImg} alt="SHEield AI Logo" className="h-11 w-11 object-contain" />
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

/* ---------------- About Us Section ---------------- */
export function AboutUs() {
  return (
    <section id="about" className="relative mx-auto max-w-[1300px] px-6 py-24 lg:px-10">
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.1fr_1.4fr]">
        
        {/* Left Side: Sticky Visual Image (Desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="sticky top-28 hidden lg:block overflow-hidden rounded-[32px] shadow-lg border border-white/40"
        >
          <img
            src={aboutImg}
            alt="Intelligent Safety illustration"
            className="w-full h-auto object-cover rounded-[32px]"
          />
        </motion.div>
        
        {/* Left Side Visual for Mobile (Not sticky) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="block lg:hidden overflow-hidden rounded-[32px] shadow-lg border border-white/40 mb-6"
        >
          <img
            src={aboutImg}
            alt="Intelligent Safety illustration"
            className="w-full h-auto object-cover rounded-[32px]"
          />
        </motion.div>
        
        {/* Right Side: Content */}
        <div className="space-y-12">
          
          {/* Header */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary-deep ring-1 ring-white/60">
              ABOUT US
            </div>
            <h2 className="mt-4 font-display text-[40px] leading-[1.05] text-foreground lg:text-[54px]">
              Empowering Women Through
              <br />
              <span className="text-gradient">Intelligent Safety.</span>
            </h2>
            <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-muted-foreground">
              <p>
                <strong>SHEield AI</strong> is an AI-powered women's safety project designed to make everyday journeys safer, smarter, and more confident.
              </p>
              <p>
                By combining Artificial Intelligence, real-time location intelligence, predictive risk analysis, and emergency response features, the project helps users stay aware of their surroundings and receive timely assistance whenever needed.
              </p>
              <p>
                Rather than reacting only during emergencies, SHEield AI focuses on prevention, intelligent guidance, and proactive safety recommendations—creating a safer environment through technology.
              </p>
            </div>
          </div>
          
          {/* Vision & Mission */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-soft p-6 rounded-3xl border border-white/50">
              <h3 className="font-display text-xl font-bold text-primary-deep">Project Vision</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                To leverage Artificial Intelligence to create a future where every woman can travel freely, confidently, and securely with intelligent digital protection.
              </p>
            </div>
            <div className="glass-soft p-6 rounded-3xl border border-white/50">
              <h3 className="font-display text-xl font-bold text-primary-deep">Project Mission</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Develop an intelligent safety platform that predicts potential risks, recommends safer routes, enables instant emergency communication, and promotes community-driven safety awareness.
              </p>
            </div>
          </div>

          {/* Key Objectives */}
          <div>
            <h3 className="font-display text-2xl font-bold text-primary-deep mb-6">Key Objectives</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Card 1 */}
              <div className="glass p-5 rounded-[26px] border border-white/50 flex flex-col gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4CFF0] text-primary-deep">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-serif text-[17px] font-semibold text-primary-deep">AI Risk Prediction</h4>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Analyze real-time data to identify potential safety risks before they occur.
                  </p>
                </div>
              </div>
              
              {/* Card 2 */}
              <div className="glass p-5 rounded-[26px] border border-white/50 flex flex-col gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5C4BC] text-secondary">
                  <Route className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-serif text-[17px] font-semibold text-primary-deep">Smart Route Guidance</h4>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Recommend safer travel routes using intelligent location analysis.
                  </p>
                </div>
              </div>

              {/* Card 3 */}
              <div className="glass p-5 rounded-[26px] border border-white/50 flex flex-col gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5A9A0] text-white">
                  <Siren className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-serif text-[17px] font-semibold text-primary-deep">Emergency Support</h4>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Instantly connect users with trusted contacts during emergencies.
                  </p>
                </div>
              </div>

              {/* Card 4 */}
              <div className="glass p-5 rounded-[26px] border border-white/50 flex flex-col gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E4CFF0] text-primary-deep">
                  <UsersRound className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-serif text-[17px] font-semibold text-primary-deep">Community Safety</h4>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Encourage collaborative reporting and awareness to build safer communities.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Technologies Used */}
          <div>
            <h3 className="font-display text-2xl font-bold text-primary-deep mb-4">Technologies Used</h3>
            <div className="flex flex-wrap gap-2.5">
              {[
                "Artificial Intelligence",
                "Machine Learning",
                "Computer Vision",
                "Location Intelligence",
                "Google Maps API",
                "Real-Time Notifications",
                "Cloud Computing",
                "Emergency Response System"
              ].map((tech) => (
                <span
                  key={tech}
                  className="glass-soft text-xs font-semibold px-4 py-2 rounded-full border border-white/40 text-primary-deep tracking-wide"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Quote Section */}
          <div className="relative border-l-4 border-accent pl-6 py-2">
            <p className="font-serif text-lg italic text-primary-deep leading-relaxed">
              "Safety should never depend on chance. With intelligent technology, confidence becomes part of every journey."
            </p>
            <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              — SHEield AI Project Vision
            </div>
          </div>

          {/* CTA Row */}
          <div className="glass-soft p-8 rounded-3xl border border-white/50 flex flex-col sm:flex-row items-center justify-between gap-6 bg-gradient-to-r from-accent/10 to-transparent">
            <div>
              <h4 className="font-display text-lg font-bold text-primary-deep">
                Building Safer Journeys with Artificial Intelligence.
              </h4>
            </div>
            <button
              onClick={() => {
                document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group inline-flex items-center gap-2 rounded-full bg-[#6D2E5B] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02] hover:bg-[#5C274D] duration-300 animate-shimmer"
            >
              Explore Features
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}
