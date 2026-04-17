import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, Award, ExternalLink } from 'lucide-react';

const SILK = [0.7, 0.05, 0.13, 1];
const ACCENT = '#f97316';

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
  { id: 'overview',   label: 'Overview'        },
  { id: 'challenge',  label: 'The Challenge'   },
  { id: 'research',   label: 'Research'        },
  { id: 'approach',   label: 'Design Approach' },
  { id: 'decisions',  label: 'Key Decisions'   },
  { id: 'usecases',   label: 'Use Cases'       },
  { id: 'impact',     label: 'Impact'          },
];

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════════ */

export default function CaseDroneMobility() {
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

      {/* ── Right sidebar section nav ── */}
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
              <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium">01</span>
              <span className="w-8 h-px bg-white/15" />
              <span className="flex items-center gap-1.5 text-[11px] tracking-[0.15em] uppercase font-medium" style={{ color: ACCENT }}>
                <Award size={11} /> iF Design Award Winner · 2023
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="text-[clamp(2.8rem,7vw,6.5rem)] font-black tracking-[-0.03em] leading-[0.9] text-white mb-6">
              Ericsson<br />Drone Mobility
            </h1>
          </Reveal>

          <Reveal delay={0.14}>
            <p className="text-[clamp(1rem,1.6vw,1.15rem)] text-white/50 leading-[1.75] max-w-[560px] mb-10">
              Extending 5G connectivity to the skies. I led the UX design for Ericsson's drone mobility platform — enabling mission-critical aerial operations from ground level to over 3,000 metres. Recognised with the iF Design Award 2023.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="flex flex-wrap gap-2 mb-12">
              {['UX Design', 'User Research', 'Prototyping', 'Design Systems', '5G / NTN', 'iF Design Award'].map((tag) => (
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
                { label: 'Year', value: '2023' },
                { label: 'Award', value: 'iF Design 2023' },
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
              { value: '80%',  label: 'Reduction in handovers', sub: 'Via optimised path suggestions' },
              { value: '90km', label: 'Airborne coverage range', sub: 'Using broadcast towers'         },
              { value: '3km',  label: 'Maximum altitude',        sub: 'Low, mid & high altitude'       },
              { value: '2023', label: 'iF Design Award',         sub: 'Recognised in Berlin'           },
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

      {/* ── Product video + hero image ── */}
      <div className="px-8 sm:px-12 lg:px-20 py-16">
        <div className="max-w-[1100px] mx-auto space-y-6">
          <Reveal>
            <div className="w-full aspect-video rounded-2xl overflow-hidden border border-white/[0.07]">
              <iframe
                src="https://www.youtube.com/embed/RTI7Ksinkds?rel=0&modestbranding=1&color=white"
                title="Ericsson Drone Mobility"
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <p className="text-[11px] text-white/20 mt-3 tracking-wide">Ericsson Drone Mobility — product overview video</p>
          </Reveal>
          <Reveal>
            <div className="w-full rounded-2xl overflow-hidden border border-white/[0.07]">
              <img src="/drone-mobility/2.png" alt="Drone Mobility UI overview" className="w-full h-auto block" loading="lazy" />
            </div>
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
              A platform for mission-critical<br />aerial connectivity
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5">
              Ericsson Drone Mobility extends 4G, 5G, and future 6G networks beyond terrestrial limits to enable mission-critical aerial connectivity. As the lead UX designer, I followed a user-centric process to design the concept and product — from early research through to the final interface that operators and pilots interact with. The project won the prestigious iF Design Award in 2023.
            </p>
          </Reveal>
        </section>

        {/* 02 Challenge */}
        <section id="challenge">
          <Reveal>
            <SectionHead n="02" label="The Challenge" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              300% UAV growth with no<br />infrastructure to match it
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5">
              The drone industry is projected to see over 300% growth in UAV traffic in the coming decade. Existing airspace management systems were built for traditional aviation — they couldn't handle the density, diversity, and low-altitude complexity of drone operations. Operators needed a way to manage drone fleets with ultra-reliable, low-latency connections while ensuring safety in shared airspace.
            </p>
          </Reveal>
        </section>

        {/* 03 Research */}
        <section id="research">
          <Reveal>
            <SectionHead n="03" label="Research" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Five user groups, one<br />coherent insight
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              I conducted extensive user research with drone operators, telecom engineers, air traffic controllers, and emergency service teams. Through contextual interviews, field observations, and journey mapping, I identified critical pain points: fragmented monitoring interfaces, lack of real-time situational awareness, and no unified view across different altitude zones. These insights shaped every design decision.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Drone operators', desc: 'Needed real-time positioning and network quality data at a glance — not buried in system logs or engineering dashboards.' },
              { label: 'Air traffic controllers', desc: 'Lacked a unified view of drone flight paths alongside traditional aviation corridors, making shared airspace unsafe to manage.' },
              { label: 'Emergency services', desc: 'Required guaranteed priority routing and zero-latency handovers during critical missions where connection failures have life-or-death consequences.' },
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

        {/* 04 Design Approach */}
        <section id="approach">
          <Reveal>
            <SectionHead n="04" label="Design Approach" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Two altitude experiences,<br />one unified interface
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              The design centred on two distinct altitude experiences. For low altitude operations (0–300m), the interface manages spectrum congestion and enables beyond visual line of sight (BVLOS) operations. For mid altitude (300–3,000m), it handles rapid handoffs and signal management for high-speed platforms. A unified dashboard gives operators complete situational awareness while managing complexity through progressive disclosure.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Map-centric design', desc: 'Real-time drone positioning, network coverage overlays, and dynamic handover visualisation — all on a single operational map.' },
              { title: 'Corridor view', desc: 'Active flight paths shown with network quality indicators along the full route, not just at the drone\'s current position.' },
              { title: 'Progressive disclosure', desc: 'Overview at a glance; full detail on demand. Operators see what they need without being overwhelmed by system-level data.' },
              { title: 'Proactive alerting', desc: 'Color-coded coverage zones and automated warnings notify operators about potential handover issues before they cause failures.' },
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

        {/* 05 Key Decisions */}
        <section id="decisions">
          <Reveal>
            <SectionHead n="05" label="Key Decisions" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              The interface choices that<br />built operator confidence
            </h2>
            <p className="text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              The interface features a map-centric design with real-time drone positioning, network coverage overlays, and dynamic handover visualisation. Color-coded zones indicate coverage strength, and automated alerts warn operators about potential handover issues — reducing handover transitions by up to 80% through optimised path suggestions.
            </p>
          </Reveal>

          {/* Altitude zones visual */}
          <Reveal delay={0.1}>
            <div className="rounded-2xl p-8 border border-white/[0.07] overflow-hidden"
              style={{ background: `linear-gradient(135deg, ${ACCENT}06 0%, rgba(255,255,255,0.01) 100%)` }}>
              <span className="block text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-6">Altitude zone architecture</span>
              <div className="space-y-3">
                {[
                  { zone: 'High altitude', range: '3,000m+', desc: 'eVTOL, commercial aviation coordination', color: '#f97316' },
                  { zone: 'Mid altitude', range: '300–3,000m', desc: 'High-speed platforms, rapid network handoff management', color: '#fb923c' },
                  { zone: 'Low altitude', range: '0–300m', desc: 'Delivery drones, BVLOS operations, urban safety', color: '#fdba74' },
                ].map(({ zone, range, desc, color }) => (
                  <div key={zone} className="flex items-center gap-4 px-4 py-3 rounded-xl border border-white/[0.06] bg-white/[0.02]">
                    <div className="w-2 h-8 rounded-full shrink-0" style={{ background: color }} />
                    <div className="flex-1">
                      <div className="flex items-baseline gap-3 mb-0.5">
                        <span className="text-[13px] font-bold text-white/70">{zone}</span>
                        <span className="text-[11px] font-mono" style={{ color: `${color}cc` }}>{range}</span>
                      </div>
                      <p className="text-[11px] text-white/30">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* 06 Use Cases */}
        <section id="usecases">
          <Reveal>
            <SectionHead n="06" label="Use Cases" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Six operational domains<br />designed for
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Drone delivery & logistics', desc: 'Real-time fleet tracking with delivery status and automated network handover across urban corridors.' },
              { title: 'Emergency response', desc: 'Priority routing with guaranteed network slicing for air ambulance and first-responder drone operations.' },
              { title: 'Search & rescue', desc: 'Multi-drone coordination with live video feeds and real-time situational awareness across terrain.' },
              { title: 'Infrastructure inspection', desc: 'Automated flight path planning for solar farms, power lines, and remote industrial sites.' },
              { title: 'Urban safety', desc: 'Geofencing, restricted zone management, and real-time alerts for urban airspace operators and police.' },
              { title: 'Advanced Air Mobility', desc: 'Vertiport management and passenger eVTOL vehicle tracking for future urban air transport networks.' },
            ].map(({ title, desc }, i) => (
              <Reveal key={title} delay={i * 0.05}>
                <div className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02] h-full">
                  <div className="w-1.5 h-1.5 rounded-full mb-4" style={{ background: ACCENT }} />
                  <h3 className="text-[13px] font-bold text-white/70 mb-2">{title}</h3>
                  <p className="text-[12px] text-white/35 leading-[1.7]">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 07 Impact */}
        <section id="impact">
          <Reveal>
            <SectionHead n="07" label="Impact" />
            <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight text-white leading-[1.15] pb-0.5 mb-6">
              Nationwide 5G aerial coverage<br />and an iF Design Award
            </h2>
            <div className="space-y-4 text-[15px] text-white/55 leading-[1.85] pb-0.5 mb-10">
              <p>
                The project was deployed in partnership with Teracom in Sweden, achieving <strong className="text-white/75">nationwide 5G-ready aerial coverage</strong> using broadcast towers with 90km airborne range — making Sweden one of the first countries with a dedicated cellular network for drone operations at scale.
              </p>
              <p>
                The design was recognised with the <strong className="text-white/75">iF Design Award 2023</strong> in Berlin. The user-centric process — starting from real operator pain points and validating at every stage — was what made the interface trusted in safety-critical contexts.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { href: 'https://ifdesign.com/en/winner-ranking/project/ericsson-drone-mobility/564576', Icon: Award, title: 'iF Design Award', sub: 'ifdesign.com' },
              { href: 'https://www.ericsson.com/en/industries/digital-airspace', Icon: ExternalLink, title: 'Digital Airspace', sub: 'ericsson.com' },
              { href: 'https://youtu.be/RTI7Ksinkds', Icon: null, title: 'Product Video', sub: 'youtube.com' },
            ].map(({ href, Icon, title, sub }) => (
              <Reveal key={title} delay={0.06}>
                <a href={href} target="_blank" rel="noopener noreferrer"
                  className="group flex items-center gap-3 px-5 py-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300">
                  {Icon
                    ? <Icon size={16} className="text-white/30 group-hover:text-white/70 transition-colors shrink-0" />
                    : (
                      <svg className="w-4 h-4 text-white/30 group-hover:text-white/70 transition-colors shrink-0" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" />
                        <path d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#0a0a0a" />
                      </svg>
                    )
                  }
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

      </div>

      {/* ── Product screens ── */}
      <div className="px-8 sm:px-12 lg:px-20 pb-16">
        <div className="max-w-[1100px] mx-auto">
          <Reveal>
            <div className="flex items-center gap-3 mb-8">
              <span className="text-[10px] tracking-[0.25em] uppercase font-medium" style={{ color: ACCENT }}>The Product</span>
              <span className="flex-1 h-px bg-white/[0.07]" />
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="rounded-2xl overflow-hidden border border-white/[0.07]">
                <img src="/drone-mobility/1.png" alt="Operator using the Drone Mobility dashboard" className="w-full h-full object-cover block" loading="lazy" />
              </div>
              <div className="flex flex-col gap-4">
                <div className="rounded-xl overflow-hidden flex-1 border border-white/[0.07]">
                  <img src="/drone-mobility/3.png" alt="Drone controller in field" className="w-full h-full object-cover block" loading="lazy" />
                </div>
                <div className="rounded-xl overflow-hidden flex-1 border border-white/[0.07]">
                  <img src="/drone-mobility/5.png" alt="Analytics dashboard" className="w-full h-full object-cover block" loading="lazy" />
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="rounded-2xl overflow-hidden border border-white/[0.07] mb-4">
              <img src="/drone-mobility/4.png" alt="Controller UI screen designs" className="w-full h-auto block" loading="lazy" />
            </div>
          </Reveal>

          <Reveal>
            <div className="flex items-center justify-center py-8 rounded-2xl border border-white/[0.04] bg-white/[0.01]">
              <img src="/drone-mobility/6.svg" alt="Ericsson" className="h-7 opacity-25" loading="lazy" />
            </div>
          </Reveal>
        </div>
      </div>

      {/* ── Next Project ── */}
      <Reveal>
        <div className="border-t border-white/[0.06]">
          <a href="/case-recurring-business.html"
            className="block px-8 sm:px-12 lg:px-20 py-20 group hover:bg-white/[0.02] transition-colors duration-500">
            <div className="max-w-[900px] mx-auto flex items-center justify-between">
              <div>
                <span className="text-[11px] tracking-[0.2em] uppercase text-white/25 font-medium block mb-3">Next Project</span>
                <span className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold tracking-[-0.02em] text-white/60 group-hover:text-white transition-colors duration-300">
                  Ericsson Recurring Business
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
