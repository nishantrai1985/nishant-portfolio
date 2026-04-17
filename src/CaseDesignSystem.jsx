import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, Award, Layers, Users } from 'lucide-react';

const SILK = [0.7, 0.05, 0.13, 1];
const ACCENT = '#a855f7';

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
  { id: 'overview',      label: 'Overview'            },
  { id: 'contribution',  label: 'My Contribution'     },
  { id: 'components',    label: 'Components'          },
  { id: 'foundations',   label: 'Foundations'         },
  { id: 'in-practice',   label: 'In Practice'         },
  { id: 'impact',        label: 'Impact'              },
];

const COMPONENT_GROUPS = [
  {
    category: 'Forms & Input',
    items: ['Text Field', 'Dropdown Select', 'Radio Button', 'Checkbox', 'Toggle Switch', 'Date Picker'],
  },
  {
    category: 'Navigation',
    items: ['Tab Bar', 'Breadcrumb', 'Side Navigation', 'Pagination', 'Stepper'],
  },
  {
    category: 'Data Display',
    items: ['Data Table', 'Status Badge', 'Tooltip', 'Progress Bar', 'Metric Card'],
  },
  {
    category: 'Feedback & Overlay',
    items: ['Notification Banner', 'Inline Alert', 'Modal Dialog', 'Loading Spinner'],
  },
];

const EDS_LAYERS = [
  {
    level: '01',
    name: 'Foundations',
    desc: 'The base layer — typography (Hilda typeface), color tokens, spacing scale, grid, and iconography. All visual decisions start here.',
    items: ['Hilda Typeface', 'Color Tokens', 'Spacing Scale', 'Grid System', 'Iconography'],
    color: '#a855f7',
  },
  {
    level: '02',
    name: 'Components',
    desc: 'Self-contained, reusable UI building blocks built on top of foundations. Technology-agnostic — vanilla JS with no framework dependency.',
    items: ['Form Controls', 'Navigation', 'Data Display', 'Feedback', 'Layout'],
    color: '#c084fc',
  },
  {
    level: '03',
    name: 'Patterns',
    desc: 'Opinionated combinations of components solving recurring UX problems — search flows, data entry wizards, dashboard layouts.',
    items: ['Search Patterns', 'Wizard Flows', 'Dashboard Layouts', 'Empty States'],
    color: '#d8b4fe',
  },
];

const PRINCIPLES = [
  {
    title: 'Accessibility by default',
    desc: 'Color palette developed specifically to accommodate common color vision deficiencies. Every component meets WCAG contrast requirements out of the box.',
  },
  {
    title: 'Tokens-first architecture',
    desc: 'All theme values — color, spacing, typography — defined centrally as tokens and inherited across the system, enabling dark/light theming without component changes.',
  },
  {
    title: 'Technology-agnostic',
    desc: 'Vanilla JavaScript at the core means EDS works with any frontend stack. Teams could adopt it regardless of their chosen framework.',
  },
  {
    title: 'Collaborative by design',
    desc: 'A living system built on contribution from across the organisation. Designers and developers share feedback and contribute back — the system grows with its users.',
  },
];

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════════ */

