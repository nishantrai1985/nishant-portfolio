import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, Database } from 'lucide-react';

const SILK = [0.7, 0.05, 0.13, 1];
const ACCENT = '#0ea5e9';

/* ══════════════════════════════════════════════════════════════════════════════
   SHARED OVERLAYS
   ══════════════════════════════════════════════════════════════════════════════ */

function Cursor() {
  const x = useMotionValue(-200); const y = useMotionValue(-200);
  const [over, setOver] = useState(false);
  const rx = useSpring(x, { damping: 22, stiffness: 180, mass: 0.4 });
  const ry = useSpring(y, { damping: 22, stiffness: 180, mass: 0.4 });
  useEffect(() => {
    const onMove = e => { x.set(e.clientX); y.set(e.clientY); };
    const onOver = e => setOver(!!e.target.closest('a,button,[data-hover]'));
    window.addEventListener('mousemove', onMove); window.addEventListener('mouseover', onOver);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseover', onOver); };
  }, []);
  return (<>
    <motion.div style={{ x, y, translateX: '-50%', translateY: '-50%' }} className="fixed top-0 left-0 z-[9999] pointer-events-none w-1.5 h-1.5 rounded-full bg-white" />
    <motion.div style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }} animate={{ width: over ? 46 : 30, height: over ? 46 : 30, opacity: over ? 0.75 : 0.4 }} transition={{ duration: 0.18, ease: 'easeOut' }} className="fixed top-0 left-0 z-[9998] pointer-events-none rounded-full border border-white" />
  </>);
}

function Grain() {
  return <div aria-hidden className="fixed inset-0 z-[501] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '256px 256px', opacity: 0.06, mixBlendMode: 'screen' }} />;
}

