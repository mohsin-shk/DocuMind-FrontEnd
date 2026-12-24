import { useState, useEffect, useRef, type FC } from "react";
import { Link } from "react-router-dom";
import {
  Database,
  FileDiff,
  FileText,
  Lock,
  MessagesSquare,
  Rows3,
  TextSearch,
  type LucideIcon,
} from "lucide-react";
import HeroDemo from "./HeroDemo";
// ─── Types ───────────────────────────────────────────────────────────────────
interface Node {
  label: string;
  x: number;
}

interface Particle {
  fromX: number;
  toX: number;
  y: number;
  t: number;
  speed: number;
  r: number;
}

interface FeatCardProps {
  icon: LucideIcon;
  title: string;
  desc: string;
}

interface StepProps {
  num: string;
  title: string;
  desc: string;
  last: boolean;
}

// ─── Animated Pipeline Canvas ────────────────────────────────────────────────
const NODES: Node[] = [
  { label: "Upload",   x: 0.07 },
  { label: "Extract",  x: 0.245 },
  { label: "Chunk",    x: 0.42 },
  { label: "Embed",    x: 0.595 },
  { label: "Pinecone", x: 0.77 },
  { label: "Answer",   x: 0.935 },
];

const PipelineCanvas: FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const particles = useRef<Particle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const mkParticle = (a: Node, b: Node): Particle => ({
      fromX: a.x, toX: b.x, y: 0.5,
      t: Math.random(),
      speed: 0.0028 + Math.random() * 0.0025,
      r: 2 + Math.random() * 1.8,
    });

    for (let i = 0; i < NODES.length - 1; i++)
      for (let j = 0; j < 5; j++)
        particles.current.push(mkParticle(NODES[i], NODES[i + 1]));

    let lastSpawn = 0;

    const draw = (ts: number) => {
      const W = canvas.offsetWidth;
      const H = canvas.offsetHeight;
      ctx.clearRect(0, 0, W, H);

      // follows the theme: the canvas inherits --dm-primary as its text colour
      const color = getComputedStyle(canvas).color;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.5;

      // edges
      ctx.globalAlpha = 0.25;
      for (let i = 0; i < NODES.length - 1; i++) {
        const ax = NODES[i].x * W, bx = NODES[i + 1].x * W, my = H * 0.5;
        ctx.beginPath();
        ctx.moveTo(ax, my); ctx.lineTo(bx, my);
        ctx.stroke();
      }

      // nodes
      NODES.forEach(n => {
        const nx = n.x * W, ny = H * 0.5;
        ctx.globalAlpha = 0.6;
        ctx.beginPath(); ctx.arc(nx, ny, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(nx, ny, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      // particles
      ctx.globalAlpha = 0.8;
      particles.current.forEach(p => {
        p.t += p.speed;
        if (p.t > 1) p.t = 0;
        const px = (p.fromX + (p.toX - p.fromX) * p.t) * W;
        const py = p.y * H;
        ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // spawn
      if (ts - lastSpawn > 500) {
        const idx = Math.floor(Math.random() * (NODES.length - 1));
        particles.current.push(mkParticle(NODES[idx], NODES[idx + 1]));
        if (particles.current.length > 90) particles.current.shift();
        lastSpawn = ts;
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div style={{ position: "relative", width: "100%", height: 128 }}>
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block", color: "var(--dm-primary)" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 4%" }}>
        {NODES.map(n => (
          <span key={n.label} style={{ fontSize: "0.62rem", fontWeight: 600, color: "var(--dm-muted)", fontFamily: "var(--font-sans)", letterSpacing: "0.04em" }}>
            {n.label}
          </span>
        ))}
      </div>
    </div>
  );
};

// ─── Feature Card ────────────────────────────────────────────────────────────
const FeatCard: FC<FeatCardProps> = ({ icon: Icon, title, desc }) => {
  const [hov, setHov] = useState<boolean>(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: "var(--dm-card)",
        border: `1px solid ${hov ? "var(--dm-primary-dim)" : "var(--dm-border)"}`,
        borderRadius: "calc(var(--radius) * 1.4)", padding: "26px 24px",
        transition: "border-color 0.2s, transform 0.2s",
        transform: hov ? "translateY(-3px)" : "none",
        cursor: "default", position: "relative", overflow: "hidden",
      }}
    >
      {hov && (
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2,
          background: "var(--highlight)" }} />
      )}
      <div style={{
        width: 42, height: 42, borderRadius: "var(--radius)",
        background: "var(--dm-primary-subtle)",
        display: "grid", placeItems: "center",
        color: "var(--dm-on-subtle)", marginBottom: 14,
      }}><Icon size={20} aria-hidden="true" /></div>
      <div style={{ fontWeight: 600, marginBottom: 7, fontFamily: "var(--font-sans)", fontSize: "0.95rem" }}>{title}</div>
      <div style={{ fontSize: "0.855rem", color: "var(--dm-muted)", lineHeight: 1.65 }}>{desc}</div>
    </div>
  );
};

