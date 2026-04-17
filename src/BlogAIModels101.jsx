import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useScroll, useTransform } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, ExternalLink } from 'lucide-react';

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

/* ══════════════════════════════════════════════════════════════════════════════
   CONTENT
   ══════════════════════════════════════════════════════════════════════════════ */

const SECTIONS = [
  { id: 'intro',       label: 'Introduction'             },
  { id: 'what',        label: 'What is an AI model'      },
  { id: 'which',       label: 'Which LLM to pick'        },
  { id: 'context',     label: 'Context window'           },
  { id: 'cutoff',      label: 'Cut-off knowledge'        },
  { id: 'match',       label: 'Match AI to the task'     },
  { id: 'conclusion',  label: 'Conclusion'               },
];

const LLM_PARAMS = [
  {
    label: 'Quality',
    icon: '◈',
    desc: 'How good the output is for a given task. The same prompt run through different models produces noticeably different results — in accuracy, tone, and relevance.',
  },
  {
    label: 'Speed',
    icon: '⚡',
    desc: 'How fast the model responds. Measured in TTFT (Time To First Token), TPS (Tokens Per Second), and TPOT (Time Per Output Token).',
  },
  {
    label: 'Cost',
    icon: '◎',
    desc: 'Pricing per token varies hugely across models. A useful lens is the P:V ratio — Price to Value — to evaluate whether a costly model is justified for a task.',
  },
  {
    label: 'Context Window',
    icon: '◻',
    desc: 'How much information the model can hold in memory during a conversation. Critical for complex, multi-step tasks. Exceeding ~80% causes the model to forget earlier context.',
  },
  {
    label: 'Features',
    icon: '✦',
    desc: 'Every model has a speciality — coding, image generation, video synthesis, translation, long-form text. Pick the model built for your task.',
  },
  {
    label: 'Cut-off Knowledge',
    icon: '◷',
    desc: 'The date the model\'s training data ends. For real-time or recent information, the model will rely on external retrieval rather than internal knowledge.',
  },
];

const TASK_TIERS = [
  { tier: 'Very simple',    desc: 'Quick rewrites, short summaries, basic Q&A',         example: 'e.g. Haiku, GPT-4o mini',  color: '#22c55e' },
  { tier: 'General',        desc: 'Research, drafting, image generation, brainstorm',   example: 'e.g. Sonnet, GPT-4o',      color: '#3b82f6' },
  { tier: 'Problem solving',desc: 'Complex analysis, design critique, code review',     example: 'e.g. Opus, o1',            color: ACCENT },
  { tier: 'Planning',       desc: 'Deep reasoning, long-form strategy, vibe coding',    example: 'e.g. Opus, o3, Gemini Ultra', color: '#f97316' },
];

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════════ */

