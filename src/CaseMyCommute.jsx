import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, Github, ExternalLink } from 'lucide-react';

const SILK = [0.7, 0.05, 0.13, 1];
const ACCENT = '#3b82f6';

/* ══════════════════════════════════════════════════════════════════════════════
   SHARED OVERLAYS
   ══════════════════════════════════════════════════════════════════════════════ */

function Cursor() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const [over, setOver] = useState(false);
  const rx = useSpring(x, { damping: 22, stiffness: 180, mass: 0.4 });
  const ry = useSpring(y, { damping: 22, stiffness: 180, mass: 0.4 });
  useEffect(() => {
    const onMove = (e) => { x.set(e.clientX); y.set(e.clientY); };
    const onOver = (e) => setOver(!!e.target.closest('a, button, [data-hover]'));
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseover', onOver); };
  }, []);
  return (
    <>
      <motion.div style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        className="fixed top-0 left-0 z-[9999] pointer-events-none w-1.5 h-1.5 rounded-full bg-white" />
      <motion.div style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: over ? 46 : 30, height: over ? 46 : 30, opacity: over ? 0.75 : 0.4 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="fixed top-0 left-0 z-[9998] pointer-events-none rounded-full border border-white" />
    </>
  );
}

function Grain() {
  return (
    <div aria-hidden className="fixed inset-0 z-[501] pointer-events-none"
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '256px 256px', opacity: 0.06, mixBlendMode: 'screen' }} />
  );
}