// ─── Step ────────────────────────────────────────────────────────────────────
const Step: FC<StepProps> = ({ num, title, desc, last }) => (
  <div style={{ display: "flex", gap: 18, paddingBottom: last ? 0 : 8 }}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
      <div style={{
        width: 34, height: 34, borderRadius: "50%",
        background: "var(--dm-primary-subtle)",
        border: "1.5px solid var(--dm-primary-dim)",
        display: "grid", placeItems: "center",
        fontFamily: "var(--font-sans)", fontSize: "0.72rem", fontWeight: 700,
        color: "var(--dm-on-subtle)",
      }}>{num}</div>
      {!last && <div style={{ width: 1, flex: 1, minHeight: 28, background: "var(--dm-border)", margin: "5px 0" }} />}
    </div>
    <div style={{ paddingTop: 5, paddingBottom: last ? 0 : 28 }}>
      <div style={{ fontWeight: 600, marginBottom: 5, fontFamily: "var(--font-sans)", fontSize: "0.9rem" }}>{title}</div>
      <div style={{ fontSize: "0.845rem", color: "var(--dm-muted)", lineHeight: 1.65 }}>{desc}</div>
    </div>
  </div>
);

// ─── Main ────────────────────────────────────────────────────────────────────
const LandingPage: FC = () => {
  const [scrolled, setScrolled] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const steps: Array<{ num: string; title: string; desc: string }> = [
    { num: "01", title: "Upload your document",  desc: "Add a PDF, DOCX or TXT file. DocuMind extracts the text from it." },
    { num: "02", title: "Split into chunks",      desc: "The text is split into overlapping chunks: large enough for context, small enough for precision." },
    { num: "03", title: "Generate embeddings",    desc: "Each chunk is encoded into a 1536-dimensional vector using OpenAI's embedding model." },
    { num: "04", title: "Store in Pinecone",      desc: "The vectors go into your own Pinecone namespace, separate from other users." },
    { num: "05", title: "Query & retrieve",       desc: "Your question is embedded too, and the chunks closest to it in meaning are retrieved." },
    { num: "06", title: "GPT-4.1 mini answers",    desc: "The model gets those chunks and your question, and writes an answer that names the documents it drew on." },
  ];

  const features: FeatCardProps[] = [
    { icon: TextSearch, title: "Grounded answers",    desc: "Answers come from your document's text. If something isn't in there, DocuMind is instructed to say so." },
    { icon: MessagesSquare, title: "Persistent chat",     desc: "Every conversation is saved, so you can come back to earlier questions and answers." },
    { icon: FileDiff, title: "Document comparison", desc: "Put two documents in one chat and ask how they differ. DocuMind searches both for the answer." },
    { icon: Rows3, title: "Paragraph-aware chunks", desc: "Text is split at paragraph and sentence breaks where possible, with overlap so less context is lost." },
    { icon: Database, title: "Pinecone storage",    desc: "Embeddings are stored in Pinecone, so questions are matched by meaning and not just keywords." },
    { icon: Lock, title: "Private by design",   desc: "Documents are processed and namespaced per user. Nothing crosses account boundaries." },
  ];

  interface CompareRow { a: React.ReactNode; b: React.ReactNode; }
  const compareRows: CompareRow[] = [
    { a: <><b>Liability cap:</b> $500,000 aggregate</>,  b: <><b>Liability cap:</b> $1,200,000 aggregate</> },
    { a: <><b>Termination notice:</b> 30 days</>,        b: <><b>Termination notice:</b> 60 days</> },
    { a: <><b>Governing law:</b> California</>,          b: <><b>Governing law:</b> California</> },
    { a: <><b>Auto-renewal:</b> Not present</>,          b: <><b>Auto-renewal:</b> Annual, 90-day opt-out</> },
  ];

  return (
    <>
      <style>{`
        .dm-root {
          --dm-bg:             var(--background);
          --dm-card:           var(--card);
          --dm-card2:          var(--muted);
          --dm-border:         var(--border);
          --dm-fg:             var(--foreground);
          --dm-muted:          var(--muted-foreground);
          --dm-primary:        var(--primary);
          --dm-primary-fg:     var(--primary-foreground);
          --dm-primary-dim:    color-mix(in oklch, var(--primary) 35%, transparent);
          --dm-primary-subtle: var(--accent);
          --dm-on-subtle:      var(--accent-foreground);
          --font-sans: var(--font-body);
          background: var(--dm-bg);
          color: var(--dm-fg);
          font-family: var(--font-sans);
          min-height: 100vh;
        }
        @keyframes dm-mark { from{background-size:0 88%} }
        @keyframes dm-fadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }

        /* NAV */
        .dm-nav {
          position:fixed; top:0; left:0; right:0; z-index:100;
          display:flex; align-items:center; justify-content:space-between;
          padding:0 48px; height:56px;
          transition:background 0.3s, border-color 0.3s, backdrop-filter 0.3s;
          border-bottom:1px solid transparent;
        }
        .dm-nav.scrolled {
          background:color-mix(in oklch, var(--dm-bg) 88%, transparent);
          backdrop-filter:blur(16px);
          border-color:var(--dm-border);
        }
        .dm-logo { font-size:1.15rem; font-weight:700; letter-spacing:-0.03em; color:var(--dm-primary); font-family:var(--font-display); display:flex; flex-direction:column; line-height:1.1; }
        .dm-logo span { font-size:0.62rem; font-weight:400; color:var(--dm-muted); letter-spacing:0; }
        .dm-navlinks { display:flex; gap:28px; }
        .dm-navlinks a { font-size:0.85rem; font-weight:500; color:var(--dm-muted); text-decoration:none; transition:color 0.2s; }
        .dm-navlinks a:hover { color:var(--dm-fg); }
        .dm-nav-cta {
          background:var(--dm-primary); color:var(--dm-primary-fg);
          border:none; padding:8px 20px; border-radius:var(--radius);
          font-size:0.83rem; font-weight:600; cursor:pointer;
          font-family:var(--font-sans); transition:opacity 0.2s, transform 0.15s;
        }
        .dm-nav-cta:hover { opacity:0.87; transform:translateY(-1px); }

        /* HERO */
        .dm-hero { max-width:1240px; min-height:100vh; margin:0 auto; padding:108px 48px 72px; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.02fr); gap:64px; align-items:center; }
        .dm-title { font-size:clamp(2.3rem,4.7vw,3.9rem); font-weight:700; line-height:1.08; letter-spacing:-0.04em; animation:dm-fadeUp 0.55s ease both; font-family:var(--font-display); }
        .dm-mark { margin-left:-0.14em; white-space:nowrap; background:linear-gradient(transparent 12%, var(--highlight) 12% 92%, transparent 92%); color:var(--highlight-foreground); padding:0 0.14em; -webkit-box-decoration-break:clone; box-decoration-break:clone; }
        .dm-sub { margin:22px 0 30px; font-size:1.12rem; color:var(--dm-muted); max-width:29em; line-height:1.6; animation:dm-fadeUp 0.55s 0.08s ease both; }
        .dm-actions { display:flex; gap:12px; flex-wrap:wrap; animation:dm-fadeUp 0.55s 0.16s ease both; }
        .dm-btn-primary { background:var(--dm-primary); color:var(--dm-primary-fg); border:none; padding:12px 28px; border-radius:var(--radius); font-size:0.9rem; font-weight:600; cursor:pointer; font-family:var(--font-sans); transition:opacity 0.2s, transform 0.15s; }
        .dm-btn-primary:hover { opacity:0.88; transform:translateY(-2px); }
        .dm-btn-ghost { background:transparent; color:var(--dm-fg); border:1px solid var(--dm-border); padding:12px 28px; border-radius:var(--radius); font-size:0.9rem; font-weight:500; cursor:pointer; font-family:var(--font-sans); transition:border-color 0.2s, background 0.2s; }
        .dm-btn-ghost:hover { border-color:var(--dm-primary-dim); background:var(--dm-card2); }

        /* HERO DEMO: the sheet stays white in dark mode because it is paper */
        .dm-demo-questions { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px; }
        .dm-demo-questions button { background:none; border:1px solid var(--dm-border); border-radius:var(--radius); padding:7px 13px; font:500 0.9rem/1.6 var(--font-sans); color:var(--dm-muted); cursor:pointer; }
        .dm-demo-questions button:hover { color:var(--dm-fg); border-color:var(--dm-muted); }
        .dm-demo-questions button:focus-visible { outline:2px solid var(--ring); outline-offset:3px; }
        .dm-demo-questions button[aria-pressed="true"] { background:var(--dm-fg); border-color:var(--dm-fg); color:var(--dm-bg); }
        .dm-sheet { background:#fff; color:oklch(0.28 0.02 262); border:1px solid var(--dm-border); border-bottom:0; border-radius:var(--radius) var(--radius) 0 0; padding:30px 36px 24px; }
        .dm-sheet h2 { font-size:1.2rem; font-weight:700; line-height:1.3; letter-spacing:-0.015em; color:var(--highlight-foreground); }
        .dm-sheet-file { font-size:0.82rem; color:oklch(0.5 0.015 260); margin:2px 0 18px; }
        .dm-clause { display:grid; grid-template-columns:28px 1fr; margin-bottom:13px; font-size:0.93rem; line-height:1.65; }
        .dm-clause b { font-weight:650; }
        .dm-clause-num { color:oklch(0.5 0.015 260); font-variant-numeric:tabular-nums; }
        .dm-clause mark { color:inherit; background:none; }
        .dm-clause mark.on { background:linear-gradient(var(--highlight), var(--highlight)) no-repeat 0 50% / 100% 88%; animation:dm-mark 0.6s cubic-bezier(0.3,0,0.2,1); }
        .dm-answer { min-height:104px; background:var(--dm-card); border:1px solid var(--dm-border); border-radius:0 0 var(--radius) var(--radius); padding:17px 36px 19px; }
        .dm-answer p { font-size:1.03rem; font-weight:600; line-height:1.5; }
        .dm-answer small { display:block; margin-top:5px; font-size:0.84rem; color:var(--dm-muted); }

        /* PIPELINE */
        .dm-pipe-section { margin-top:72px; }
        .dm-pipe-eyebrow { font-size:0.68rem; font-weight:600; letter-spacing:0.1em; text-transform:uppercase; color:var(--dm-muted); margin-bottom:18px; }
        .dm-pipe-card { background:var(--dm-card); border:1px solid var(--dm-border); border-radius:calc(var(--radius) * 1.4); padding:8px 10px 2px; }

        /* SECTIONS */
        .dm-section { padding:88px 48px; max-width:1080px; margin:0 auto; }
        .dm-eyebrow { font-size:0.68rem; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:var(--dm-primary); margin-bottom:10px; }
        .dm-section-title { font-size:clamp(1.8rem,3.5vw,2.6rem); font-weight:700; letter-spacing:-0.03em; line-height:1.15; margin-bottom:14px; font-family:var(--font-display); }
        .dm-section-sub { color:var(--dm-muted); font-size:1rem; max-width:500px; line-height:1.7; }
        .dm-divider { height:1px; margin:0 48px; background:linear-gradient(90deg,transparent,var(--dm-border),transparent); }

        /* FEAT GRID */
        .dm-feat-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-top:48px; }

        /* HOW */
        .dm-how-inner { display:grid; grid-template-columns:1fr 1fr; gap:72px; align-items:start; }

        /* CHAT */
        .dm-chat { background:var(--dm-card); border:1px solid var(--dm-border); border-radius:calc(var(--radius) * 1.4); overflow:hidden; }
        .dm-chat-bar { background:var(--dm-card2); border-bottom:1px solid var(--dm-border); padding:12px 16px; display:flex; align-items:center; gap:10px; }
        .dm-dot { width:9px; height:9px; border-radius:50%; display:inline-block; }
        .dm-chat-name { font-size:0.78rem; font-weight:500; color:var(--dm-muted); margin-left:4px; }
        .dm-chat-body { padding:18px; display:flex; flex-direction:column; gap:14px; }
        .dm-msg { display:flex; gap:9px; align-items:flex-start; }
        .dm-msg.user { flex-direction:row-reverse; }
        .dm-av { width:27px; height:27px; border-radius:50%; display:grid; place-items:center; font-size:0.65rem; font-weight:700; flex-shrink:0; }
        .dm-av-user { background:var(--dm-primary); color:var(--dm-primary-fg); }
        .dm-av-ai   { background:var(--dm-primary-subtle); color:var(--dm-on-subtle); border:1px solid var(--dm-primary-dim); }
        .dm-bubble { background:var(--dm-card2); border:1px solid var(--dm-border); border-radius:calc(var(--radius) * 1.4); padding:10px 13px; font-size:0.81rem; line-height:1.6; max-width:84%; color:var(--dm-fg); }
        .dm-msg.user .dm-bubble { background:var(--dm-primary-subtle); color:var(--dm-on-subtle); border-color:var(--dm-primary-dim); }
        .dm-source-chip { display:inline-flex; align-items:center; gap:5px; background:var(--dm-primary-subtle); border:1px solid var(--dm-primary-dim); border-radius:5px; padding:2px 8px; font-size:0.68rem; color:var(--dm-on-subtle); margin-top:7px; }

        /* COMPARE */
        .dm-compare { margin-top:48px; background:var(--dm-card); border:1px solid var(--dm-border); border-radius:calc(var(--radius) * 1.4); overflow:hidden; }
        .dm-compare-head { display:grid; grid-template-columns:1fr 1fr; border-bottom:1px solid var(--dm-border); }
        .dm-compare-doc { padding:15px 22px; display:flex; align-items:center; gap:9px; font-size:0.8rem; font-weight:600; }
        .dm-compare-doc:first-child { border-right:1px solid var(--dm-border); }
        .dm-doc-icon { width:28px; height:28px; border-radius:7px; background:var(--dm-primary-subtle); display:grid; place-items:center; color:var(--dm-on-subtle); }
        .dm-compare-row { display:grid; grid-template-columns:1fr 1fr; border-bottom:1px solid var(--dm-border); }
        .dm-compare-row:last-child { border-bottom:none; }
        .dm-cell { padding:14px 22px; font-size:0.8rem; color:var(--dm-muted); line-height:1.6; }
        .dm-cell:first-child { border-right:1px solid var(--dm-border); }
        .dm-cell b { color:var(--dm-fg); font-weight:600; }
        .dm-compare-q { padding:16px 22px; border-bottom:1px solid var(--dm-border); font-size:0.95rem; font-weight:600; }
        .dm-compare-q span { font-weight:400; color:var(--dm-muted); }

        /* CTA */
        .dm-cta { padding:96px 48px; text-align:center; position:relative; overflow:hidden; }
        .dm-cta-title { font-size:clamp(1.9rem,4vw,3rem); font-weight:700; letter-spacing:-0.03em; line-height:1.15; max-width:640px; margin:0 auto 14px; position:relative; z-index:1; font-family:var(--font-display); }
        .dm-cta-sub { color:var(--dm-muted); font-size:1rem; margin-bottom:32px; position:relative; z-index:1; }
        .dm-cta-actions { display:flex; gap:12px; justify-content:center; flex-wrap:wrap; position:relative; z-index:1; }

        /* FOOTER */
        .dm-footer { border-top:1px solid var(--dm-border); padding:26px 48px; display:flex; align-items:center; justify-content:space-between; font-size:0.77rem; color:var(--dm-muted); }
        .dm-footer-logo { font-weight:700; color:var(--dm-primary); font-family:var(--font-display); font-size:0.95rem; letter-spacing:-0.02em; }

        /* RESPONSIVE */
        @media (prefers-reduced-motion:reduce) { .dm-title,.dm-sub,.dm-actions,.dm-clause mark.on { animation:none; } }
        @media (max-width:960px) { .dm-hero { grid-template-columns:minmax(0,1fr); gap:48px; min-height:0; } }
        @media (max-width:960px) { .dm-feat-grid { grid-template-columns:repeat(2,1fr); } }
        @media (max-width:560px) { .dm-feat-grid { grid-template-columns:1fr; } }
        @media (max-width:360px) { .dm-doc-icon { display:none; } .dm-title { font-size:1.95rem; } }
        @media (max-width:768px) {
          .dm-nav { padding:0 18px; }
          .dm-navlinks { display:none; }
          .dm-hero { padding:96px 20px 64px; }
          .dm-sheet { padding:24px 20px 16px; }
          .dm-answer { padding:16px 20px; }
          .dm-section { padding:64px 20px; }
          .dm-how-inner { grid-template-columns:1fr; gap:44px; }
          .dm-compare-q,.dm-compare-doc,.dm-cell { padding:12px 14px; }
          .dm-cell { overflow-wrap:anywhere; }
          .dm-cell b { display:block; }
          .dm-footer { flex-direction:column; gap:10px; text-align:center; }
          .dm-divider { margin:0 20px; }
          .dm-cta { padding:64px 20px; }
        }
      `}</style>

      <div className="dm-root">
        {/* NAV */}
        <nav className={`dm-nav${scrolled ? " scrolled" : ""}`}>
          <div className="dm-logo">
            DocuMind
            <span>AI Document Intelligence</span>
          </div>
          <div className="dm-navlinks">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#compare">Compare</a>
          </div>
           <Link to="/register" className="dm-nav-cta" style={{ textDecoration: "none" }}>Get started</Link>
        </nav>

        {/* HERO */}
        <section className="dm-hero">
          <div>
            <h1 className="dm-title">
              Your documents,<br />
              <span className="dm-mark">finally answerable.</span>
            </h1>
            <p className="dm-sub">
              Upload a contract, report or paper and ask it a question. DocuMind answers
              from the text and names its source.
            </p>
            <div className="dm-actions">
               <Link to="/register" className="dm-btn-primary" style={{ textDecoration: "none" }}>Upload your first document</Link>
                <a href="https://github.com/mohsin-shk/DocuMind-BackEnd" target="_blank" rel="noopener noreferrer" className="dm-btn-ghost" style={{ textDecoration: "none" }}>View on GitHub</a>
            </div>
          </div>
          <HeroDemo />
        </section>

        {/* FEATURES */}
        <div className="dm-divider" />
        <section className="dm-section" id="features">
          <p className="dm-eyebrow">Capabilities</p>
          <h2 className="dm-section-title">Everything a document<br />workflow needs</h2>
          <p className="dm-section-sub">Upload your files, ask about one or two at a time, and see which documents each answer drew on.</p>
          <div className="dm-feat-grid">
            {features.map(f => <FeatCard key={f.title} {...f} />)}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <div className="dm-divider" />
        <section className="dm-section" id="how">
          <div className="dm-how-inner">
            <div>
              <p className="dm-eyebrow">How it works</p>
              <h2 className="dm-section-title">Six steps from<br />Document to insight</h2>
              <p className="dm-section-sub" style={{ marginBottom: 44 }}>
                A fully automated retrieval-augmented pipeline under the hood — you just ask questions.
              </p>
              {steps.map((s, i) => (
                <Step key={s.num} {...s} last={i === steps.length - 1} />
              ))}
            </div>
            <div className="dm-chat">
              <div className="dm-chat-bar">
                <span className="dm-dot" style={{ background: "#ff5f57" }} />
                <span className="dm-dot" style={{ background: "#febc2e" }} />
                <span className="dm-dot" style={{ background: "#28c840" }} />
                <FileText size={13} aria-hidden="true" style={{ marginLeft: 6, color: "var(--dm-muted)" }} />
                <span className="dm-chat-name">annual_report_2024.pdf</span>
              </div>
              <div className="dm-chat-body">
                <div className="dm-msg user">
                  <div className="dm-av dm-av-user">JD</div>
                  <div className="dm-bubble">What were the three main revenue drivers in Q3?</div>
                </div>
                <div className="dm-msg">
                  <div className="dm-av dm-av-ai">AI</div>
                  <div className="dm-bubble">
                    Based on the Q3 section, the three main revenue drivers were:<br /><br />
                    <b>1. SaaS subscriptions</b> — up 34% YoY, driven by enterprise tier expansion.<br />
                    <b>2. Professional services</b> — onboarding projects grew by $2.1M.<br />
                    <b>3. API consumption</b> — usage-based billing scaled with customer workloads.
                    <br /><br />
                    <span className="dm-source-chip"><FileText size={11} aria-hidden="true" /> annual_report_2024</span>
                  </div>
                </div>
                <div className="dm-msg user">
                  <div className="dm-av dm-av-user">JD</div>
                  <div className="dm-bubble">Any risks flagged for Q4?</div>
                </div>
                <div className="dm-msg">
                  <div className="dm-av dm-av-ai">AI</div>
                  <div className="dm-bubble">
                    The report flags two Q4 risks: macroeconomic headwinds affecting enterprise deal velocity, and supply-chain delays on hardware SKUs.
                    <br /><br />
                    <span className="dm-source-chip"><FileText size={11} aria-hidden="true" /> annual_report_2024</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="dm-pipe-section">
            <p className="dm-pipe-eyebrow">How your document becomes an answer</p>
            <div className="dm-pipe-card">
              <PipelineCanvas />
            </div>
          </div>
        </section>

        {/* COMPARE */}
        <div className="dm-divider" />
        <section className="dm-section" id="compare">
          <p className="dm-eyebrow">Multi-document</p>
          <h2 className="dm-section-title">Compare two documents<br />in one chat</h2>
          <p className="dm-section-sub">Add two documents to a chat and ask how they differ. DocuMind searches both before it answers.</p>
          <div className="dm-compare">
            <p className="dm-compare-q"><span>Example question:</span> How do these two contracts differ?</p>
            <div className="dm-compare-head">
              <div className="dm-compare-doc"><div className="dm-doc-icon"><FileText size={15} aria-hidden="true" /></div> contract_v1.pdf</div>
              <div className="dm-compare-doc"><div className="dm-doc-icon"><FileText size={15} aria-hidden="true" /></div> contract_v2.pdf</div>
            </div>
            {compareRows.map((r, i) => (
              <div className="dm-compare-row" key={i}>
                <div className="dm-cell">{r.a}</div>
                <div className="dm-cell">{r.b}</div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="dm-cta">
          <h2 className="dm-cta-title">Stop reading documents.<br />Start asking them questions.</h2>
          <p className="dm-cta-sub">Free to try. No credit card needed.</p>
          <div className="dm-cta-actions">
             <Link to="/register" className="dm-btn-primary" style={{ textDecoration: "none" }}>Upload your first document</Link>
             <a href="https://github.com/mohsin-shk/DocuMind-BackEnd" target="_blank" rel="noopener noreferrer" className="dm-btn-ghost" style={{ textDecoration: "none" }}>View on GitHub</a>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="dm-footer">
          <span className="dm-footer-logo">DocuMind</span>
          {/* <span>Built with React  · Tailwind  ·  Shadcn  ·  Pinecone ·  GPT-4.1 mini  ·  OpenAI</span> */}
          <span>© 2026 DocuMind</span>
        </footer>
      </div>
    </>
  );
};

export default LandingPage;