export default function BlogAIModels101() {
  const [activeSection, setActiveSection] = useState('intro');
  const [readProgress, setReadProgress] = useState(0);
  const contentRef = useRef(null);

  // Reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const el = contentRef.current;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -top / (height - window.innerHeight)));
      setReadProgress(progress * 100);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active section tracker
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); }),
      { rootMargin: '-30% 0px -60% 0px' }
    );
    SECTIONS.forEach(({ id }) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="bg-[#0a0a0a] text-[#f0ede8] antialiased min-h-screen">
      <Cursor />
      <Grain />

      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 z-[600] h-px bg-white/[0.04]">
        <motion.div className="h-full" style={{ width: `${readProgress}%`, background: ACCENT, transition: 'width 0.1s linear' }} />
      </div>

      {/* ── Top nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-[500] flex items-center justify-between px-6 sm:px-10 h-14">
        <a href="/#blog" className="flex items-center gap-2 text-white/35 hover:text-white/80 transition-colors duration-200 text-[13px] tracking-[0.05em]">
          <ArrowUpLeft size={15} />
          All posts
        </a>
        <span className="text-[11px] tracking-[0.2em] uppercase text-white/20 font-medium">UX & AI · 2026</span>
      </nav>

      {/* ══════════════════════════════════════════════════════
          MAIN TWO-COLUMN LAYOUT
          ══════════════════════════════════════════════════════ */}
      <div ref={contentRef} className="max-w-[1200px] mx-auto px-6 sm:px-10 lg:px-16 pt-24 pb-40">
        <div className="flex gap-16 lg:gap-24 items-start">

          {/* ── LEFT COLUMN — sticky sidebar ── */}
          <aside className="hidden lg:flex flex-col w-[260px] shrink-0 sticky top-24 self-start">

            {/* Post meta */}
            <div className="mb-10">
              <p className="text-[10px] tracking-[0.25em] uppercase text-white/20 font-medium mb-2">Apr 07, 2026</p>
              <p className="text-[10px] tracking-[0.2em] uppercase font-medium mb-6" style={{ color: ACCENT }}>UX & AI</p>
              <h1 className="text-[1.5rem] font-black tracking-tight leading-[1.1] text-white mb-6">
                AI Models 101
              </h1>
              <div className="flex flex-wrap gap-1.5 mb-6">
                {['#AIModels', '#LLM', '#AIFeatures'].map(tag => (
                  <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full border border-white/[0.1] text-white/30 tracking-wide">{tag}</span>
                ))}
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-[10px]">N</div>
                <div>
                  <p className="text-[11px] font-semibold text-white/60">Nishant Rai</p>
                  <p className="text-[10px] text-white/25">8 min read</p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-white/[0.06] mb-8" />

            {/* Table of contents */}
            <div>
              <p className="text-[9px] tracking-[0.25em] uppercase text-white/20 font-medium mb-4">Contents</p>
              <nav className="flex flex-col gap-1">
                {SECTIONS.map(({ id, label }) => (
                  <a key={id} href={`#${id}`}
                    className="flex items-center gap-2.5 py-1.5 text-[12px] transition-all duration-200 group"
                    style={{ color: activeSection === id ? 'rgba(240,237,232,0.85)' : 'rgba(240,237,232,0.25)' }}>
                    <span className="w-3 h-px transition-all duration-200 shrink-0"
                      style={{ background: activeSection === id ? ACCENT : 'rgba(255,255,255,0.15)', width: activeSection === id ? '16px' : '8px' }} />
                    {label}
                  </a>
                ))}
              </nav>
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-white/[0.06] mt-8 mb-8" />

            {/* Related */}
            <div>
              <p className="text-[9px] tracking-[0.25em] uppercase text-white/20 font-medium mb-4">More from this series</p>
              <a href="#" className="group flex items-start gap-2 text-[11px] text-white/30 hover:text-white/60 transition-colors duration-200 leading-[1.5]">
                <ArrowUpRight size={11} className="shrink-0 mt-0.5 group-hover:text-white/50" />
                Future-proofing the role of UX
              </a>
            </div>
          </aside>

          {/* ── RIGHT COLUMN — article body ── */}
          <article className="flex-1 min-w-0 pt-2">

            {/* ── Video embed ── */}
            <p className="text-[1.5rem] font-black tracking-tight leading-[1.1] text-white mb-3">
              TL;DR — Watch this video if reading is not your thing 😉
            </p>
            <div className="mb-12 rounded-2xl overflow-hidden border border-white/[0.07]" style={{ aspectRatio: '16/9' }}>
              <iframe
                src="https://www.youtube.com/embed/DdBEJDz71nI?start=541"
                title="AI Models 101"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>

            {/* Mobile title */}
            <div className="lg:hidden mb-10">
              <p className="text-[10px] tracking-[0.2em] uppercase font-medium mb-3" style={{ color: ACCENT }}>UX & AI · Apr 07, 2026</p>
              <h1 className="text-[clamp(2rem,6vw,3rem)] font-black tracking-tight leading-[1.05] text-white mb-4">AI Models 101</h1>
              <div className="flex flex-wrap gap-1.5">
                {['#AIModels', '#LLM', '#AIFeatures'].map(tag => (
                  <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full border border-white/[0.1] text-white/30">{tag}</span>
                ))}
              </div>
            </div>

            {/* ── Introduction ── */}
            <section id="intro" className="mb-16">
              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-6">
                LLM (Large Language Model) is one of the most common terms used in technology today. Yet a handful of us understand the depth of how impactful these LLMs can be when it comes to getting our work done. Just like each car brand and model is unique, similarly each LLM has its own character and personality. Based on this character, an LLM would be good at a certain task over the other.
              </p>

              {/* Pull quote — car analogy */}
              <div className="my-10 pl-5 border-l-2" style={{ borderColor: ACCENT }}>
                <p className="text-[1rem] text-white/55 leading-[1.85] italic">
                  If you had 3 cars in your garage — a small Volvo EX30, a mid-size EX40, and a large EX90 — which would you take to drop your kid at school? The EX30, of course. Why burn more energy on a small task?
                </p>
              </div>

              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9]">
                In the same way, LLMs work differently. You should always use the most optimum model to do the size and type of task at hand. For example, if you want to create a video, you'd reach for Google's Veo rather than a text-focused model like OpenAI's Whisper.
              </p>
            </section>

            <Divider />

            {/* ── What is an AI model ── */}
            <section id="what" className="mb-16">
              <SectionLabel label="01" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                What is an AI model
              </h2>
              <div className="space-y-5 text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9]">
                <p>
                  Think about your cross-functional team at work: developers, project managers, data analysts, solution integrators, testers, business analysts. Each has a distinct role, different experience levels, and different rates of pay. The team is always changing — people leave, join, get promoted, teams grow or shrink.
                </p>
                <p>
                  As a designer, your job is to always know who to go to when you need something. <strong className="text-white/80">AI models work exactly the same way.</strong>
                </p>
                <p>
                  Every LLM has its own specialty. Every LLM is known for something. When you pick an AI model, you need to know what it is capable of — and you need to make sure its capabilities match the task you need done. And just like different team members are paid differently, different AI models have different pricing structures. There is no one-size-fits-all rule.
                </p>
              </div>
            </section>

            <Divider />

            {/* ── Which LLM ── */}
            <section id="which" className="mb-16">
              <SectionLabel label="02" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                How do you know which LLM to pick?
              </h2>
              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-10">
                Just like selecting a car for a specific purpose, you need to understand each model's capabilities. There are <strong className="text-white/80">6 parameters</strong> that define the quality and fit of an LLM for a given task:
              </p>

              {/* 6 parameter cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {LLM_PARAMS.map(({ label, icon, desc }) => (
                  <div key={label} className="rounded-2xl p-5 border border-white/[0.07] bg-white/[0.02]">
                    <div className="flex items-center gap-2.5 mb-3">
                      <span className="text-[16px]" style={{ color: ACCENT }}>{icon}</span>
                      <span className="text-[12px] font-bold tracking-[0.05em] text-white/70">{label}</span>
                    </div>
                    <p className="text-[12px] text-white/38 leading-[1.7]">{desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <Divider />

            {/* ── Context window ── */}
            <section id="context" className="mb-16">
              <SectionLabel label="03" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                Context window — why it matters
              </h2>
              <div className="space-y-5 text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9]">
                <p>
                  Imagine going to a party and meeting dozens of people. You exchange ideas and conversations throughout the night — but by the end, you only clearly remember a handful of names and details. The context window works exactly the same way.
                </p>
                <p>
                  Throughout a long conversation, as your prompts grow more detailed, the LLM tends to forget earlier context. You then have to re-feed the information it has lost. Think of the context window as the model's working memory — the total amount of information it can hold at once.
                </p>
              </div>

              {/* Context window visual */}
              <div className="my-8 rounded-2xl p-6 border border-white/[0.07] overflow-hidden"
                style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.05) 0%, rgba(255,255,255,0.01) 100%)' }}>
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-4">Context window fill level</p>
                <div className="space-y-3">
                  {[
                    { label: 'Safe zone', pct: 40, color: '#22c55e',  note: 'Full context intact' },
                    { label: 'Caution',   pct: 70, color: '#f59e0b',  note: 'Some early context may fade' },
                    { label: 'Warning',   pct: 85, color: '#f97316',  note: 'Model begins forgetting initial prompts' },
                    { label: 'Critical',  pct: 95, color: '#ef4444',  note: 'Context poisoning — restart recommended' },
                  ].map(({ label, pct, color, note }) => (
                    <div key={label}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] text-white/40 font-medium">{label}</span>
                        <span className="text-[11px] text-white/25">{note}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-white/25 mt-4">
                  At ~80% capacity the model starts dropping early context. Professional licences include millions of tokens to handle large windows for deep vibe coding and complex tasks.
                </p>
              </div>
            </section>

            <Divider />

            {/* ── Cut-off knowledge ── */}
            <section id="cutoff" className="mb-16">
              <SectionLabel label="04" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                Cut-off knowledge
              </h2>
              <div className="space-y-5 text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9]">
                <p>
                  Just like a car was designed and tested up to a specific point before it hit the market, every LLM has a training cut-off date — the last day on which its training data ends. Anything that happens after that date is outside its internal knowledge.
                </p>
                <p>
                  Say there's an alien invasion happening today. If you ask your LLM about it, the model will have to reach out to the internet to retrieve that information rather than answering from its internal training. For most everyday tasks this is invisible — our devices are always online. But for complex real-time queries, the retrieval adds latency and potential inaccuracy.
                </p>
              </div>

              {/* Timeline visual */}
              <div className="my-8 rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02]">
                <div className="flex items-stretch gap-0">
                  {[
                    { label: 'Training period', desc: 'Model trained on data up to cut-off date', active: true },
                    { label: 'Cut-off date', desc: 'Internal knowledge freezes here', cutoff: true },
                    { label: 'Deployment', desc: 'Model ships to users', active: false },
                    { label: 'Now', desc: 'Relies on internet retrieval for new info', active: false },
                  ].map(({ label, desc, cutoff, active }, i) => (
                    <div key={label} className="flex-1 relative">
                      <div className="flex items-center mb-3">
                        <div className="w-3 h-3 rounded-full shrink-0 z-[1]"
                          style={{ background: cutoff ? ACCENT : active ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)', border: cutoff ? `2px solid ${ACCENT}` : '2px solid rgba(255,255,255,0.1)' }} />
                        {i < 3 && <div className="flex-1 h-px bg-white/[0.08] ml-0" />}
                      </div>
                      <p className="text-[10px] font-semibold text-white/50 mb-0.5 pr-2" style={{ color: cutoff ? ACCENT : undefined }}>{label}</p>
                      <p className="text-[10px] text-white/25 leading-[1.5] pr-2">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <Divider />

            {/* ── Match AI to task ── */}
            <section id="match" className="mb-16">
              <SectionLabel label="05" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                Use the right LLM — match AI to the task
              </h2>
              <div className="space-y-5 text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-10">
                <p>
                  When evaluating LLM quality, two factors matter: <strong className="text-white/80">metrics</strong> and <strong className="text-white/80">intuition</strong>. For metrics, hundreds of benchmarking sites can help you objectively compare models. For intuition, that only comes from time spent using them — the more you use, the sharper your judgment becomes. It's just like getting to know a colleague: the more time you invest, the better you understand their strengths and blind spots.
                </p>
              </div>

              {/* Task tier grid */}
              <div className="space-y-3">
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-4">Task complexity → LLM selection guide</p>
                {TASK_TIERS.map(({ tier, desc, example, color }, i) => (
                  <div key={tier} className="flex items-center gap-4 rounded-xl px-5 py-4 border border-white/[0.06]"
                    style={{ background: `${color}08` }}>
                    <div className="w-20 shrink-0">
                      <span className="text-[10px] font-bold tracking-[0.08em] uppercase" style={{ color }}>{tier}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-[12px] text-white/50 leading-snug">{desc}</p>
                    </div>
                    <div className="hidden sm:block shrink-0 text-right">
                      <span className="text-[10px] text-white/20 font-mono">{example}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <Divider />

            {/* ── Conclusion ── */}
            <section id="conclusion" className="mb-16">
              <SectionLabel label="06" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                Conclusion
              </h2>
              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-8">
                Great knowledge comes with greater responsibility. Here are the key takeaways:
              </p>

              <div className="space-y-3">
                {[
                  { n: '01', text: 'Tag every task into one of 4 categories — Very simple, General, Problem solving, or Planning — before reaching for a model.' },
                  { n: '02', text: 'Use the correct LLM for the task at hand. This delivers quality results and optimises your token usage and cost.' },
                  { n: '03', text: 'For complex tasks requiring more than 5 prompts, actively check and manage your context window to avoid context poisoning.' },
                ].map(({ n, text }) => (
                  <div key={n} className="flex gap-4 items-start rounded-xl px-5 py-4 border border-white/[0.07] bg-white/[0.02]">
                    <span className="text-[11px] font-bold tabular-nums shrink-0 mt-0.5" style={{ color: ACCENT }}>{n}</span>
                    <p className="text-[13px] text-white/55 leading-[1.75]">{text}</p>
                  </div>
                ))}
              </div>
            </section>

            <Divider />

            {/* ── Resources ── */}
            <section className="mb-16">
              <p className="text-[10px] tracking-[0.25em] uppercase text-white/20 font-medium mb-5">Resources</p>
              <div className="flex flex-col gap-2">
                {[
                  { label: 'LLM Stats — benchmarks & comparisons', url: 'https://llm-stats.com/' },
                  { label: 'OpenAI — model comparison', url: 'https://developers.openai.com/api/docs/models/compare' },
                  { label: 'Anthropic — Claude model overview', url: 'https://platform.claude.com/docs/en/about-claude/models/overview' },
                  { label: 'Google — Gemini API models', url: 'https://ai.google.dev/gemini-api/docs/gemini-3' },
                ].map(({ label, url }) => (
                  <a key={url} href={url} target="_blank" rel="noopener noreferrer"
                    className="group flex items-center gap-3 text-[13px] text-white/30 hover:text-white/65 transition-colors duration-200">
                    <ExternalLink size={12} className="shrink-0 text-white/20 group-hover:text-white/50 transition-colors duration-200" />
                    {label}
                  </a>
                ))}
              </div>
            </section>

            {/* ── Next post CTA ── */}
            <div className="border-t border-white/[0.06] pt-12 flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-2">Next post</p>
                <p className="text-[15px] font-semibold text-white/45 hover:text-white/80 transition-colors duration-200">
                  Future-proofing the role of UX
                </p>
              </div>
              <a href="/#blog" className="flex items-center gap-2 text-[12px] text-white/30 hover:text-white/65 transition-colors duration-200">
                All posts <ArrowUpRight size={13} />
              </a>
            </div>

          </article>
        </div>
      </div>
    </div>
  );
}

/* ── Small helpers ── */
function Divider() {
  return <div className="w-full h-px bg-white/[0.05] mb-16" />;
}

function SectionLabel({ label }) {
  return (
    <span className="inline-block text-[9px] tracking-[0.28em] uppercase font-bold mb-3"
      style={{ color: ACCENT }}>
      {label}
    </span>
  );
}
