import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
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
  { id: 'intro',       label: 'Introduction'           },
  { id: 'data',        label: 'What the data says'     },
  { id: 'human-vs-ai', label: 'Human vs AI'            },
  { id: 'bottleneck',  label: 'The double bottleneck'  },
  { id: 'godmode',     label: 'The God Mode metaphor'  },
  { id: 'future',      label: 'The future designer'    },
  { id: 'conclusion',  label: 'Conclusion'             },
];

const HUMAN_STRENGTHS = [
  { label: 'Strategic thinking',    desc: 'Crafting 5-year north star visions that a product team can rally around.' },
  { label: 'Empathy',               desc: 'Understanding what stakeholders and users need at an emotional, not just functional, level.' },
  { label: 'Stakeholder alignment', desc: 'Getting the right people to the same table and navigating organisational politics.' },
  { label: 'Context sensing',       desc: 'Reading the room. Catching the tone behind "I\'m happy" that an audio transcript marks as positive.' },
  { label: 'Ethical judgment',      desc: 'Refusing a dark pattern that would boost conversion but erode user trust. AI optimises what you tell it to.' },
  { label: 'Design ownership',      desc: 'Standing behind the decision tomorrow. AI generates, but it doesn\'t own.' },
];

const AI_STRENGTHS = [
  { label: 'Pattern recognition',   desc: 'Finding signals in datasets too large for human analysis without cognitive bias.' },
  { label: 'Rapid prototyping',     desc: 'Generating a working prototype in under 30 seconds from a prompt.' },
  { label: 'Infinite variations',   desc: 'Creating iterations without fatigue — where humans plateau, AI accelerates.' },
  { label: 'Scaling',               desc: 'From a button, it builds a wizard. From a wizard, it builds an entire interface.' },
];

const FUTURE_SKILLS = [
  { icon: '◎', label: 'Hears people',           desc: 'Active listening — not just the words, but the context and the emotion behind them.' },
  { icon: '◈', label: 'Understands problems',   desc: 'Diagnoses both human and digital problems before reaching for a solution.' },
  { icon: '✦', label: 'Makes decisions',         desc: 'AI gives options. The future designer chooses, owns, and defends the outcome.' },
  { icon: '◻', label: 'Aligns teams',            desc: 'Brings stakeholders to the same table and makes the handshakes happen.' },
  { icon: '⚡', label: 'Navigates change',        desc: 'Keeps investing in skills before the market demands them — not after.' },
];

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════════ */

