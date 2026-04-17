import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, TrendingUp } from 'lucide-react';

const SILK = [0.7, 0.05, 0.13, 1];
const ACCENT = '#14b8a6';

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
  { id: 'overview',  label: 'Overview'       },
  { id: 'problem',   label: 'The Problem'    },
  { id: 'insight',   label: 'Design Insight' },
  { id: 'approach',  label: 'Approach'       },
  { id: 'features',  label: 'Key Features'   },
  { id: 'impact',    label: 'Impact'         },
];

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════════ */

export default function CaseRecurringBusiness() {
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
              <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium">02</span>
              <span className="w-8 h-px bg-white/15" />
              <span className="flex items-center gap-1.5 text-[11px] tracking-[0.15em] uppercase font-medium" style={{ color: ACCENT }}>
                <TrendingUp size={11} /> Balance Sheet Impact · 2021 — Present
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="text-[clamp(2.8rem,7vw,6.5rem)] font-black tracking-[-0.03em] leading-[0.9] text-white mb-6">
              Ericsson<br />Recurring<br />Business
            </h1>
          </Reveal>

          <Reveal delay={0.14}>
            <p className="text-[clamp(1rem,1.6vw,1.15rem)] text-white/50 leading-[1.75] max-w-[560px] mb-10">
              Automating Ericsson's subscription invoicing and PO renewal at scale. I designed the concept of a single toggle switch that automates the entire billing cycle — eliminating revenue leakage and manual handling across thousands of global contracts.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="flex flex-wrap gap-2 mb-12">
              {['Enterprise UX', 'SAP Integration', 'Dashboard Design', 'Automation', 'B2B', 'Revenue Operations'].map((tag) => (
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
                { label: 'Role', value: 'Lead UX Designer' },
                { label: 'Years', value: '2020 – 2023' },
                { label: 'Impact', value: 'Balance Sheet' },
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
          <div className="max-w-[900px] mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8">
            {[
              { value: '3 yrs',  label: 'Design & development', sub: '2020 – 2023'                  },
              { value: '2021',   label: 'Live on balance sheet', sub: 'Still active today'           },
              { value: '€0',     label: 'Revenue leakage target', sub: 'Zero missed invoices'        },
              { value: '100%',   label: 'PO renewal automation', sub: 'End-to-end automation'        },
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

      {/* ── North Star image ── */}
      <div className="px-8 sm:px-12 lg:px-20 py-16">
        <div className="max-w-[1100px] mx-auto">
          <Reveal>
            <div className="w-full rounded-2xl overflow-hidden border border-white/[0.07]">
              <img src="/recurring-business/north-star-option-a.jpg" alt="North Star — Recurring Business invoicing view" className="w-full h-auto block" loading="eager" />
            </div>
            <p className="text-[11px] text-white/20 mt-3 tracking-wide text-center">
              North Star design — PO details, invoice carousel, and document flow
            </p>
          </Reveal>
        </div>
      </div>

      {/* ── Content sections ── */}
      <div className="max-w-[900px] mx-auto px-8 sm:px-12 lg:px-20 py-8 space-y-28">

        {/* 01 Overview */}
        <section id="overview">
          <Reveal>
            <SectionHead n="01" label="Overview" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Automating Ericsson's global<br />subscription revenue
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5">
              Recurring Business is an enterprise platform designed to automate Ericsson's subscription invoicing and Purchase Order renewal flows. Over three years, I led the UX design from initial concept through to a live product that fundamentally changed how Ericsson manages its recurring revenue streams — eliminating manual handling and securing timely invoicing across thousands of contracts globally.
            </p>
          </Reveal>
        </section>

        {/* 02 The Problem */}
        <section id="problem">
          <Reveal>
            <SectionHead n="02" label="The Problem" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Manual processes hiding<br />in enterprise complexity
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              Managing subscriptions at Ericsson's scale meant navigating a maze of contracts, customer POs, and billing cycles — all handled manually. The existing SAP system had the data but no clear visibility or automation layer on top of it.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Revenue leakage', desc: 'Missed invoices caused by manual processes and expired POs were silently eroding revenue across thousands of contracts.' },
              { label: 'Service interruptions', desc: 'Expired POs could trigger service cuts before renewals were processed — damaging customer relationships and SLAs.' },
              { label: 'Administrative overload', desc: 'Account teams spent hours on billing reconciliation — time that should have been spent on customer relationships.' },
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

        {/* 03 Design Insight */}
        <section id="insight">
          <Reveal>
            <SectionHead n="03" label="Design Insight" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              One toggle to automate<br />the entire billing cycle
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              My central concept was deceptively simple: a single toggle switch — "Automatic Invoicing: Off / On" — that could automate the entire billing cycle for a subscription. This became the north star of the product. If operators could flip one switch per contract and trust the system to handle invoicing, renewals, and notifications, it would eliminate an enormous amount of manual overhead.
            </p>
          </Reveal>

          {/* Core concept visual */}
          <Reveal delay={0.1}>
            <div className="rounded-2xl overflow-hidden border border-white/[0.07]">
              <img src="/recurring-business/detail-invoicing.jpg" alt="Automatic Invoices — the core toggle concept" className="w-full h-auto block" loading="lazy" />
            </div>
            <p className="text-[11px] text-white/20 mt-3 tracking-wide">
              The core concept — a single "Automatic Invoices" toggle that drives the entire automation flow
            </p>
          </Reveal>
        </section>

        {/* 04 Design Approach */}
        <section id="approach">
          <Reveal>
            <SectionHead n="04" label="Approach" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              SAP data made readable,<br />then actionable
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              I worked closely with SAP engineers and business stakeholders to understand the underlying data model, then designed a visualisation layer that made complex contract relationships immediately readable. The dashboard surfaces two primary views — Invoicing and Renewal — each tailored to the specific workflow of the user. A breadcrumb-driven navigation allows operators to drill from overview to individual contract level without losing context.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Invoicing view', desc: 'Operators see all active contracts, their automation status, and upcoming billing events — with one-click access to invoice details.' },
              { title: 'Renewal view', desc: 'Contract summary with old orders, current order, and actions required — designed to prevent PO expiry surprises.' },
              { title: 'Breadcrumb navigation', desc: 'Recurring Business → Details → Customer PO — allows operators to drill into contract hierarchies without losing orientation.' },
              { title: 'Document flow visualisation', desc: 'Value Contracts through CPO chains made visually traceable — eliminating the need for manual document cross-referencing.' },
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

        {/* 05 Key Features */}
        <section id="features">
          <Reveal>
            <SectionHead n="05" label="Key Features" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Seven features that eliminated<br />manual handling
            </h2>
          </Reveal>

          <div className="space-y-3 mb-12">
            {[
              { title: 'Automatic invoicing toggle', desc: 'One switch to activate fully automated billing per contract — the core interaction that drives the entire platform.' },
              { title: 'Invoice details carousel', desc: 'Slide between processed, paid, upcoming and billing-due states — giving operators a timeline view of each contract\'s billing history.' },
              { title: 'Document flow visualisation', desc: 'Mapping Value Contracts through CPO chains to ensure complete traceability of the billing document hierarchy.' },
              { title: 'PO renewal dashboard', desc: 'Contract summary with old orders, current order, and actions required panels — preventing expiry surprises.' },
              { title: 'Contract trend analytics', desc: 'Bar charts, distribution pie charts, and revenue increase tracking (bSek) for portfolio-level visibility.' },
              { title: 'External customer renewal notifications', desc: 'Proactive alerts to Sales teams before PO expiry — giving clients lead time to act.' },
              { title: 'Dashboard performance enhancements', desc: 'Driven by continuous end-user feedback loops across the 2021–2023 period.' },
            ].map(({ title, desc }, i) => (
              <Reveal key={title} delay={i * 0.04}>
                <div className="flex items-start gap-4 rounded-2xl px-5 py-4 border border-white/[0.07] bg-white/[0.02]">
                  <div className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5" style={{ background: ACCENT }} />
                  <div>
                    <span className="text-[13px] font-bold text-white/65">{title}</span>
                    <span className="text-[12px] text-white/35 ml-2">— {desc}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Wireframe screens */}
          <div className="space-y-4">
            <Reveal>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden border border-white/[0.07]">
                  <img src="/recurring-business/detailed-with-values.jpg" alt="CS Contract details with real values" className="w-full h-auto block" loading="lazy" />
                </div>
                <div className="rounded-2xl overflow-hidden border border-white/[0.07]">
                  <img src="/recurring-business/invoicing-option-b.jpg" alt="Invoicing view Option B" className="w-full h-auto block" loading="lazy" />
                </div>
              </div>
              <p className="text-[11px] text-white/20 mt-3 tracking-wide">
                Left: CS Contract details with PO values and document flow &nbsp;·&nbsp; Right: Invoicing view Option B
              </p>
            </Reveal>
            <Reveal>
              <div className="rounded-2xl overflow-hidden border border-white/[0.07]">
                <img src="/recurring-business/detail-renewal.jpg" alt="Renewal view" className="w-full h-auto block" loading="lazy" />
              </div>
              <p className="text-[11px] text-white/20 mt-3 tracking-wide">
                Renewal view — contract summary, value contract details, and three-panel PO status
              </p>
            </Reveal>
          </div>
        </section>

        {/* 06 Impact */}
        <section id="impact">
          <Reveal>
            <SectionHead n="06" label="Impact" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              A platform that changed<br />how Ericsson invoices at scale
            </h2>
            <div className="space-y-4 text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              <p>
                Since launch in 2021, the Recurring Business platform has become a significant contributor to Ericsson's working capital improvement. <strong className="text-white/75">Automated operations eliminated manual handling errors</strong>, secured timely invoicing, and reduced the administrative cost burden on account teams globally.
              </p>
              <p>
                Customer satisfaction improved as invoices consistently matched POs and renewal notifications gave clients lead time. The platform continues to be iterated on, with ongoing feedback from stakeholders driving improvements in automation and dashboard usability.
              </p>
            </div>
          </Reveal>

          {/* Contract trends */}
          <Reveal delay={0.06}>
            <div className="rounded-2xl overflow-hidden border border-white/[0.07] mb-8">
              <img src="/recurring-business/contract-trends.jpg" alt="Contract trends analytics" className="w-full h-auto block" loading="lazy" />
            </div>
            <p className="text-[11px] text-white/20 mb-10 tracking-wide">
              Analytics — contract trends, distribution (53.2% new / 34% potential / 12.8% old), revenue increase in bSek (2016–2020)
            </p>
          </Reveal>

          {/* Design principles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Automate first', desc: 'Every manual step was a potential failure point. Design decisions always favoured automation over human intervention.' },
              { title: 'Visualise complexity', desc: 'SAP data is inherently dense. The design transforms raw contract data into scannable, actionable dashboards.' },
              { title: 'Proactive over reactive', desc: 'Renewal notifications and upcoming billing alerts keep stakeholders ahead of deadlines — not chasing them.' },
              { title: 'Stakeholder-driven iteration', desc: 'Continuous feedback loops from end users shaped every major feature — performance, automation, and usability improvements.' },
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
          <a href="/case-my-commute.html"
            className="block px-8 sm:px-12 lg:px-20 py-20 group hover:bg-white/[0.02] transition-colors duration-500">
            <div className="max-w-[900px] mx-auto flex items-center justify-between">
              <div>
                <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium block mb-3">Next Project</span>
                <span className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold tracking-[-0.02em] text-white/60 group-hover:text-white transition-colors duration-300">
                  My Commute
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
