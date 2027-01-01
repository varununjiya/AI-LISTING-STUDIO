import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ReactLenis } from "lenis/react";
import Marquee from "react-fast-marquee";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Sparkles,
  Boxes,
  ScanLine,
  Wand2,
  FileSpreadsheet,
  Moon,
  Sun,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Puzzle,
  Terminal,
  Crown,
  PlayCircle,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { startGoogleLogin } from "@/lib/auth";
import { EXTENSION_RELEASE } from "@/lib/extensionRelease";

const IMG = {
  abstract:
    "https://images.unsplash.com/photo-1710244182004-1c708b3f146d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwyfHx0cmVuZHklMjBnZW4lMjB6JTIwYWJzdHJhY3QlMjAzZCUyMHNoYXBlfGVufDB8fHx8MTc4MzkzMzg3NHww&ixlib=rb-4.1.0&q=85",
  sneaker1:
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODB8MHwxfHNlYXJjaHwxfHxmbG9hdGluZyUyMHNuZWFrZXJzJTIwcHJvZHVjdCUyMHBob3RvZ3JhcGh5JTIwc3R1ZGlvfGVufDB8fHx8MTc4MzkzMzg3NHww&ixlib=rb-4.1.0&q=85",
  sneaker2:
    "https://images.unsplash.com/photo-1560769629-975ec94e6a86?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODB8MHwxfHNlYXJjaHwyfHxmbG9hdGluZyUyMHNuZWFrZXJzJTIwcHJvZHVjdCUyMHBob3RvZ3JhcGh5JTIwc3R1ZGlvfGVufDB8fHx8MTc4MzkzMzg3NHww&ixlib=rb-4.1.0&q=85",
  dashboard:
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHwxfHxlY29tbWVyY2UlMjBkYXNoYm9hcmQlMjBsYXB0b3AlMjBzZXR1cHxlbnwwfHx8fDE3ODM5MzM4NzR8MA&ixlib=rb-4.1.0&q=85",
};

const HERO_LINES = ["Listings that", "outsmart the", "algorithm."];

function LineReveal({ children, delay = 0 }) {
  return (
    <span className="block overflow-hidden">
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

function Nav() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-4">
        <div className="flex items-center justify-between rounded-full glass bg-background/60 border border-border px-5 py-2.5">
          <a href="/" className="flex items-center gap-2" data-testid="landing-logo">
            <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
              <Boxes className="h-5 w-5 text-accent-foreground" />
            </div>
            <span className="font-heading font-extrabold text-sm tracking-tight">
              AI&nbsp;LISTING&nbsp;STUDIO
            </span>
          </a>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#how" className="hover:text-accent transition-colors" data-testid="nav-how">How it works</a>
            <a href="#extension" className="hover:text-accent transition-colors" data-testid="nav-extension">Chrome Extension</a>
            <a href="#showcase" className="hover:text-accent transition-colors" data-testid="nav-showcase">Showcase</a>
            <a href="#pricing" className="hover:text-accent transition-colors" data-testid="nav-pricing">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              data-testid="landing-theme-toggle"
              className="h-9 w-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Button
              data-testid="landing-login-btn"
              onClick={() => navigate(user ? "/dashboard" : "/login")}
              className="rounded-full font-semibold"
            >
              {user ? "Dashboard" : "Sign in"}
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const rot = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <section ref={ref} className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-28 grain">
      <motion.img
        src={IMG.abstract}
        style={{ y: y1, rotate: rot }}
        className="pointer-events-none select-none absolute -right-10 top-24 w-[42vw] max-w-[560px] rounded-[2rem] object-cover opacity-90 animate-float-slow hidden sm:block"
        alt=""
      />
      <motion.div
        style={{ y: y2 }}
        className="pointer-events-none absolute -left-24 bottom-10 h-72 w-72 rounded-full bg-accent/30 blur-3xl"
      />
      <motion.div
        style={{ y: y1 }}
        className="pointer-events-none absolute right-1/3 top-1/4 h-56 w-56 rounded-full bg-primary/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-background/50 glass px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-8"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          AI listings + Chrome Extension v{EXTENSION_RELEASE.version} for Flipkart
        </motion.div>

        <h1 className="font-heading font-black leading-[0.92] tracking-tighter text-5xl sm:text-7xl lg:text-8xl max-w-5xl">
          {HERO_LINES.map((line, i) => (
            <LineReveal key={line} delay={0.15 + i * 0.12}>
              {i === 2 ? <span className="text-accent">{line}</span> : line}
            </LineReveal>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.7 }}
          className="mt-8 max-w-xl text-base sm:text-lg text-muted-foreground text-balance"
        >
          Turn raw product specs into conversion-ready titles, bullet points, SEO
          keywords and marketplace-perfect descriptions — then replay them fast inside
          Seller Hub with our Chrome Extension.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.7 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Button
            data-testid="hero-cta-btn"
            size="lg"
            onClick={() => (user ? navigate("/dashboard") : startGoogleLogin())}
            className="rounded-full h-14 px-8 text-base font-semibold group"
          >
            Try Free — 1 AI Listing
            <ArrowUpRight className="ml-1 h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-full h-14 px-7 text-base font-semibold border-border bg-background/60 backdrop-blur"
            data-testid="hero-download-trial-btn"
          >
            <a href={EXTENSION_RELEASE.downloadUrl} download={EXTENSION_RELEASE.fileName}>
              <Download className="mr-2 h-4 w-4 text-accent" />
              Try 1 Free Listing (.zip)
            </a>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

function MarqueeStrip() {
  return (
    <div className="border-y border-border py-6 bg-background overflow-hidden">
      <Marquee speed={40} gradient={false}>
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className="flex items-center gap-8 mx-8">
            <span className="font-heading font-black text-4xl sm:text-6xl text-outline">FLIPKART&nbsp;EXT</span>
            <span className="h-3 w-3 rounded-full bg-accent" />
            <span className="font-heading font-black text-4xl sm:text-6xl">AMAZON</span>
            <span className="h-3 w-3 rounded-full bg-primary" />
            <span className="font-heading font-black text-4xl sm:text-6xl text-outline">MEESHO</span>
            <span className="h-3 w-3 rounded-full bg-accent" />
          </span>
        ))}
      </Marquee>
    </div>
  );
}