export default function BlogFutureProofingUX() {
  const [activeSection, setActiveSection] = useState('intro');
  const [readProgress, setReadProgress] = useState(0);
  const contentRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const el = contentRef.current; if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      setReadProgress(Math.min(100, Math.max(0, (-top / (height - window.innerHeight)) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

      {/* Reading progress */}
      <div className="fixed top-0 left-0 right-0 z-[600] h-px bg-white/[0.04]">
        <div className="h-full transition-all duration-100" style={{ width: `${readProgress}%`, background: ACCENT }} />
      </div>

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-[500] flex items-center justify-between px-6 sm:px-10 h-14">
        <a href="/#blog" className="flex items-center gap-2 text-white/35 hover:text-white/80 transition-colors duration-200 text-[13px] tracking-[0.05em]">
          <ArrowUpLeft size={15} />
          All posts
        </a>
        <span className="text-[11px] tracking-[0.2em] uppercase text-white/20 font-medium">UX & AI · 2026</span>
      </nav>

      {/* ══ TWO-COLUMN LAYOUT ══ */}
      <div ref={contentRef} className="max-w-[1200px] mx-auto px-6 sm:px-10 lg:px-16 pt-24 pb-40">
        <div className="flex gap-16 lg:gap-24 items-start">

          {/* ── LEFT COLUMN — sticky sidebar ── */}
          <aside className="hidden lg:flex flex-col w-[260px] shrink-0 sticky top-24 self-start">
            <div className="mb-10">
              <p className="text-[10px] tracking-[0.25em] uppercase text-white/20 font-medium mb-2">Feb 24, 2026</p>
              <p className="text-[10px] tracking-[0.2em] uppercase font-medium mb-6" style={{ color: ACCENT }}>UX & AI</p>
              <h1 className="text-[1.5rem] font-black tracking-tight leading-[1.1] text-white mb-6">
                Future-proofing the role of UX
              </h1>
              <div className="flex flex-wrap gap-1.5 mb-6">
                {['#FutureOfUX', '#AIAndDesign', '#UXCareer'].map(tag => (
                  <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full border border-white/[0.1] text-white/30 tracking-wide">{tag}</span>
                ))}
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-[10px]">N</div>
                <div>
                  <p className="text-[11px] font-semibold text-white/60">Nishant Rai</p>
                  <p className="text-[10px] text-white/25">5 min read</p>
                </div>
              </div>
            </div>

            <div className="w-full h-px bg-white/[0.06] mb-8" />

            <div>
              <p className="text-[9px] tracking-[0.25em] uppercase text-white/20 font-medium mb-4">Contents</p>
              <nav className="flex flex-col gap-1">
                {SECTIONS.map(({ id, label }) => (
                  <a key={id} href={`#${id}`}
                    className="flex items-center gap-2.5 py-1.5 text-[12px] transition-all duration-200"
                    style={{ color: activeSection === id ? 'rgba(240,237,232,0.85)' : 'rgba(240,237,232,0.25)' }}>
                    <span className="h-px transition-all duration-200 shrink-0"
                      style={{ background: activeSection === id ? ACCENT : 'rgba(255,255,255,0.15)', width: activeSection === id ? '16px' : '8px' }} />
                    {label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="w-full h-px bg-white/[0.06] mt-8 mb-8" />

            <div>
              <p className="text-[9px] tracking-[0.25em] uppercase text-white/20 font-medium mb-4">More from this series</p>
              <a href="/blog-ai-models-101.html" className="group flex items-start gap-2 text-[11px] text-white/30 hover:text-white/60 transition-colors duration-200 leading-[1.5]">
                <ArrowUpRight size={11} className="shrink-0 mt-0.5 group-hover:text-white/50" />
                AI Models 101
              </a>
            </div>
          </aside>

          {/* ── RIGHT COLUMN — article ── */}
          <article className="flex-1 min-w-0 pt-2">

            {/* TL;DR + Video */}
            <p className="text-[1.5rem] font-black tracking-tight leading-[1.1] text-white mb-3">
              TL;DR — Watch this video if reading is not your thing 😉
            </p>
            <div className="mb-12 rounded-2xl overflow-hidden border border-white/[0.07]" style={{ aspectRatio: '16/9' }}>
              <iframe
                src="https://www.youtube.com/embed/DdBEJDz71nI"
                title="Future-proofing the role of UX"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>

            {/* Mobile title */}
            <div className="lg:hidden mb-10">
              <p className="text-[10px] tracking-[0.2em] uppercase font-medium mb-3" style={{ color: ACCENT }}>UX & AI · Feb 24, 2026</p>
              <h1 className="text-[clamp(2rem,6vw,3rem)] font-black tracking-tight leading-[1.05] text-white mb-4">Future-proofing the role of UX</h1>
              <div className="flex flex-wrap gap-1.5">
                {['#FutureOfUX', '#AIAndDesign', '#UXCareer'].map(tag => (
                  <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full border border-white/[0.1] text-white/30">{tag}</span>
                ))}
              </div>
            </div>

            {/* ── Introduction ── */}
            <section id="intro" className="mb-16">
              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-6">
                I haven't designed a single screen in two months. That's the fun fact I open with — and it says everything about where we are as a profession. Technology is moving at exponential speed. The world is discussing AI whether you work in tech or not. And most of us, if we're honest, feel at least a little anxious about it.
              </p>
              <div className="my-10 pl-5 border-l-2" style={{ borderColor: ACCENT }}>
                <p className="text-[1rem] text-white/55 leading-[1.85] italic">
                  "I feel anxiety because every day there's an update and I need to keep track of everything. And I'm tired of it. It's not just fear of the unknown — it's fear of missing out."
                </p>
              </div>
              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9]">
                This post is about confronting that anxiety head-on — with data, with a realistic view of what AI can and can't do, and with a clear picture of what the future designer actually looks like. Spoiler: it's more human, not less.
              </p>
            </section>

            <Divider />

            {/* ── What the data says ── */}
            <section id="data" className="mb-16">
              <SectionLabel label="01" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                What the data actually says
              </h2>
              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-8">
                Let's start with the numbers, because someone wise once told me to look at the data first — it'll either calm you down or give you more fuel. Here it is:
              </p>

              {/* Stat cards */}
              <div className="grid grid-cols-2 gap-3 mb-8">
                {[
                  { value: '49%',  label: 'of designers feel anxious or insecure about AI', tone: 'warn' },
                  { value: '21%',  label: 'of companies reported UX layoffs in 2025', tone: 'warn' },
                  { value: '80%',  label: 'surge in AI tool adoption within UX workflows', tone: 'good' },
                  { value: '#8',   label: 'UX/UI designer ranked in WEF top growing jobs 2025', tone: 'good' },
                ].map(({ value, label, tone }) => (
                  <div key={value} className="rounded-2xl p-5 border border-white/[0.07] bg-white/[0.02]">
                    <span className="block text-[2rem] font-black leading-none mb-2"
                      style={{ color: tone === 'good' ? '#22c55e' : '#f59e0b' }}>{value}</span>
                    <p className="text-[12px] text-white/40 leading-[1.6]">{label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9]">
                <p>
                  The World Economic Forum's 2025 Future of Jobs report puts UX/UI designer at <strong className="text-white/80">#8 in the top growing professions</strong> — growing at ~10% per year, which means 50% growth over the next five years. The UX market overall is projected to expand at 7–8% annually for the next decade.
                </p>
                <p>
                  The catch: that growth favours <strong className="text-white/80">experienced designers</strong>. Only 4.2% of open roles will target junior and entry-level talent across the top four economies. If you're already in the field with depth, the market is trending in your favour. The opportunity gap is real — and it sits squarely at the experienced end.
                </p>
              </div>
            </section>

            <Divider />

            {/* ── Human vs AI ── */}
            <section id="human-vs-ai" className="mb-16">
              <SectionLabel label="02" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                Human vs AI — a fair comparison
              </h2>
              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-10">
                Rather than fear AI, map it. What are you actually better at? What is AI genuinely better at? The comparison is more complementary than competitive.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {/* Humans good at */}
                <div className="rounded-2xl p-5 border border-white/[0.07] bg-white/[0.02]">
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                    <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-white/60">Humans excel at</span>
                  </div>
                  <div className="space-y-3">
                    {HUMAN_STRENGTHS.map(({ label, desc }) => (
                      <div key={label}>
                        <p className="text-[12px] font-semibold text-white/60 mb-0.5">{label}</p>
                        <p className="text-[11px] text-white/30 leading-[1.6]">{desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
                {/* AI good at */}
                <div className="rounded-2xl p-5 border border-white/[0.07]"
                  style={{ background: `${ACCENT}08` }}>
                  <div className="flex items-center gap-2 mb-5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: ACCENT }} />
                    <span className="text-[11px] font-bold tracking-[0.1em] uppercase" style={{ color: `${ACCENT}bb` }}>AI excels at</span>
                  </div>
                  <div className="space-y-3">
                    {AI_STRENGTHS.map(({ label, desc }) => (
                      <div key={label}>
                        <p className="text-[12px] font-semibold text-white/60 mb-0.5">{label}</p>
                        <p className="text-[11px] text-white/30 leading-[1.6]">{desc}</p>
                      </div>
                    ))}
                  </div>
                  {/* Filler note */}
                  <div className="mt-4 pt-4 border-t border-white/[0.06]">
                    <p className="text-[11px] text-white/25 leading-[1.6] italic">
                      These are not competing qualities — they are complementary. The winning formula is knowing when to hand the baton.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <Divider />

            {/* ── Double bottleneck ── */}
            <section id="bottleneck" className="mb-16">
              <SectionLabel label="03" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                The double bottleneck problem
              </h2>
              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-8">
                AI's biggest limitation isn't processing power — it's context. There are two specific points where it falls short, and together they form what I call the <strong className="text-white/80">double bottleneck</strong>.
              </p>

              <div className="space-y-4">
                {[
                  {
                    n: '01',
                    title: 'Input bottleneck',
                    summary: 'AI cannot get enough of the real context.',
                    body: 'Most UX decisions live in conversations over coffee, in the reasoning behind a failed experiment from six months ago, in the unwritten organisational change that happened last week. None of that is documented. You can feed AI the org chart, but not the temperament of the people on it. You can describe a technical constraint, but not the politics behind why it was set. AI thrives on explicit tasks — "create 5 wireframes in EDS dark theme" — but struggles the moment a task depends on deep, undocumented product knowledge.',
                    example: 'In a talent acquisition project involving 37 interviews and 208 survey responses, our stakeholder asked mid-meeting what the problem was specifically in offer management in India. No AI prompt could have generated that answer — it lived in the team\'s accumulated context.',
                  },
                  {
                    n: '02',
                    title: 'Output bottleneck',
                    summary: 'Explaining the work costs more than doing it yourself.',
                    body: 'Even if AI understood everything, the problem shifts to the output side. Design work isn\'t "generate stuff and send PDF." It requires knowing how design-literate your stakeholder is, whether this is for a marketing poster or production, which brand principle applies, what the team workflow demands. More often than not, explaining all that to an AI takes longer than doing the task yourself. That\'s why we\'re hesitant — not because AI can\'t help, but because the overhead of simulating our context exceeds the time saved.',
                    example: 'For persona work in 2022, a stakeholder asked for "more drama and spice." A human team handcrafted a comic strip narrative with a hero, a villain, and an emotional arc. No prompt fully captures "I want something crafted, dramatic, and human."',
                  },
                ].map(({ n, title, summary, body, example }) => (
                  <div key={n} className="rounded-2xl p-6 border border-white/[0.07] bg-white/[0.02]">
                    <div className="flex items-start gap-4 mb-4">
                      <span className="text-[11px] font-bold tabular-nums shrink-0 mt-0.5" style={{ color: ACCENT }}>{n}</span>
                      <div>
                        <h3 className="text-[14px] font-bold text-white/75 mb-1">{title}</h3>
                        <p className="text-[13px] text-white/50 italic">{summary}</p>
                      </div>
                    </div>
                    <p className="text-[13px] text-white/45 leading-[1.8] mb-4">{body}</p>
                    <div className="rounded-xl px-4 py-3 border border-white/[0.06]" style={{ background: `${ACCENT}07` }}>
                      <p className="text-[11px] tracking-[0.1em] uppercase font-semibold mb-1.5" style={{ color: `${ACCENT}99` }}>Real example</p>
                      <p className="text-[12px] text-white/35 leading-[1.7]">{example}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <Divider />

            {/* ── God Mode ── */}
            <section id="godmode" className="mb-16">
              <SectionLabel label="04" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                The God Mode metaphor
              </h2>
              <div className="space-y-5 text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-8">
                <p>
                  Remember Mario? There's a moment in the game when you collect a star and enter <strong className="text-white/80">God Mode</strong> — invincible, unstoppable, clearing everything in your path. It lasts about 20 seconds. It's exhilarating. But if the entire game were played in God Mode, the fun would collapse. The challenge is gone. The craft is gone.
                </p>
                <p>
                  AI is that star. With it, you are playing the game in God Mode — faster, more accurate, generating outputs you couldn't produce alone. But if everything you create is AI-generated, and the consumer is also AI, then the human is no longer in the loop. The product loses the thing that made it worth building.
                </p>
              </div>

              <div className="my-8 pl-5 border-l-2" style={{ borderColor: ACCENT }}>
                <p className="text-[1rem] text-white/55 leading-[1.85] italic">
                  "You need to understand that AI is like a God Mode for us. Sure, it will be faster and more accurate — but use it within limits, or you lose the humanness in the work."
                </p>
              </div>

              <p className="text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9]">
                The skill isn't avoiding AI — it's knowing when to invoke it and when to put the star down. Use it for the iterative, the repetitive, the scalable. Reserve yourself for the strategic, the ethical, the contextual.
              </p>
            </section>

            <Divider />

            {/* ── Future designer ── */}
            <section id="future" className="mb-16">
              <SectionLabel label="05" />
              <h2 className="text-[clamp(1.4rem,2.5vw,2rem)] font-black tracking-tight text-white leading-[1.1] pb-0.5 mb-6">
                The future designer
              </h2>
              <div className="space-y-5 text-[clamp(1.05rem,1.4vw,1.15rem)] text-white/60 leading-[1.9] mb-10">
                <p>
                  There will be two kinds of designers going forward. The first says: <em className="text-white/50">"I make screens, components, prototypes, and research deliverables."</em> The risk of AI replacing that designer increases year on year — these are intrinsic, guidable tasks that AI handles well.
                </p>
                <p>
                  The second says: <em className="text-white/50">"I understand users. I understand context, systems, constraints, and stakeholders. I know how to solve problems creatively."</em> That designer's demand will only grow.
                </p>
                <p>
                  As Fernando put it in our discussion: the design challenge is also shifting from human-to-machine interfaces to <strong className="text-white/80">human-to-agent interfaces</strong>. In the near future, users won't navigate Expedia — they'll tell an agent to find them a flight. Design then becomes less about "how" and far more about <strong className="text-white/80">"what" and "why"</strong>.
                </p>
              </div>

              {/* Future skills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {FUTURE_SKILLS.map(({ icon, label, desc }) => (
                  <div key={label} className="rounded-2xl p-5 border border-white/[0.07] bg-white/[0.02]">
                    <span className="text-[18px] mb-3 block" style={{ color: ACCENT }}>{icon}</span>
                    <p className="text-[12px] font-bold text-white/65 mb-1.5">{label}</p>
                    <p className="text-[11px] text-white/30 leading-[1.65]">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl p-5 border"
                style={{ background: `${ACCENT}0a`, borderColor: `${ACCENT}25` }}>
                <p className="text-[13px] text-white/50 leading-[1.8]">
                  <strong className="text-white/75">Katie's point</strong> is worth sitting with: designers who don't shift toward either PM-style strategic thinking or front-end-capable prompt engineering aren't at risk of losing their job — they're at risk of losing their <em>role</em>. There's a difference.
                </p>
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
                The future of UX belongs to the designer who is, above all else, human. Here's how to stay ahead of the curve:
              </p>

              <div className="space-y-3">
                {[
                  { n: '01', text: 'Stop asking "will AI replace me?" and start asking "how will I look in 2030?" Invest in the skills today that the market will demand then — the same way you\'d invest in a savings account.' },
                  { n: '02', text: 'Use AI in God Mode for the right tasks — rapid iteration, scaling, pattern work. But hold the context, the judgment, and the ownership yourself.' },
                  { n: '03', text: 'Shift your language from "I make screens" to "I understand problems and people." That framing is not just more accurate — it is more defensible against automation.' },
                ].map(({ n, text }) => (
                  <div key={n} className="flex gap-4 items-start rounded-xl px-5 py-4 border border-white/[0.07] bg-white/[0.02]">
                    <span className="text-[11px] font-bold tabular-nums shrink-0 mt-0.5" style={{ color: ACCENT }}>{n}</span>
                    <p className="text-[13px] text-white/55 leading-[1.75]">{text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* ── Next post ── */}
            <div className="border-t border-white/[0.06] pt-12 flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/20 font-medium mb-2">Next post</p>
                <a href="/blog-ai-models-101.html"
                  className="text-[15px] font-semibold text-white/45 hover:text-white/80 transition-colors duration-200">
                  AI Models 101
                </a>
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

function Divider() {
  return <div className="w-full h-px bg-white/[0.05] mb-16" />;
}

function SectionLabel({ label }) {
  return (
    <span className="inline-block text-[9px] tracking-[0.28em] uppercase font-bold mb-3" style={{ color: ACCENT }}>
      {label}
    </span>
  );
}