export default function CaseDesignSystem() {
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); });
    }, { threshold: 0.3 });
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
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
        {/* Gradient glow */}
        <div className="absolute inset-0 z-[1] pointer-events-none"
          style={{ background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${ACCENT}18 0%, transparent 70%)` }} />

        <div className="relative z-[2] max-w-[900px]">
          {/* Contributor disclaimer — top of everything */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 border"
            style={{ background: `${ACCENT}12`, borderColor: `${ACCENT}30` }}>
            <Users size={11} style={{ color: ACCENT }} />
            <span className="text-[10px] tracking-[0.18em] uppercase font-medium" style={{ color: ACCENT }}>
              Contributor · Not the project lead
            </span>
          </div>

          <Reveal>
            <div className="flex items-center gap-3 mb-5">
              <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium">04</span>
              <span className="w-8 h-px bg-white/15" />
              <span className="flex items-center gap-1.5 text-[11px] tracking-[0.15em] uppercase font-medium"
                style={{ color: ACCENT }}>
                <Award size={11} />
                iF Award 2019 · Red Dot 2018
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="text-[clamp(2.8rem,7vw,6.5rem)] font-black tracking-[-0.03em] leading-[0.9] text-white mb-6">
              Ericsson<br />Design System
            </h1>
          </Reveal>

          <Reveal delay={0.14}>
            <p className="text-[clamp(1rem,1.6vw,1.15rem)] text-white/50 leading-[1.75] max-w-[560px] mb-10">
              EDS is Ericsson's unified design language — a living system of foundations, components, and patterns used across the company's global product portfolio. I was one of the contributing designers, focused on building UI components and shaping foundational guidelines.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="flex flex-wrap gap-2 mb-12">
              {['UI Component Design', 'Design Tokens', 'Figma', 'Foundations', 'Accessibility', 'B2B Enterprise', 'Contribution'].map(tag => (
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
                { label: 'Role', value: 'Component Contributor' },
                { label: 'Years Active', value: '2018 – 2023' },
                { label: 'Awards', value: 'iF + Red Dot' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <span className="block text-[10px] tracking-[0.2em] uppercase text-white/25 font-medium mb-1">{label}</span>
                  <span className="block text-[13px] font-semibold text-white/70">{value}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Scroll hint */}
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
              { value: '80+', label: 'Components in EDS', sub: 'Across all categories' },
              { value: '2',   label: 'Projects applied in', sub: 'Drone Mobility · Recurring Business' },
              { value: '2×',  label: 'Industry awards', sub: 'iF Design 2019 · Red Dot 2018' },
            ].map(({ value, label, sub }) => (
              <div key={label} className="text-center">
                <span className="block text-[clamp(2rem,4vw,3rem)] font-black leading-none mb-2" style={{ color: ACCENT }}>{value}</span>
                <span className="block text-[13px] font-semibold text-white/60 mb-0.5">{label}</span>
                <span className="block text-[11px] text-white/25 tracking-wide">{sub}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="max-w-[900px] mx-auto px-8 sm:px-12 lg:px-20 py-24 space-y-28">

        {/* ── 01 Overview ── */}
        <section id="overview">
          <Reveal>
            <div className="flex items-center gap-3 mb-8">
              <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>01</span>
              <span className="flex-1 h-px bg-white/[0.07]" />
              <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium">Overview</span>
            </div>
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              A design system built to unify<br />Ericsson's global product portfolio
            </h2>
            <div className="space-y-4 text-[15px] text-white/55 leading-[1.85] pb-0.5">
              <p>
                The Ericsson Design System (EDS) is a comprehensive digital design language created to establish a consistent visual identity and user experience across Ericsson's diverse product landscape — spanning network management tools, dashboards, operational software, and consumer interfaces across six global regions.
              </p>
              <p>
                At its core, EDS is built on a <strong className="text-white/75">design tokens philosophy</strong> — all theme-related values (color, spacing, typography) are defined centrally and inherited across the system. This enables seamless light and dark theming without touching individual components. The system is technology-agnostic, using vanilla JavaScript to ensure it could be adopted by teams regardless of their frontend framework.
              </p>
              <p>
                EDS received the <strong className="text-white/75">iF Design Award 2019</strong> and the <strong className="text-white/75">Red Dot Award 2018</strong> for its innovative approach to interface design and its role in enabling agile, consistent product development at scale.
              </p>
            </div>
          </Reveal>
        </section>

        {/* ── 02 My Contribution ── */}
        <section id="contribution">
          <Reveal>
            <div className="flex items-center gap-3 mb-8">
              <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>02</span>
              <span className="flex-1 h-px bg-white/[0.07]" />
              <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium">My Contribution</span>
            </div>
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              One voice among many —<br />contribution over ownership
            </h2>
          </Reveal>

          {/* Disclaimer card */}
          <Reveal delay={0.05}>
            <div className="rounded-2xl p-6 mb-8 border"
              style={{ background: `${ACCENT}0a`, borderColor: `${ACCENT}25` }}>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: `${ACCENT}20` }}>
                  <Users size={14} style={{ color: ACCENT }} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-white/80 mb-1">Transparency note</p>
                  <p className="text-[13px] text-white/45 leading-[1.75]">
                    EDS was created and driven by a dedicated multidisciplinary team at Ericsson in collaboration with Stockholm Design Lab. My involvement was as one of several contributing designers — I did not lead or own this project. My work focused on a specific subset of UI components and providing input on foundational guidelines and principles.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="space-y-4 text-[15px] text-white/55 leading-[1.85] pb-0.5">
              <p>
                My contribution to EDS spanned two dimensions: <strong className="text-white/75">building UI components</strong> and <strong className="text-white/75">providing input on foundations and principles</strong>. Working alongside the core EDS team, I contributed components that would go on to be used across Ericsson's B2B product portfolio — including projects I personally led, such as Drone Mobility and Recurring Business.
              </p>
              <p>
                Contributing to a design system at this scale taught me the discipline of designing for reuse rather than for a single use case — every component decision had to account for multiple contexts, themes, accessibility requirements, and developer implementation. The system's "Foundations-first" philosophy, inspired by Brad Frost's atomic design, became a fundamental part of how I approach design work.
              </p>
            </div>
          </Reveal>
        </section>

        {/* ── 03 Components ── */}
        <section id="components">
          <Reveal>
            <div className="flex items-center gap-3 mb-8">
              <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>03</span>
              <span className="flex-1 h-px bg-white/[0.07]" />
              <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium">Components</span>
            </div>
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              UI components contributed
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              My component work spanned form controls, navigation elements, data display, and feedback patterns — all built to the EDS specification with dark and light theme support, accessibility baked in, and design tokens wired throughout.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {COMPONENT_GROUPS.map(({ category, items }, i) => (
              <Reveal key={category} delay={i * 0.06}>
                <div className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02] h-full">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: ACCENT }} />
                    <span className="text-[11px] tracking-[0.15em] uppercase font-medium" style={{ color: ACCENT }}>
                      {category}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {items.map(item => (
                      <span key={item} className="px-2.5 py-1 rounded-lg text-[12px] text-white/50 border border-white/[0.08] bg-white/[0.02]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Visual mock — component anatomy */}
          <Reveal delay={0.2}>
            <div className="mt-8 rounded-2xl p-8 border border-white/[0.07] overflow-hidden relative"
              style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.06) 0%, rgba(255,255,255,0.01) 100%)' }}>
              <span className="block text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-6">Component anatomy — Design token layers</span>

              {/* Token hierarchy visual */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: 'Global tokens', desc: 'Base values', example: '--color-purple-500', color: '#a855f7' },
                  { label: 'Alias tokens',  desc: 'Semantic meaning', example: '--color-accent', color: '#c084fc' },
                  { label: 'Component tokens', desc: 'Local override', example: '--button-bg', color: '#d8b4fe' },
                ].map(({ label, desc, example, color }) => (
                  <div key={label} className="text-center">
                    <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
                      style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
                      <div className="w-4 h-4 rounded-md" style={{ background: color }} />
                    </div>
                    <span className="block text-[12px] font-semibold text-white/60 mb-0.5">{label}</span>
                    <span className="block text-[10px] text-white/30 mb-2">{desc}</span>
                    <code className="text-[9px] text-white/20 font-mono">{example}</code>
                  </div>
                ))}
              </div>

              {/* Arrow connectors */}
              <div className="flex items-center justify-center gap-4 text-white/15 text-[10px] tracking-[0.15em] uppercase">
                <span>Global</span>
                <span>→</span>
                <span>Alias</span>
                <span>→</span>
                <span>Component</span>
                <span>→</span>
                <span className="text-white/30">Rendered UI</span>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ── 04 Foundations ── */}
        <section id="foundations">
          <Reveal>
            <div className="flex items-center gap-3 mb-8">
              <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>04</span>
              <span className="flex-1 h-px bg-white/[0.07]" />
              <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium">Foundations</span>
            </div>
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Input on EDS foundations<br />and principles
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              Beyond components, I contributed feedback and input on EDS's foundational layer — the structural guidelines that determine how all applications organise and present information. EDS Foundations are inspired by atomic design, dividing application content into three hierarchical levels to ensure consistent information architecture across products.
            </p>
          </Reveal>

          {/* EDS layer stack */}
          <div className="space-y-4 mb-12">
            {EDS_LAYERS.map((layer, i) => (
              <Reveal key={layer.name} delay={i * 0.08}>
                <div className="rounded-2xl p-6 border border-white/[0.07] flex gap-6 items-start"
                  style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${layer.color}15`, border: `1px solid ${layer.color}25` }}>
                      <span className="text-[10px] font-bold tracking-widest" style={{ color: layer.color }}>{layer.level}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[14px] font-bold text-white/80 mb-1.5">{layer.name}</h3>
                    <p className="text-[13px] text-white/40 leading-[1.7] mb-3">{layer.desc}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {layer.items.map(item => (
                        <span key={item} className="px-2 py-0.5 rounded-md text-[11px] border"
                          style={{ borderColor: `${layer.color}25`, color: `${layer.color}cc`, background: `${layer.color}0a` }}>
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Themes */}
          <Reveal delay={0.2}>
            <div className="grid grid-cols-2 gap-4">
              {[
                { name: 'Light theme', desc: 'Optimised for text-heavy interfaces — forms, wizards, configuration panels. Maximum readability in ambient conditions.', bg: '#f5f5f5', text: '#1a1a1a', accent: ACCENT },
                { name: 'Dark theme', desc: 'Built for dashboards and network operation centres. Reduces eye strain in low-light environments with high data density.', bg: '#141414', text: '#e8e4de', accent: ACCENT },
              ].map(({ name, desc, bg, text }) => (
                <div key={name} className="rounded-2xl overflow-hidden border border-white/[0.07]">
                  <div className="p-5 flex items-start justify-between" style={{ background: bg }}>
                    <div>
                      <div className="w-20 h-2 rounded mb-2" style={{ background: text, opacity: 0.8 }} />
                      <div className="w-14 h-1.5 rounded mb-3" style={{ background: text, opacity: 0.3 }} />
                      <div className="flex gap-1.5">
                        <div className="w-14 h-6 rounded-md" style={{ background: ACCENT, opacity: 0.9 }} />
                        <div className="w-14 h-6 rounded-md border" style={{ borderColor: text, opacity: 0.3 }} />
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {['#a855f7', '#6366f1', '#3b82f6'].map(c => (
                        <div key={c} className="w-3 h-3 rounded-full" style={{ background: c }} />
                      ))}
                    </div>
                  </div>
                  <div className="p-4 bg-white/[0.02]">
                    <span className="block text-[12px] font-semibold text-white/70 mb-1">{name}</span>
                    <p className="text-[12px] text-white/35 leading-[1.6]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* ── 05 In Practice ── */}
        <section id="in-practice">
          <Reveal>
            <div className="flex items-center gap-3 mb-8">
              <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>05</span>
              <span className="flex-1 h-px bg-white/[0.07]" />
              <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium">In Practice</span>
            </div>
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Where I applied EDS
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              EDS wasn't just a system I contributed to — it became the design foundation for two major projects I led at Ericsson. Using a shared design language meant faster handoffs, consistent interactions, and a higher baseline of quality from day one.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                number: '01',
                title: 'Drone Mobility Platform',
                desc: 'Used EDS components across the operator dashboard, controller UI, and analytics views. Dark theme optimised for real-time situational awareness.',
                tags: ['Dark Theme', 'Dashboard', 'Navigation', 'Data Display'],
                href: '/case-drone-mobility.html',
                accent: '#f97316',
              },
              {
                number: '02',
                title: 'Recurring Business',
                desc: 'Applied EDS form patterns, table components, and status indicators to build the subscription automation interface and contract management views.',
                tags: ['Light + Dark', 'Forms', 'Tables', 'Status Indicators'],
                href: '/case-recurring-business.html',
                accent: '#14b8a6',
              },
            ].map((p) => (
              <Reveal key={p.number} delay={0.08}>
                <a href={p.href} className="group block rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-[10px] tracking-[0.2em] uppercase font-medium text-white/20">{p.number}</span>
                    <ArrowUpRight size={14} className="text-white/20 group-hover:text-white/60 transition-colors duration-200" />
                  </div>
                  <h3 className="text-[14px] font-bold text-white/75 mb-2 group-hover:text-white/90 transition-colors duration-200">{p.title}</h3>
                  <p className="text-[12px] text-white/35 leading-[1.65] mb-4">{p.desc}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.map(t => (
                      <span key={t} className="px-2 py-0.5 rounded-md text-[10px] border"
                        style={{ borderColor: `${p.accent}25`, color: `${p.accent}99`, background: `${p.accent}0a` }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── 06 Impact ── */}
        <section id="impact">
          <Reveal>
            <div className="flex items-center gap-3 mb-8">
              <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>06</span>
              <span className="flex-1 h-px bg-white/[0.07]" />
              <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium">Impact</span>
            </div>
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              A system that shapes<br />how Ericsson ships products
            </h2>
            <div className="space-y-4 text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              <p>
                EDS accelerated development cycles across Ericsson's product portfolio by giving designers and developers a shared vocabulary. Instead of solving the same UX problems repeatedly across teams, solutions became reusable — freeing product teams to focus on their specific domain challenges rather than baseline UI patterns.
              </p>
              <p>
                The system's global reach — deployed across Africa, Asia, Australia, Europe, North America, and South America — meant that every component had to work across diverse display environments, from compact mobile screens to large-format network operation centre displays. Contributing to this system gave me a deep appreciation for the rigour required in designing for scale.
              </p>
            </div>
          </Reveal>

          {/* Design principles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PRINCIPLES.map((p, i) => (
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
        <div className="relative z-[10] border-t border-white/[0.06]">
          <a href="/case-drone-mobility.html"
            className="block px-8 sm:px-12 lg:px-20 py-20 group transition-colors duration-500 hover:bg-white/[0.02]">
            <div className="max-w-[900px] mx-auto flex items-center justify-between">
              <div>
                <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium block mb-3">Back to start</span>
                <span className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold tracking-[-0.02em] transition-colors duration-300"
                  style={{ color: 'rgba(232,228,222,0.6)' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(232,228,222,0.6)'}>
                  Ericsson Drone Mobility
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