const CHAPTERS = [
  {
    n: "01",
    title: "Drop in your product",
    body: "Brand, material, dimensions, price — fill the form or bulk-upload a spreadsheet. Your catalog, structured.",
    icon: Boxes,
    img: IMG.sneaker1,
  },
  {
    n: "02",
    title: "AI reads the algorithm",
    body: "Our engine studies marketplace ranking signals and writes copy that search actually rewards.",
    icon: ScanLine,
    img: IMG.sneaker2,
  },
  {
    n: "03",
    title: "Review & refine",
    body: "Every field is editable. Copy, regenerate or fine-tune section by section until it's perfect.",
    icon: Wand2,
    img: IMG.dashboard,
  },
  {
    n: "04",
    title: "Replay in Seller Hub or export",
    body: "Unlock our Flipkart Chrome Extension to replay templates right inside Seller Hub — or download clean Amazon, Flipkart & Meesho .xlsx sheets.",
    icon: FileSpreadsheet,
    img: IMG.abstract,
  },
];

function Manifesto() {
  return (
    <section id="how" className="mx-auto max-w-7xl px-5 sm:px-8 py-24 sm:py-32">
      <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-100px" }}>
        <p className="font-mono text-xs uppercase tracking-widest text-accent mb-4">The workflow</p>
        <h2 className="font-heading font-black text-4xl sm:text-5xl tracking-tight max-w-3xl">
          Four moves from raw specs to ranking listings.
        </h2>
      </motion.div>

      <div className="mt-16 space-y-24 sm:space-y-32">
        {CHAPTERS.map((c, i) => (
          <motion.div
            key={c.n}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-120px" }}
            className={`grid lg:grid-cols-2 gap-10 lg:gap-16 items-center ${i % 2 ? "lg:[direction:rtl]" : ""}`}
          >
            <div className="[direction:ltr]">
              <div className="flex items-center gap-4 mb-6">
                <span className="font-heading font-black text-6xl sm:text-7xl text-outline">{c.n}</span>
                <c.icon className="h-8 w-8 text-accent" />
              </div>
              <h3 className="font-heading font-bold text-2xl sm:text-3xl mb-4">{c.title}</h3>
              <p className="text-muted-foreground text-base sm:text-lg max-w-md">{c.body}</p>
            </div>
            <div className="[direction:ltr] relative">
              <div className="absolute -inset-4 bg-accent/20 blur-3xl rounded-full" />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-border">
                <img src={c.img} alt={c.title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-[1.75rem]" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function ExtensionShowcase() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [copiedSha, setCopiedSha] = useState(false);

  const handleCopySha = async () => {
    try {
      await navigator.clipboard.writeText(EXTENSION_RELEASE.sha256);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 2000);
    } catch {
      setCopiedSha(false);
    }
  };

  const handleUnlock = () => {
    if (user) {
      navigate("/settings#billing");
    } else {
      startGoogleLogin();
    }
  };

  return (
    <section id="extension" className="mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-28">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="relative overflow-hidden rounded-[2.5rem] border border-slate-800 bg-slate-950 text-slate-100 p-8 sm:p-12 lg:p-16"
      >
        <div className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl" />

        <div className="relative grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 gap-1.5 px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Flipkart · Live v{EXTENSION_RELEASE.version}
              </Badge>
              <Badge variant="outline" className="rounded-full border-amber-500/30 bg-amber-500/10 text-amber-300 gap-1.5 px-3 py-1">
                <Clock className="h-3.5 w-3.5" /> Amazon · Coming Soon
              </Badge>
              <Badge variant="outline" className="rounded-full border-pink-500/30 bg-pink-500/10 text-pink-300 gap-1.5 px-3 py-1">
                <Clock className="h-3.5 w-3.5" /> Meesho · Coming Soon
              </Badge>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-blue-400 flex items-center gap-2">
                <Puzzle className="h-3.5 w-3.5" /> 1 Free Listing Trial · No Key Needed To Try
              </p>
              <h2 className="font-heading font-black text-3xl sm:text-5xl tracking-tight leading-[1.02]">
                {EXTENSION_RELEASE.name}
                <span className="text-blue-400"> v{EXTENSION_RELEASE.version}</span>
              </h2>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                Download the extension and try <strong>1 complete listing free</strong> right inside Chrome —
                then unlock unlimited listings, bulk fill &amp; AI Writer with a Pro key (₹100/mo).
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              {EXTENSION_RELEASE.highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 rounded-2xl border border-slate-800/90 bg-slate-900/70 px-4 py-3 text-sm text-slate-200"
                >
                  <Sparkles className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Button
                asChild
                size="lg"
                className="rounded-full h-14 px-8 bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-900/30"
                data-testid="extension-section-download-btn"
              >
                <a href={EXTENSION_RELEASE.downloadUrl} download={EXTENSION_RELEASE.fileName}>
                  <Download className="mr-2 h-5 w-5" />
                  Download Free Trial ({EXTENSION_RELEASE.sizeLabel})
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleUnlock}
                className="rounded-full h-14 px-7 border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 font-semibold"
                data-testid="extension-section-unlock-btn"
              >
                <Crown className="mr-2 h-4 w-4 text-amber-300" />
                Get Pro Key — ₹100/mo
              </Button>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{EXTENSION_RELEASE.manifestVersion} · 1 Free Listing Trial Included · FLS Key Unlocks Unlimited</span>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  SHA-256 Checksum ({EXTENSION_RELEASE.fileName})
                </p>
                <p className="font-mono text-xs text-slate-200 truncate mt-0.5">
                  {EXTENSION_RELEASE.sha256}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySha}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-blue-500 hover:text-white transition-colors shrink-0"
              >
                {copiedSha ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Terminal className="h-4 w-4 text-orange-400" />
                <h3 className="font-heading font-bold text-base">Install in 60 seconds</h3>
              </div>
              <ol className="space-y-3">
                {EXTENSION_RELEASE.installSteps.map((step, i) => (
                  <li key={step.title} className="flex gap-3 items-start">
                    <span className="h-6 w-6 rounded-full bg-blue-600/20 border border-blue-500/40 text-blue-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-100">{step.title}</p>
                      <p className="text-xs text-slate-400 leading-relaxed mt-0.5">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-3xl border border-emerald-500/20 bg-emerald-950/20 p-5 space-y-2.5">
              <p className="text-xs font-mono uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Transparent Permissions
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {EXTENSION_RELEASE.permissions.map((perm) => (
                  <li key={perm} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span>{perm}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Embedded Setup & Usage Walkthrough Video */}
        <div className="relative mt-10 pt-10 border-t border-slate-800/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <PlayCircle className="h-5 w-5 text-blue-400" />
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-100">
                  Watch: Install, Activate &amp; Use in 42 Seconds
                </h3>
                <p className="text-xs text-slate-400">
                  Step-by-step walkthrough from ZIP download to Seller Hub auto-fill &amp; AI Writer.
                </p>
              </div>
            </div>
            <Badge variant="outline" className="rounded-full border-blue-500/30 bg-blue-500/10 text-blue-300 font-mono text-[10px] px-3 py-1">
              HD 720p · 0:42
            </Badge>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-700/80 bg-[#070b14] shadow-2xl shadow-blue-950/30">
            <video
              controls
              playsInline
              preload="metadata"
              poster="/downloads/flipkart-listing-studio-v2.2-poster.jpg"
              className="w-full aspect-video block bg-[#070b14]"
              data-testid="extension-tutorial-video"
            >
              <source src="/downloads/flipkart-listing-studio-v2.2-tutorial.mp4" type="video/mp4" />
              Your browser does not support HTML5 video playback.
            </video>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Showcase() {
  const bullets = [
    "PREMIUM LEATHER: Full-grain finish built to last.",
    "ALL-DAY COMFORT: Cushioned sole, breathable lining.",
    "VERSATILE STYLE: Pairs with everything you own.",
  ];
  const keywords = ["running shoes", "premium sneakers", "leather trainers", "gym footwear", "unisex shoes"];
  return (
    <section id="showcase" className="mx-auto max-w-7xl px-5 sm:px-8 py-24">
      <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="mb-12">
        <p className="font-mono text-xs uppercase tracking-widest text-accent mb-4">Under the hood</p>
        <h2 className="font-heading font-black text-4xl sm:text-5xl tracking-tight max-w-3xl">
          Everything a marketplace listing needs.
        </h2>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-5">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="md:col-span-2 rounded-3xl border border-border bg-card p-8">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-6">Amazon bullet points</p>
          <ul className="space-y-4">
            {bullets.map((b) => (
              <li key={b} className="flex gap-3 items-start">
                <span className="mt-1 h-2 w-2 rounded-full bg-accent shrink-0" />
                <span className="font-medium">{b}</span>
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="rounded-3xl border border-border bg-primary text-primary-foreground p-8 flex flex-col justify-between">
          <p className="font-mono text-xs uppercase tracking-widest opacity-80 mb-6">SEO keywords</p>
          <div className="flex flex-wrap gap-2">
            {keywords.map((k) => (
              <span key={k} className="rounded-full bg-background/20 px-3 py-1 text-sm font-medium">{k}</span>
            ))}
          </div>
        </motion.div>
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="rounded-3xl border border-border bg-accent text-accent-foreground p-8">
          <p className="font-mono text-xs uppercase tracking-widest opacity-80 mb-2">Meta description</p>
          <p className="font-heading font-bold text-xl leading-snug">Shop premium leather sneakers. Comfort meets style. Best price online.</p>
        </motion.div>
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="md:col-span-2 rounded-3xl border border-border bg-card p-8">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-6">Product specifications</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-8">
            {[["Brand", "Aether"], ["Material", "Full-grain leather"], ["Color", "Off-white"], ["Warranty", "1 Year"], ["Origin", "India"], ["HSN", "6403"]].map(([k, v]) => (
              <div key={k}>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{k}</p>
                <p className="font-semibold">{v}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Stats() {
  const stats = [
    ["10x", "faster listing creation"],
    ["v" + EXTENSION_RELEASE.version, "Flipkart Chrome Extension live"],
    ["₹100", "starting monthly Pro price"],
    ["∞", "products on Pro plans"],
  ];
  return (
    <section className="border-y border-border">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 grid grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map(([num, label], i) => (
          <motion.div
            key={label}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <p className="font-heading font-black text-5xl sm:text-6xl tracking-tighter">{num}</p>
            <p className="text-sm text-muted-foreground mt-2">{label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const PRICING_TIERS = [
  {
    name: "Free Trial",
    price: "₹0",
    period: "one-time",
    description: "Test the AI listing generator before upgrading.",
    cta: "Start Free",
    featured: false,
    badge: null,
    features: [
      "1 Free Listing Trial in Chrome Extension (no key needed)",
      "1 AI listing generation on web",
      "Amazon, Flipkart & Meesho copy preview",
      "Copy-ready listing bundle",
    ],
  },
  {
    name: "Monthly Pro",
    price: "₹100",
    period: "/month",
    description: "Full AI Studio + Flipkart Listing Studio Chrome Extension.",
    cta: "Upgrade to Monthly Pro",
    featured: true,
    badge: "Most Popular",
    features: [
      "Unlimited AI listings & regenerations",
      `Flipkart Listing Studio v${EXTENSION_RELEASE.version} (.zip)`,
      "Personal FLS-XXXX-XXXX-XXXX license key",
      "Bulk upload & XLSX/CSV exports",
      "Priority processing queue",
    ],
  },
  {
    name: "Yearly Pro",
    price: "₹1,000",
    period: "/year",
    description: "Two months free + analytics & upcoming extensions.",
    cta: "Upgrade to Yearly Pro",
    featured: false,
    badge: "Save ₹200",
    features: [
      "Everything in Monthly Pro",
      "Advanced dashboard analytics",
      "Early access to Amazon Extension",
      "Early access to Meesho Extension",
    ],
  },
];

function Pricing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSelect = (tierName) => {
    if (!user) {
      startGoogleLogin();
      return;
    }
    if (tierName === "Free Trial") {
      navigate("/dashboard");
    } else {
      navigate("/settings#billing");
    }
  };

  return (
    <section id="pricing" className="mx-auto max-w-7xl px-5 sm:px-8 py-24 sm:py-32">
      <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="text-center max-w-3xl mx-auto mb-14">
        <p className="font-mono text-xs uppercase tracking-widest text-accent mb-4">Simple INR Pricing</p>
        <h2 className="font-heading font-black text-4xl sm:text-6xl tracking-tighter">
          Stop writing listings. Start shipping them.
        </h2>
        <p className="mt-4 text-muted-foreground">
          Try 1 AI listing free. Unlock unlimited generations and the Flipkart Chrome Extension starting at ₹100/month via Razorpay.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6 items-stretch">
        {PRICING_TIERS.map((tier) => (
          <motion.div
            key={tier.name}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className={`rounded-3xl border p-8 flex flex-col justify-between relative ${
              tier.featured
                ? "border-indigo-500 bg-slate-950 text-slate-100 shadow-2xl shadow-indigo-950/40 ring-1 ring-indigo-500"
                : "border-border bg-card"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-heading font-bold text-xl">{tier.name}</h3>
                {tier.badge && (
                  <Badge className={`rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    tier.featured
                      ? "bg-indigo-600 text-white border-0"
                      : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  }`}>
                    {tier.badge}
                  </Badge>
                )}
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-heading font-black text-5xl tracking-tighter">{tier.price}</span>
                <span className={`text-sm ${tier.featured ? "text-slate-400" : "text-muted-foreground"}`}>{tier.period}</span>
              </div>
              <p className={`text-sm mt-3 ${tier.featured ? "text-slate-300" : "text-muted-foreground"}`}>
                {tier.description}
              </p>

              <ul className="space-y-3 mt-7 text-sm">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <CheckCircle2 className={`h-4 w-4 shrink-0 mt-0.5 ${tier.featured ? "text-emerald-400" : "text-accent"}`} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              size="lg"
              onClick={() => handleSelect(tier.name)}
              className={`mt-8 w-full rounded-full font-semibold ${
                tier.featured ? "bg-indigo-600 hover:bg-indigo-500 text-white" : ""
              }`}
              variant={tier.featured ? "default" : "outline"}
            >
              {tier.cta}
              <ArrowUpRight className="ml-1 h-4 w-4" />
            </Button>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-16 pb-8">
        <div className="flex flex-col sm:flex-row justify-between gap-8 mb-12">
          <div className="max-w-xs">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center">
                <Boxes className="h-5 w-5 text-accent-foreground" />
              </div>
              <span className="font-heading font-extrabold text-sm">AI LISTING STUDIO</span>
            </div>
            <p className="text-sm text-muted-foreground">
              AI-powered product listings &amp; Chrome automation for Indian marketplace sellers.
            </p>
          </div>
          <div className="flex gap-16 text-sm">
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Product</p>
              <a href="#how" className="block hover:text-accent">How it works</a>
              <a href="#extension" className="block hover:text-accent">Chrome Extension</a>
              <a href="#showcase" className="block hover:text-accent">Showcase</a>
              <a href="#pricing" className="block hover:text-accent">Pricing</a>
            </div>
          </div>
        </div>
        <div className="leading-none">
          <span className="font-heading font-black tracking-tighter text-[18vw] block text-outline select-none">
            AI STUDIO
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-6">© {new Date().getFullYear()} AI Listing Studio. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <ReactLenis root>
      <main className="bg-background text-foreground">
        <Nav />
        <Hero />
        <MarqueeStrip />
        <Manifesto />
        <ExtensionShowcase />
        <Showcase />
        <Stats />
        <Pricing />
        <Footer />
      </main>
    </ReactLenis>
  );
}