function ParticleField() {
  const canvasRef = useRef(null); const mouse = useRef({ x: -9999, y: -9999 });
  useEffect(() => {
    const canvas = canvasRef.current; const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth; let h = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 300 }, () => ({ x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-.5)*.18, vy: (Math.random()-.5)*.18, r: Math.random()*1.1+.3, alpha: Math.random()*.22+.05 }));
    let raf;
    function draw() {
      ctx.clearRect(0,0,w,h);
      for (const p of particles) {
        const dx=p.x-mouse.current.x, dy=p.y-mouse.current.y, dist=Math.sqrt(dx*dx+dy*dy);
        if(dist<85&&dist>0){const f=((85-dist)/85)*.24;p.vx+=(dx/dist)*f;p.vy+=(dy/dist)*f;}
        p.vx*=.965;p.vy*=.965;const sp=Math.sqrt(p.vx*p.vx+p.vy*p.vy);if(sp>1){p.vx/=sp;p.vy/=sp;}
        p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=w;if(p.x>w)p.x=0;if(p.y<0)p.y=h;if(p.y>h)p.y=0;
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(255,255,255,${p.alpha})`;ctx.fill();
      }
      raf=requestAnimationFrame(draw);
    }
    const onR=()=>{w=canvas.width=window.innerWidth;h=canvas.height=window.innerHeight;};
    const onM=e=>{mouse.current.x=e.clientX;mouse.current.y=e.clientY;};
    window.addEventListener('resize',onR);window.addEventListener('mousemove',onM,{passive:true});
    draw();
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',onR);window.removeEventListener('mousemove',onM);};
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
}

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null); const [vis, setVis] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current); return () => obs.disconnect();
  }, []);
  return <motion.div ref={ref} initial={{ opacity: 0, y: 28 }} animate={vis ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease: SILK, delay }}>{children}</motion.div>;
}

/* ══════════════════════════════════════════════════════════════════════════════
   CONTENT DATA
   ══════════════════════════════════════════════════════════════════════════════ */

const SECTIONS = [
  { id: 'overview',   label: 'Overview'          },
  { id: 'challenge',  label: 'The Challenge'      },
  { id: 'approach',   label: 'UX Approach'        },
  { id: 'modules',    label: 'Modules'            },
  { id: 'decisions',  label: 'Design Decisions'   },
  { id: 'impact',     label: 'Impact'             },
];

const MODULES = [
  {
    number: '01',
    name: 'Software Planning Tool',
    ux: 'Making invisible risk visible',
    desc: 'Field teams had no way to see a customer\'s full software lifecycle at a glance. End of Support (EoS) and End of Maintenance (EoM) dates were buried in spreadsheets. The UX challenge: surface these risks proactively, before they become expensive surprises.',
    decisions: ['Lifecycle timeline over static tables', 'Color-coded urgency tiers for EoS/EoM', 'Status not available in any other source system — designed as the single digital record'],
  },
  {
    number: '02',
    name: 'Software Assets',
    ux: 'One view to reconcile three systems',
    desc: 'Data lived across CSDP (deployment), ELIS (entitlements), and ADC (automated collection). Users were toggling between three tools and reconciling manually. SAM\'s UX unified these into a single workspace with explicit data provenance so users always knew where information came from and how fresh it was.',
    decisions: ['Data source badges on every table row', 'Mismatch highlighting to surface gaps at a glance', 'License Cleanup guideline integrated as contextual action, not a separate tool'],
  },
  {
    number: '03',
    name: 'Installed Base View',
    ux: 'Data freshness as a first-class UX concern',
    desc: 'Raw data is only useful if users trust it. An installed base table with stale data is worse than no data — it causes wrong decisions. The design made data freshness a visible, prominent attribute rather than a footnote, reducing misplaced confidence in outdated records.',
    decisions: ['Inline freshness indicators (Now / In 3 months / In 6 months / Extended support)', 'Banner alerts for data update schedules', 'EoS/EoM legend persistently visible in table header'],
  },
  {
    number: '04',
    name: 'Entitlement View',
    ux: 'Capacity at a glance, not in a spreadsheet',
    desc: 'License entitlement data from ELIS was complex: active/inactive status, hardware-specific installation counts, remaining capacity, and expiry dates — all tangled. The UX distilled this into a scannable format where account managers could understand their customer\'s position in seconds.',
    decisions: ['Tab architecture: Assets / Consumption / Subscription maintenance', 'Available capacity as a percentage column — the one number users actually need', 'Product filter pills for large customer portfolios'],
  },
  {
    number: '05',
    name: 'Deployment View',
    ux: 'From 72,989 nodes to instant context',
    desc: 'Deployment data meant navigating tens of thousands of network nodes. The challenge was giving users a way to move from fleet-level overview to node-level detail without losing orientation. The multi-tab architecture (Nodes, HWR, Data centres, Reconciled view) gave different roles their own entry point.',
    decisions: ['Role-based tab entry points — not one view for all', 'Reconciled view as a dedicated conflict-resolution surface', 'ADC integration surfaced inline — not a separate tool to launch'],
  },
  {
    number: '06',
    name: 'License Consumption & Advanced Ops',
    ux: 'Designing for future decisions, not past records',
    desc: 'Consumption data historically answered "what have we used?" The UX reframed it around "when should we order next?" — shifting the mental model from auditing to planning. Advanced License Operations and IL Manager handled complex key lifecycle tasks that previously required specialist intervention.',
    decisions: ['Consumption trend chart over time as primary view', 'Predictive ordering prompt based on utilisation trajectory', 'IL Manager and License Key Management simplified for non-specialist KAMs'],
  },
];

const UX_PRINCIPLES = [
  {
    icon: '◎',
    title: 'Progressive disclosure',
    desc: 'SAM surfaces enterprise complexity through layers — overview first, detail on demand. No user should feel overwhelmed on arrival.',
  },
  {
    icon: '◈',
    title: 'Data provenance as trust',
    desc: 'Every data point shows where it came from. When users know the source, they make better decisions — and stop second-guessing the tool.',
  },
  {
    icon: '✦',
    title: 'From reactive to proactive',
    desc: 'Every module was designed to push users toward action before a problem occurs — EoS alerts, consumption forecasts, reconciliation prompts.',
  },
  {
    icon: '◻',
    title: 'One workflow, not six tools',
    desc: 'SAM replaced a patchwork of CSDP, ELIS, spreadsheets, and email chains. UX held the thread across all modules to feel like one coherent product.',
  },
];

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN
   ══════════════════════════════════════════════════════════════════════════════ */

export default function CaseSAM() {
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); }),
      { threshold: 0.25 }
    );
    SECTIONS.forEach(({ id }) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="bg-[#0a0a0a] text-[#f0ede8] antialiased min-h-screen">
      <Cursor /><Grain /><ParticleField />

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-[500] flex items-center px-6 sm:px-10 h-16">
        <a href="/" className="flex items-center gap-2 text-white/40 hover:text-white/80 transition-colors duration-200 text-[13px] tracking-[0.05em]">
          <ArrowUpLeft size={15} /> Portfolio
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

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col justify-end px-8 sm:px-12 lg:px-20 pb-20 pt-32">
        <div className="absolute inset-0 z-[1] pointer-events-none"
          style={{ background: `radial-gradient(ellipse 60% 50% at 50% 0%, ${ACCENT}15 0%, transparent 70%)` }} />

        <div className="relative z-[2] max-w-[900px]">
          <Reveal>
            <div className="flex items-center gap-3 mb-5">
              <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium">05</span>
              <span className="w-8 h-px bg-white/15" />
              <span className="flex items-center gap-1.5 text-[11px] tracking-[0.15em] uppercase font-medium" style={{ color: ACCENT }}>
                <Database size={11} /> Enterprise B2B · Internal Platform
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.07}>
            <h1 className="text-[clamp(2.6rem,7vw,6.5rem)] font-black tracking-[-0.03em] leading-[0.88] text-white mb-6">
              Software<br />Asset<br />Management
            </h1>
          </Reveal>

          <Reveal delay={0.13}>
            <p className="text-[clamp(1rem,1.6vw,1.15rem)] text-white/50 leading-[1.75] max-w-[560px] mb-10">
              SAM is Ericsson's internal platform for managing software assets across thousands of global customer networks — unifying data from three backend systems into a single, actionable workspace for Key Account Managers and Support Engineers.
            </p>
          </Reveal>

          <Reveal delay={0.19}>
            <div className="flex flex-wrap gap-2 mb-12">
              {['Lead UX Designer', 'Enterprise B2B', 'Data-Dense UI', 'Multi-Module Platform', 'EDS Design System', 'User Research'].map(tag => (
                <span key={tag} className="px-3 py-2 rounded-full text-[11px] tracking-[0.04em] border"
                  style={{ borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(240,237,232,0.45)', background: 'rgba(255,255,255,0.03)' }}>{tag}</span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="grid grid-cols-3 gap-6 max-w-[480px]">
              {[
                { label: 'Role', value: 'Lead UX Designer' },
                { label: 'Modules', value: '6 end-to-end' },
                { label: 'Platform', value: 'Internal · Global' },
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

      {/* ── STATS ── */}
      <Reveal>
        <div className="border-y border-white/[0.06] px-8 sm:px-12 lg:px-20 py-12">
          <div className="max-w-[900px] mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8">
            {[
              { value: '6',       label: 'Modules designed',      sub: 'End-to-end ownership'       },
              { value: '72K+',    label: 'Network nodes tracked',  sub: 'Across global deployments'  },
              { value: '3',       label: 'Systems unified',        sub: 'CSDP · ELIS · ADC'          },
              { value: '2,400+',  label: 'Active users',           sub: 'KAMs & Support Engineers'   },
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

      <div className="max-w-[900px] mx-auto px-8 sm:px-12 lg:px-20 py-24 space-y-28">

        {/* ── OVERVIEW ── */}
        <section id="overview">
          <Reveal>
            <SectionHead n="01" label="Overview" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
              Turning data chaos into<br />a coherent operational tool
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5">
              Ericsson manages software assets for hundreds of telecom customers globally. Before SAM, this meant navigating three disconnected systems — the Customer Support Delivery Platform (CSDP) for deployment data, the Electronic License Information System (ELIS) for entitlements, and Automated Data Collection (ADC) for network node data — alongside spreadsheets and email chains. Key Account Managers were spending hours reconciling information that should have taken minutes. My role as Lead UX Designer was to design a unified platform that didn't just surface this data, but made it <strong className="text-white/80">actionable for non-technical users under time pressure</strong>.
            </p>
          </Reveal>
        </section>

        {/* ── CHALLENGE ── */}
        <section id="challenge">
          <Reveal>
            <SectionHead n="02" label="The Challenge" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
              Three systems, no single truth,<br />and users who can't afford mistakes
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {[
              { label: 'The data problem', desc: 'Installed base, entitlements, and deployment data lived in separate systems with no reconciliation layer. Users had to cross-reference manually and often found contradictions.' },
              { label: 'The user problem', desc: 'Key Account Managers are not data analysts. They needed answers fast — "Is this customer\'s license expiring?" — not raw exports from three platforms.' },
              { label: 'The trust problem', desc: 'Stale or incomplete data led to wrong decisions. Users had stopped trusting the systems and defaulted to email confirmations, adding days to every workflow.' },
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

          {/* Data flow diagram */}
          <Reveal delay={0.1}>
            <div className="rounded-2xl p-6 border border-white/[0.07] overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${ACCENT}06 0%, rgba(255,255,255,0.01) 100%)` }}>
              <p className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-6">Before SAM — the fragmented landscape</p>
              <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
                {['CSDP\nDeployment', 'ELIS\nEntitlements', 'ADC\nNetwork nodes', 'Spreadsheets', 'Email chains'].map((src, i) => (
                  <React.Fragment key={src}>
                    <div className="text-center px-4 py-3 rounded-xl border border-white/[0.1] bg-white/[0.03] min-w-[90px]">
                      <p className="text-[11px] font-semibold text-white/50 leading-tight whitespace-pre-line">{src}</p>
                    </div>
                    {i < 4 && <span className="text-white/15 text-[18px]">+</span>}
                  </React.Fragment>
                ))}
              </div>
              <div className="flex items-center justify-center gap-3 mt-4">
                <div className="h-px flex-1 bg-white/[0.06]" />
                <span className="text-[11px] text-white/20 tracking-wide">manually reconciled by the user</span>
                <div className="h-px flex-1 bg-white/[0.06]" />
              </div>
              <div className="flex items-center justify-center mt-4">
                <div className="px-6 py-3 rounded-xl border font-semibold text-[13px]"
                  style={{ borderColor: `${ACCENT}40`, color: ACCENT, background: `${ACCENT}10` }}>
                  SAM — one unified workspace
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ── UX APPROACH ── */}
        <section id="approach">
          <Reveal>
            <SectionHead n="03" label="UX Approach" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
              Four principles that shaped<br />every design decision
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              SAM was a complex, data-dense enterprise platform serving multiple roles — KAMs, Support Engineers, and external customer users. Rather than designing module by module in isolation, I established a set of UX principles that created coherence across the entire product.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {UX_PRINCIPLES.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.07}>
                <div className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02] h-full">
                  <span className="text-[20px] mb-4 block" style={{ color: ACCENT }}>{p.icon}</span>
                  <h3 className="text-[14px] font-bold text-white/70 mb-2">{p.title}</h3>
                  <p className="text-[12px] text-white/38 leading-[1.7]">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── MODULES ── */}
        <section id="modules">
          <Reveal>
            <SectionHead n="04" label="Modules" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
              Six modules. One design language.
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              Each module solved a distinct job-to-be-done. The UX challenge was designing them as self-contained but coherent — so a user moving between Software Assets and the Deployment View never had to relearn the interface.
            </p>
          </Reveal>

          <div className="space-y-4">
            {MODULES.map((m, i) => (
              <Reveal key={m.number} delay={i * 0.05}>
                <div className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02]">
                  <div className="flex items-start gap-5">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${ACCENT}12`, border: `1px solid ${ACCENT}25` }}>
                      <span className="text-[10px] font-black tracking-wider" style={{ color: ACCENT }}>{m.number}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-baseline gap-3 mb-2">
                        <h3 className="text-[14px] font-bold text-white/75">{m.name}</h3>
                        <span className="text-[11px] italic" style={{ color: `${ACCENT}aa` }}>"{m.ux}"</span>
                      </div>
                      <p className="text-[12px] text-white/40 leading-[1.75] mb-4">{m.desc}</p>
                      <div className="flex flex-wrap gap-2">
                        {m.decisions.map(d => (
                          <span key={d} className="flex items-center gap-1.5 text-[11px] text-white/30 leading-snug">
                            <span className="w-1 h-1 rounded-full shrink-0" style={{ background: ACCENT }} />
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── KEY DESIGN DECISIONS ── */}
        <section id="decisions">
          <Reveal>
            <SectionHead n="05" label="Design Decisions" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
              The three decisions that<br />defined the product
            </h2>
          </Reveal>

          <div className="space-y-6">
            {[
              {
                n: '01',
                title: 'Showing data age, not just data',
                problem: 'Users were making decisions on deployment data without knowing if it was hours or months old. Wrong decisions were costing time and customer trust.',
                decision: 'Data freshness indicators — "Now", "In 3 months", "In 6 months", "Extended support" — were elevated to a persistent table legend and inline row attribute, not a tooltip or footnote. If the data was stale, it looked stale.',
                outcome: 'Users reported significantly higher confidence in the installed base view and reduced the habit of sending "can you confirm this?" emails to support teams.',
              },
              {
                n: '02',
                title: 'Designing for the KAM, not the data model',
                problem: 'Early prototypes mirrored the backend data structure — which made sense to engineers but was unusable for the KAMs who needed to answer customer questions in real time.',
                decision: 'Reframed every module around user questions, not data entities. "What does this customer have?" not "Show the installed base table." "When should I order?" not "Show the consumption log." This restructured navigation, tab labels, and primary actions throughout the platform.',
                outcome: 'Onboarding time for new users dropped substantially. The platform could be used confidently without specialist training.',
              },
              {
                n: '03',
                title: 'Making reconciliation a first-class feature',
                problem: 'Data mismatches between CSDP and ELIS were inevitable. The original design treated reconciliation as an edge case — buried in settings. But users hit discrepancies constantly.',
                decision: 'The Reconciled View in the Deployment module was promoted to a top-level tab alongside Nodes, HWR, and Data Centres. Mismatches were surfaced inline with visual differentiation, not only in a separate reconciliation report.',
                outcome: 'Reduced time spent on data discrepancy resolution. Users could identify and flag mismatches without leaving their current workflow.',
              },
            ].map(({ n, title, problem, decision, outcome }) => (
              <Reveal key={n} delay={0.05}>
                <div className="rounded-2xl overflow-hidden border border-white/[0.07]">
                  <div className="px-6 py-5 border-b border-white/[0.06]" style={{ background: `${ACCENT}07` }}>
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-bold tabular-nums" style={{ color: ACCENT }}>{n}</span>
                      <h3 className="text-[14px] font-bold text-white/75">{title}</h3>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06]">
                    {[
                      { label: 'Problem', text: problem },
                      { label: 'Decision', text: decision },
                      { label: 'Outcome', text: outcome },
                    ].map(({ label, text }) => (
                      <div key={label} className="px-5 py-4 bg-white/[0.015]">
                        <p className="text-[9px] tracking-[0.2em] uppercase font-semibold mb-2" style={{ color: `${ACCENT}80` }}>{label}</p>
                        <p className="text-[12px] text-white/38 leading-[1.7]">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── IMPACT ── */}
        <section id="impact">
          <Reveal>
            <SectionHead n="06" label="Impact" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
              A platform that changed<br />how Ericsson manages software
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              SAM replaced the patchwork of CSDP exports, ELIS queries, and spreadsheet reconciliation that KAMs had relied on for years. It became the single source of truth for software asset management across Ericsson's global customer base — and the UX decisions that shaped it were what made that adoption happen.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {[
              { icon: '◎', label: 'Single source of truth', desc: 'Three systems unified into one workspace. The question "which system is correct?" effectively disappeared from team workflows.' },
              { icon: '◈', label: 'Proactive over reactive', desc: 'EoS/EoM alerts and consumption forecasting moved teams from firefighting to planning. Risk visibility shifted from quarterly reviews to daily dashboards.' },
              { icon: '✦', label: 'Designed for scale', desc: '72,000+ nodes, multiple customer accounts, multiple roles — all handled within a consistent design system (EDS) that meant new modules felt immediately familiar.' },
              { icon: '◻', label: 'Trusted by 2,400+ users', desc: 'Adoption across KAMs and Support Engineers globally — with a Help Centre, Community, and Roadmap built to sustain a product, not just ship a feature.' },
            ].map((p, i) => (
              <Reveal key={p.label} delay={i * 0.06}>
                <div className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02] h-full">
                  <span className="text-[20px] mb-4 block" style={{ color: ACCENT }}>{p.icon}</span>
                  <h3 className="text-[13px] font-bold text-white/65 mb-2">{p.label}</h3>
                  <p className="text-[12px] text-white/35 leading-[1.7]">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Reflection */}
          <Reveal delay={0.1}>
            <div className="rounded-2xl p-6 border pl-8" style={{ borderColor: `${ACCENT}30`, background: `${ACCENT}07`, borderLeftWidth: '3px', borderLeftColor: ACCENT }}>
              <p className="text-[13px] text-white/50 leading-[1.85]">
                <strong className="text-white/75">What this project taught me:</strong> In data-dense enterprise UX, the biggest design decision is often what <em>not</em> to show. Every column added to a table, every tab added to navigation, is a cognitive cost paid by the user. SAM's most important UX work happened in the editing — removing options, collapsing views, and choosing which number was the one that actually mattered.
              </p>
            </div>
          </Reveal>
        </section>

      </div>

      {/* ── NEXT PROJECT ── */}
      <Reveal>
        <div className="relative z-[10] border-t border-white/[0.06]">
          <a href="/case-drone-mobility.html"
            className="block px-8 sm:px-12 lg:px-20 py-20 group transition-colors duration-500 hover:bg-white/[0.02]">
            <div className="max-w-[900px] mx-auto flex items-center justify-between">
              <div>
                <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium block mb-3">Next Project</span>
                <span className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold tracking-[-0.02em] transition-colors duration-300 text-white/60 group-hover:text-white">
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

function SectionHead({ n, label }) {
  return (
    <div className="flex items-center gap-3 mb-8">
      <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>{n}</span>
      <span className="flex-1 h-px bg-white/[0.07]" />
      <span className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium">{label}</span>
    </div>
  );
}