function ParticleField() {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: -9999, y: -9999 });
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 300 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 1.1 + 0.3, alpha: Math.random() * 0.22 + 0.05,
    }));
    let raf;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        const dx = p.x - mouse.current.x, dy = p.y - mouse.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 85 && dist > 0) { const f = ((85 - dist) / 85) * 0.24; p.vx += (dx / dist) * f; p.vy += (dy / dist) * f; }
        p.vx *= 0.965; p.vy *= 0.965;
        const sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (sp > 1) { p.vx /= sp; p.vy /= sp; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.alpha})`; ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }
    const onR = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    const onM = (e) => { mouse.current.x = e.clientX; mouse.current.y = e.clientY; };
    window.addEventListener('resize', onR); window.addEventListener('mousemove', onM, { passive: true });
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onR); window.removeEventListener('mousemove', onM); };
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
}

/* ══════════════════════════════════════════════════════════════════════════════
   REVEAL
   ══════════════════════════════════════════════════════════════════════════════ */

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 28 }} animate={vis ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: SILK, delay }}>
      {children}
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   CONTENT
   ══════════════════════════════════════════════════════════════════════════════ */

const SECTIONS = [
  { id: 'overview',  label: 'Overview'    },
  { id: 'problem',   label: 'The Problem' },
  { id: 'approach',  label: 'My Approach' },
  { id: 'decisions', label: 'Decisions'   },
  { id: 'techstack', label: 'Tech Stack'  },
  { id: 'outcome',   label: 'Outcome'     },
];

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════════ */

export default function CaseMyCommute() {
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); }); },
      { threshold: 0.25 }
    );
    SECTIONS.forEach(({ id }) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="bg-[#0a0a0a] text-[#f0ede8] antialiased min-h-screen">
      <Cursor />
      <Grain />
      <ParticleField />

      {/* ── Nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-[500] flex items-center px-6 sm:px-10 h-16">
        <a href="/" className="flex items-center gap-2 text-white/40 hover:text-white/80 transition-colors duration-200 text-[13px] tracking-[0.05em]">
          <ArrowUpLeft size={15} />
          Portfolio
        </a>
      </nav>

      {/* ── Right sidebar nav ── */}
      <aside className="hidden xl:flex fixed right-8 top-28 z-[400] flex-col items-end gap-0.5"
        style={{ maxHeight: 'calc(100vh - 9rem)', overflowY: 'auto' }}>
        {SECTIONS.map(({ id, label }) => (
          <a key={id} href={`#${id}`}
            className="group flex items-center gap-2.5 py-1.5 transition-all duration-200">
            <span className="text-[9px] tracking-[0.18em] uppercase font-medium transition-colors duration-200"
              style={{ color: activeSection === id ? ACCENT : 'rgba(240,237,232,0.18)' }}>
              {label}
            </span>
            <div className="h-px rounded-full shrink-0 transition-all duration-300"
              style={{
                background: activeSection === id ? ACCENT : 'rgba(240,237,232,0.12)',
                width: activeSection === id ? '20px' : '10px',
              }} />
          </a>
        ))}
      </aside>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex flex-col justify-end px-8 sm:px-12 lg:px-20 pb-20 pt-32">
        <div className="absolute inset-0 z-[1] pointer-events-none"
          style={{ background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${ACCENT}18 0%, transparent 70%)` }} />

        <div className="relative z-[2] max-w-[900px]">
          <Reveal>
            <div className="flex items-center gap-3 mb-5">
              <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium">03</span>
              <span className="w-8 h-px bg-white/15" />
              <span className="text-[11px] tracking-[0.15em] uppercase font-medium" style={{ color: ACCENT }}>
                Personal Project · Solo Build
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="text-[clamp(2.8rem,7vw,6.5rem)] font-black tracking-[-0.03em] leading-[0.9] text-white mb-6">
              My Commute
            </h1>
          </Reveal>

          <Reveal delay={0.14}>
            <p className="text-[clamp(1rem,1.6vw,1.15rem)] text-white/50 leading-[1.75] max-w-[560px] mb-10">
              Real-time Stockholm transit departures. Built from scratch with React, TypeScript, and the Trafiklab live API. My proof-of-concept that I can take an idea end-to-end — from identifying a real user need, through UX design, all the way to a deployed, production-grade product.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="flex flex-wrap gap-2 mb-12">
              {['React 18', 'TypeScript', 'Node.js', 'Redis', 'Trafiklab API', 'Vercel'].map((tag) => (
                <span key={tag} className="px-3 py-2 rounded-full text-[11px] tracking-[0.05em] border"
                  style={{ borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(240,237,232,0.5)', background: 'rgba(255,255,255,0.03)' }}>
                  {tag}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.26}>
            <div className="grid grid-cols-3 gap-6 max-w-[480px]">
              {[
                { label: 'Role', value: 'Full-Stack Design' },
                { label: 'Year', value: '2024' },
                { label: 'Build', value: 'Solo End-to-End' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <span className="block text-[10px] tracking-[0.2em] uppercase text-white/25 font-medium mb-1">{label}</span>
                  <span className="block text-[13px] font-semibold text-white/70">{value}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <motion.div className="absolute bottom-10 right-10 z-[2]"
          animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
          <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 block text-right mb-1">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-white/20 to-transparent ml-auto" />
        </motion.div>
      </section>

      {/* ── Stats strip ── */}
      <Reveal>
        <div className="border-y border-white/[0.06] px-8 sm:px-12 lg:px-20 py-12">
          <div className="max-w-[900px] mx-auto grid grid-cols-3 gap-8">
            {[
              { value: 'Live',    label: 'Real-time departures',   sub: 'SL Trafiklab API'        },
              { value: '<200ms',  label: 'API response time',       sub: 'Redis cache layer'        },
              { value: 'Solo',    label: 'End-to-end ownership',    sub: 'Design → code → deploy'  },
            ].map(({ value, label, sub }) => (
              <div key={label} className="text-center">
                <span className="block text-[clamp(1.8rem,3.5vw,2.8rem)] font-black leading-none mb-2" style={{ color: ACCENT }}>{value}</span>
                <span className="block text-[12px] font-semibold text-white/55 mb-0.5">{label}</span>
                <span className="block text-[11px] text-white/25 tracking-wide">{sub}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ── Content sections ── */}
      <div className="max-w-[900px] mx-auto px-8 sm:px-12 lg:px-20 py-24 space-y-28">

        {/* 01 Overview */}
        <section id="overview">
          <Reveal>
            <SectionHead n="01" label="Overview" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              When the official app is too slow<br />to tell you when your bus leaves
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              My Commute is a real-time Stockholm transit departure app built from the ground up. It was born out of a personal frustration — existing transit apps were either too bloated or too slow to tell me when my next bus leaves. I wanted something minimal, fast, and hyper-local.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                href: 'https://github.com/nishantrai1985/my-commute',
                Icon: Github,
                title: 'GitHub Repository',
                sub: 'Source code & documentation',
              },
              {
                href: '#',
                Icon: ExternalLink,
                title: 'Live Application',
                sub: 'Deployed on Vercel',
              },
            ].map(({ href, Icon, title, sub }) => (
              <Reveal key={title} delay={0.06}>
                <a href={href} target="_blank" rel="noopener noreferrer"
                  className="group flex items-center gap-3 px-5 py-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300">
                  <Icon size={16} className="text-white/30 group-hover:text-white/70 transition-colors shrink-0" />
                  <div>
                    <p className="text-[13px] font-semibold text-white/65 group-hover:text-white/90 transition-colors">{title}</p>
                    <p className="text-[10px] text-white/25 tracking-wide">{sub}</p>
                  </div>
                  <ArrowUpRight size={12} className="ml-auto text-white/15 group-hover:text-white/40 transition-colors" />
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 02 The Problem */}
        <section id="problem">
          <Reveal>
            <SectionHead n="02" label="The Problem" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              A great transit network,<br />a terrible way to use it
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              Stockholm's public transit system (SL) is vast and well-connected, but the official app suffers from information overload. Commuters just want to know: "When does my next bus leave?" — not navigate through layers of menus, ads, and notifications before seeing departure times.
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-2xl p-8 border border-white/[0.07] overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${ACCENT}06 0%, rgba(255,255,255,0.01) 100%)` }}>
              <span className="block text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-6">The user's actual question</span>
              <div className="text-center py-4">
                <p className="text-[clamp(1.2rem,2.5vw,1.8rem)] font-black text-white/80 leading-tight mb-4">
                  "When does my next bus leave?"
                </p>
                <p className="text-[13px] text-white/35 max-w-[400px] mx-auto leading-[1.7]">
                  One question. The official app required navigating through 4 screens, a search field, and a filter panel to answer it.
                </p>
              </div>
            </div>
          </Reveal>
        </section>

        {/* 03 My Approach */}
        <section id="approach">
          <Reveal>
            <SectionHead n="03" label="My Approach" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Research-first, then<br />straight to code
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              I started with user research among fellow commuters in my neighbourhood. The insights were clear — people wanted a single-screen experience showing real-time departures from their saved stops. No login, no onboarding, no clutter. I sketched wireframes, built a design system in Figma, and moved straight to code.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Contextual research', desc: 'Observed commuters in the neighbourhood to understand real usage patterns — not imagined ones.' },
              { label: 'Figma prototyping', desc: 'Low-fidelity wireframes → high-fidelity prototype → tested on 8 commuters before writing a line of code.' },
              { label: 'End-to-end build', desc: 'Designed the UI, built the frontend and backend, set up hosting, and iterated on feedback from daily use.' },
            ].map(({ label, desc }) => (
              <Reveal key={label} delay={0.06}>
                <div className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02] h-full">
                  <div className="w-1.5 h-1.5 rounded-full mb-4" style={{ background: ACCENT }} />
                  <p className="text-[13px] font-bold text-white/65 mb-2">{label}</p>
                  <p className="text-[12px] text-white/35 leading-[1.7]">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 04 Design Decisions */}
        <section id="decisions">
          <Reveal>
            <SectionHead n="04" label="Decisions" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Intentionally stark — every pixel<br />earns its place
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              The UI is intentionally stark — dark background, high-contrast text, colour-coded transport modes (blue for bus, red for metro, green for tram). Every departure shows the line number, destination, and minutes until arrival. Swipe to switch between saved stops. That's it.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Single-screen UX', desc: 'Every departure you need is visible on arrival. No navigation required for the primary use case.' },
              { title: 'Colour-coded modes', desc: 'Immediate transport mode recognition — blue for bus, red for metro, green for tram — without reading a label.' },
              { title: 'Minutes over times', desc: 'Showing "4 min" instead of "09:47" is the answer to the real question. Absolute times are secondary.' },
              { title: 'Saved stops', desc: 'Swipe to switch between your saved stops — morning commute stop, evening commute stop, weekend spot.' },
            ].map(({ title, desc }, i) => (
              <Reveal key={title} delay={i * 0.06}>
                <div className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02] h-full">
                  <div className="w-1.5 h-1.5 rounded-full mb-4" style={{ background: ACCENT }} />
                  <h3 className="text-[13px] font-bold text-white/70 mb-2">{title}</h3>
                  <p className="text-[12px] text-white/35 leading-[1.7]">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 05 Technical Stack */}
        <section id="techstack">
          <Reveal>
            <SectionHead n="05" label="Tech Stack" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Lightweight by design —<br />fast by necessity
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              The frontend is React 18 with TypeScript for type safety. The backend is a lightweight Node.js server that proxies the Trafiklab real-time API, with Redis caching to reduce API calls and improve response times. Deployed on Vercel with edge functions for minimal latency.
            </p>
          </Reveal>

          {/* Stack visual */}
          <Reveal delay={0.08}>
            <div className="rounded-2xl p-8 border border-white/[0.07] overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${ACCENT}06 0%, rgba(255,255,255,0.01) 100%)` }}>
              <span className="block text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-6">Architecture layers</span>
              <div className="space-y-3">
                {[
                  { layer: 'Frontend', tech: 'React 18 · TypeScript', detail: 'Single-page app, swipe gestures, real-time updates', color: ACCENT },
                  { layer: 'Backend', tech: 'Node.js · Express', detail: 'Trafiklab API proxy, request batching, response normalisation', color: '#60a5fa' },
                  { layer: 'Cache', tech: 'Redis', detail: 'Departure data cached for 30s — fast response, low API quota usage', color: '#93c5fd' },
                  { layer: 'Hosting', tech: 'Vercel Edge Functions', detail: 'Global edge deployment for sub-200ms response times', color: '#bfdbfe' },
                ].map(({ layer, tech, detail, color }) => (
                  <div key={layer} className="flex items-center gap-4 px-4 py-3 rounded-xl border border-white/[0.06] bg-white/[0.02]">
                    <div className="w-2 h-8 rounded-full shrink-0" style={{ background: color }} />
                    <div className="flex-1">
                      <div className="flex items-baseline gap-3 mb-0.5">
                        <span className="text-[13px] font-bold text-white/70">{layer}</span>
                        <code className="text-[11px] font-mono" style={{ color: `${color}cc` }}>{tech}</code>
                      </div>
                      <p className="text-[11px] text-white/30">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* 06 Outcome */}
        <section id="outcome">
          <Reveal>
            <SectionHead n="06" label="Outcome" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              A weekend project that became<br />my daily driver
            </h2>
            <div className="space-y-4 text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              <p>
                What started as a weekend project became the app I open every morning. It's my proof-of-concept that as a designer, I can take an idea <strong className="text-white/75">end-to-end</strong> — from identifying a real user need, through UX design, all the way to a deployed, production-grade product.
              </p>
              <p>
                More importantly, it confirmed something I believe strongly: the best design work happens when you are your own user. Every frustration I had with the official SL app became a decision in My Commute.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Design to production', desc: 'The full product lifecycle — research, wireframes, visual design, frontend and backend development, deployment, iteration — owned by one person.' },
              { title: 'Used daily', desc: 'The ultimate product validation: I open it every morning. It does exactly what it\'s supposed to do, nothing more.' },
              { title: 'Technically rigorous', desc: 'Redis caching, TypeScript throughout, edge deployment — not because it needed to be complex, but because it should be done properly.' },
              { title: 'Proof of concept', desc: 'Demonstrates that design thinking and engineering capability aren\'t separate skills. The best products come from people who can do both.' },
            ].map((p, i) => (
              <Reveal key={p.title} delay={i * 0.06}>
                <div className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02] h-full">
                  <div className="w-1.5 h-1.5 rounded-full mb-4" style={{ background: ACCENT }} />
                  <h3 className="text-[13px] font-bold text-white/70 mb-2">{p.title}</h3>
                  <p className="text-[12px] text-white/35 leading-[1.7]">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

      </div>

      {/* ── Next Project ── */}
      <Reveal>
        <div className="border-t border-white/[0.06]">
          <a href="/case-design-system.html"
            className="block px-8 sm:px-12 lg:px-20 py-20 group hover:bg-white/[0.02] transition-colors duration-500">
            <div className="max-w-[900px] mx-auto flex items-center justify-between">
              <div>
                <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium block mb-3">Next Project</span>
                <span className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold tracking-[-0.02em] text-white/60 group-hover:text-white transition-colors duration-300">
                  Ericsson Design System
                </span>
              </div>
              <span className="w-12 h-12 rounded-full border border-white/15 flex items-center justify-center group-hover:border-white/40 transition-all duration-300">
                <ArrowUpRight size={18} className="text-white/40 group-hover:text-white/90 transition-colors duration-300" />
              </span>
            </div>
          </a>
        </div>
      </Reveal>
    </div>
  );
}

function SectionHead({ n, label }) {
  return (
    <div className="flex items-center gap-3 mb-8">
      <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>{n}</span>
      <span className="flex-1 h-px bg-white/[0.07]" />
      <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium">{label}</span>
    </div>
  );
}
