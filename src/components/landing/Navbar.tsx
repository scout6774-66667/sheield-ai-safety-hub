import { Link } from "@tanstack/react-router";
import { Menu, UserRound, ArrowRight, X } from "lucide-react";
import { useState, useEffect } from "react";
import logoImg from "@/assets/logo.png";
import { getCurrentUser } from "@/lib/auth.server";

const links = [
  { label: "Home", href: "/#home" },
  { label: "Features", href: "/features" },
  { label: "Safety Intelligence", href: "/#intelligence" },
  { label: "How It Works", href: "/#how" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    // Fetch active session to dynamically switch buttons
    getCurrentUser().then((res) => {
      if (res?.user) {
        setCurrentUser(res.user);
      } else {
        setCurrentUser(null);
      }
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-[#FFF9F6]/80 backdrop-blur-md border-b border-[#6D2E5B]/10 shadow-[0_4px_30px_rgba(0,0,0,0.02)]"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[90px] max-w-[1400px] items-center justify-between px-6 lg:px-10">
        <Link to="/" className="flex items-center gap-3">
          <img src={logoImg} alt="SHEield AI Logo" className="h-11 w-11 object-contain" />
          <div className="leading-tight">
            <div className="font-display text-2xl text-primary-deep">
              SHEield <span className="text-secondary">AI</span>
            </div>
            <div className="text-[11px] tracking-wide text-muted-foreground">
              Your Safety, Our Priority
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              className={`relative text-[15px] font-medium text-foreground/80 transition-colors hover:text-primary ${
                i === 0 ? "text-primary" : ""
              }`}
            >
              {l.label}
              {i === 0 && (
                <span className="absolute -bottom-2 left-1/2 h-[2px] w-6 -translate-x-1/2 rounded-full bg-primary" />
              )}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {currentUser ? (
            <Link
              to="/dashboard"
              className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-medium text-primary-deep transition hover:scale-[1.02]"
            >
              <UserRound className="h-4 w-4" /> Dashboard ({currentUser.full_name.split(" ")[0]})
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-medium text-primary-deep transition hover:scale-[1.02]"
              >
                <UserRound className="h-4 w-4" /> Log In
              </Link>
              <Link
                to="/signup"
                className="group inline-flex items-center gap-2 rounded-full bg-primary-deep px-5 py-2.5 text-[15px] font-medium text-white shadow-[0_10px_30px_-10px_rgba(92,33,74,0.7)] transition hover:bg-primary-hover"
              >
                Sign Up
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="glass rounded-full p-3 lg:hidden"
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="glass mx-6 mb-4 rounded-3xl p-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-[15px] font-medium text-foreground/80 hover:bg-accent/30 hover:text-primary"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2 px-2">
              {currentUser ? (
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-full bg-primary-deep py-2.5 text-center text-sm font-medium text-white"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="flex-1 rounded-full border border-input py-2.5 text-center text-sm font-medium text-primary-deep"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setOpen(false)}
                    className="flex-1 rounded-full bg-primary-deep py-2.5 text-center text-sm font-medium text-white"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
