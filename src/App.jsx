import React, { useState, useEffect, useRef } from 'react';
import {
  motion, useScroll, useTransform, useInView,
  useMotionValue, useSpring, useMotionTemplate, AnimatePresence,
} from 'framer-motion';
import { Github, Mail, ArrowRight, ArrowUpRight } from 'lucide-react';

// ── Easing ───────────────────────────────────────────────────────────────────
const SILK     = [0.7, 0.05, 0.13, 1];
const SOFT_OUT = [0.625, 0.05, 0, 1];

// ── Custom dual-ring cursor ──────────────────────────────────────────────────
function Cursor() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const [over, setOver] = useState(false);

  const rx = useSpring(x, { damping: 22, stiffness: 180, mass: 0.4 });
  const ry = useSpring(y, { damping: 22, stiffness: 180, mass: 0.4 });

  useEffect(() => {
    const onMove = (e) => { x.set(e.clientX); y.set(e.clientY); };
    const onOver  = (e) => setOver(!!e.target.closest('a, button, [data-hover]'));
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
    };
  }, []);

  return (
    <>
      <motion.div
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        className="fixed top-0 left-0 z-[9999] pointer-events-none w-1.5 h-1.5 rounded-full bg-white"
      />
      <motion.div
        style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: over ? 46 : 30, height: over ? 46 : 30, opacity: over ? 0.75 : 0.4 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="fixed top-0 left-0 z-[9998] pointer-events-none rounded-full border border-white"
      />
    </>
  );
}

// ── Film-grain noise overlay ─────────────────────────────────────────────────
function Grain() {
  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[501] pointer-events-none"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E")`,
        opacity: 0.04,
        mixBlendMode: 'screen',
      }}
    />
  );
}

// ── Canvas particle field ────────────────────────────────────────────────────
function ParticleField() {
  const canvasRef = useRef(null);
  const mouse     = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');
    let w = canvas.width  = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    const N = 860;
    const particles = Array.from({ length: N }, () => ({
      x:     Math.random() * w,
      y:     Math.random() * h,
      vx:    (Math.random() - 0.5) * 0.25,
      vy:    (Math.random() - 0.5) * 0.25,
      r:     Math.random() * 1.4 + 0.4,
      alpha: Math.random() * 0.35 + 0.12,
    }));

    let raf;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        const dx   = p.x - mouse.current.x;
        const dy   = p.y - mouse.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110 && dist > 0) {
          const force = ((110 - dist) / 110) * 0.35;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        p.vx *= 0.965;
        p.vy *= 0.965;

        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > 1.4) { p.vx *= 1.4 / speed; p.vy *= 1.4 / speed; }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.alpha})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    const onResize = () => {
      w = canvas.width  = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMouse = (e) => { mouse.current.x = e.clientX; mouse.current.y = e.clientY; };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouse, { passive: true });
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouse);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[1] pointer-events-none"
    />
  );
}

// ── Per-letter hover effects ─────────────────────────────────────────────────
const TWIST_LETTERS = new Set(['I', 'H', 'A', 'T']);

function BlueHoverText({ text, className = '', style = {} }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  return (
    <span className={className} style={style}>
      {[...text].map((ch, i) => {
        const isHovered = hoveredIdx === i;
        return (
          <span
            key={i}
            onMouseEnter={() => ch !== ' ' ? setHoveredIdx(i) : null}
            onMouseLeave={() => setHoveredIdx(null)}
            style={{
              color: isHovered ? '#1877F2' : 'inherit',
              display: 'inline-block',
              transition: 'color 0.15s ease',
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        );
      })}
    </span>
  );
}

function RedHoverText({ text, className = '' }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  return (
    <span className={className} style={{ perspective: '800px' }}>
      {[...text].map((ch, i) => {
        const canTwist = TWIST_LETTERS.has(ch.toUpperCase());
        const isHovered = hoveredIdx === i;
        return (
          <span
            key={i}
            onMouseEnter={() => ch !== ' ' ? setHoveredIdx(i) : null}
            onMouseLeave={() => setHoveredIdx(null)}
            style={{
              color: isHovered ? '#1877F2' : 'inherit',
              display: 'inline-block',
              transition: 'color 0.1s ease, transform 0.5s cubic-bezier(0.23,1,0.32,1)',
              transform: canTwist && isHovered ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        );
      })}
    </span>
  );
}

// ── Per-word white-hover subtitle ─────────────────────────────────────────────
const SUBTITLE_WORDS = ['PRODUCT', 'DESIGN', 'SPECIALIST'];

function LetterHoverSubtitle() {
  const [hoveredWord, setHoveredWord] = useState(null);

  return (
    <p className="mt-6 text-[clamp(0.9rem,1.65vw,1.23rem)] tracking-[0.15em] uppercase font-medium flex items-center justify-center gap-1">
      {SUBTITLE_WORDS.map((word, i) => (
        <React.Fragment key={word}>
          {i > 0 && <span style={{ color: 'transparent' }}> </span>}
          <span
            onMouseEnter={() => setHoveredWord(i)}
            onMouseLeave={() => setHoveredWord(null)}
            style={{
              color: hoveredWord === i ? '#ffffff' : 'rgba(255,255,255,0.3)',
              transition: 'color 0.15s ease',
              cursor: 'default',
            }}
          >
            {word}
          </span>
        </React.Fragment>
      ))}
    </p>
  );
}

// ── Character-by-character reveal ────────────────────────────────────────────
function CharReveal({ text, className = '', delay = 0, trigger = true }) {
  return (
    <span className={className} aria-label={text}>
      {[...text].map((char, i) => (
        <span key={i} className="inline-block overflow-hidden">
          <motion.span
            className="inline-block"
            initial={{ y: '105%' }}
            animate={trigger ? { y: 0 } : { y: '105%' }}
            transition={{ duration: 0.78, delay: delay + i * 0.028, ease: SILK }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

// ── Word-by-word reveal ───────────────────────────────────────────────────────
function WordReveal({ text, className = '', delay = 0 }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px 0px' });
  return (
    <span ref={ref} className={className}>
      {text.split(' ').map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.22em] leading-none pb-[0.1em]">
          <motion.span
            className="inline-block"
            initial={{ y: '110%' }}
            animate={inView ? { y: 0 } : {}}
            transition={{ duration: 0.75, delay: delay + i * 0.065, ease: SILK }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

// ── Cycling title — fade transition every 3s ─────────────────────────────────
const CYCLING_DATA = [
  { title: 'Product Designer', emoji: '🧑‍🎨' },
  { title: 'People Driven', emoji: '❤️' },
  { title: 'Marathon Runner', emoji: '🏃🏽‍♂️' },
  { title: 'Value Creator', emoji: '💶' },
  { title: 'Vibe Coder', emoji: '🧑‍💻' },
  { title: 'Heavy Metal', emoji: '🤘' },
];

function useCyclingIndex() {
  const [index, setIndex] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px 0px' });

  useEffect(() => {
    if (!inView) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % CYCLING_DATA.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [inView]);

  return { index, ref, inView };
}

function CyclingEmoji({ index }) {
  return (
    <div className="w-52 h-52 flex items-center justify-center mb-8">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.4, ease: SILK }}
          className="text-[8rem] leading-none"
        >
          {CYCLING_DATA[index].emoji}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function CyclingTitle({ index }) {
  const words = CYCLING_DATA[index].title.split(' ');
  return (
    <h2 className="text-[clamp(2.8rem,5.5vw,5rem)] font-black leading-[1.05] tracking-tight text-white text-center" >
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: SILK }}
        >
          <span className="block"><BlueHoverText text={words[0]} /></span>
          {words[1] && <span className="block"><BlueHoverText text={words[1]} /></span>}
        </motion.div>
      </AnimatePresence>
    </h2>
  );
}

function AboutLeft() {
  const { index, ref } = useCyclingIndex();
  return (
    <div ref={ref} className="md:pt-14 flex flex-col items-center text-center h-full">
      <Reveal>
        <p className="text-[13.5px] tracking-[0.25em] uppercase text-white/25 font-medium mb-8">
          <BlueHoverText text="About Me" />
        </p>
      </Reveal>
      <CyclingEmoji index={index} />
      <CyclingTitle index={index} />
      <Reveal delay={0.1} className="mt-auto mb-3">
        <a
          href="/journey.html"
          className="group inline-flex items-center gap-3"
        >
          <span className="text-[13px] font-medium tracking-[0.12em] uppercase text-white/40 group-hover:text-white/90 transition-colors duration-300">
            <BlueHoverText text="Know More" />
          </span>
          <span className="relative flex items-center justify-center w-7 h-7 rounded-full border border-white/15 group-hover:border-white/50 transition-all duration-300 overflow-hidden">
            <ArrowUpRight size={12} className="text-white/35 group-hover:text-white/80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
          </span>
        </a>
      </Reveal>
    </div>
  );
}

// ── Generic fade-up reveal ────────────────────────────────────────────────────
function Reveal({ children, delay = 0, className = '' }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-50px 0px' });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 22 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, delay, ease: SILK }}
    >
      {children}
    </motion.div>
  );
}

// ── Skills marquee ────────────────────────────────────────────────────────────
const SKILLS = [
  'Product Designer', 'People Driven', 'Marathon Runner', 'Value Creator',
  'Vibe Coder', 'Heavy Metal', 'Wallstreet Junkie', 'Researcher',
  'Productivity Hacker', 'Diversity Advocate',
];

function Marquee() {
  const items = [...SKILLS, ...SKILLS];
  return (
    <div className="overflow-hidden border-y border-white/[0.06] py-5 mb-20">
      <div className="flex whitespace-nowrap animate-marquee">
        {items.map((skill, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-3.5 mx-7 text-[11px] tracking-[0.18em] uppercase text-white/25 font-medium"
          >
            <span className="text-orange-500 text-[8px]">◆</span>
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Hero landing ─────────────────────────────────────────────────────────────
function HeroLanding({ ready }) {
  const mx  = useMotionValue(0);
  const my  = useMotionValue(0);
  const smx = useSpring(mx, { damping: 28, stiffness: 55 });
  const smy = useSpring(my, { damping: 28, stiffness: 55 });
  const glow = useMotionTemplate`radial-gradient(560px circle at ${smx}px ${smy}px, rgba(255,255,255,0.03), transparent 72%)`;

  const [lang,    setLang]    = useState('EN');
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const h = (e) => { mx.set(e.clientX); my.set(e.clientY); };
    window.addEventListener('mousemove', h, { passive: true });
    return () => window.removeEventListener('mousemove', h);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const navLinks = [
    { label: 'ABOUT ME',        id: 'about'   },
    { label: 'SELECTED WORK',   id: 'work'    },
    { label: 'BLOGPOSTS',       id: 'blog'    },
    { label: 'CONTACT ME',      id: 'contact' },
  ];

  const coords = '59.3327° N  ·  18.0656° E';

  return (
    <section className="relative h-screen overflow-hidden bg-[#0a0a0a]">

      {/* Mouse-tracking glow */}
      <motion.div
        className="absolute inset-0 pointer-events-none z-[2]"
        style={{ background: glow }}
      />


      {/* ── Left: PORTFOLIO — 2026 vertical, centred + short line */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.5, ease: SILK }}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-3"
        style={{ width: '36px', paddingLeft: '14px' }}
      >
        {/* Short line above */}
        <div className="w-px bg-white/20" style={{ height: '24px' }} />
        {/* Vertical label */}
        <span
          className="text-[13.5px] tracking-[0.25em] uppercase text-white/25 font-medium whitespace-nowrap"
          style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)' }}
        >
          PORTFOLIO — 2026
        </span>
        {/* Short line below */}
        <div className="w-px bg-white/20" style={{ height: '24px' }} />
      </motion.div>

      {/* ── Coordinates · dotted · ● AVAILABLE FOR PROJECTS ──── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.5, ease: SILK }}
        className="absolute top-[32px] left-16 right-10 z-10 flex items-center gap-5"
      >
        <span className="text-[9px] tracking-[0.28em] uppercase text-white/30 font-medium whitespace-nowrap">
          59.3327° N &nbsp;·&nbsp; 18.0656° E
        </span>
        <div className="flex-1 h-px" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.22) 1px, transparent 1px)', backgroundSize: '6px 1px' }} />
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-400" />
          </span>
          <span className="text-[9px] tracking-[0.28em] uppercase text-white/30 font-medium">
            AVAILABLE FOR PROJECTS
          </span>
        </span>
      </motion.div>

      {/* ── Centre: main text + letter-hover subtitle ───────── */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center px-8 select-none pointer-events-none">
        <motion.div
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.2, ease: SILK }}
          style={{ pointerEvents: 'auto' }}
        >
          <RedHoverText
            text="NISHANT RAI"
            className="block text-[clamp(2.8rem,8.5vw,8.5rem)] font-black tracking-tight text-white leading-[0.88]"          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 1.2, ease: SILK }}
          style={{ pointerEvents: 'auto' }}
        >
          <LetterHoverSubtitle />
        </motion.div>

      </div>


      {/* ── Bottom: location left + copyright right ─────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.8, ease: SILK }}
        className="absolute bottom-9 left-10 right-10 z-10 flex items-center justify-between"
      >
        <span className="text-[10px] tracking-[0.3em] uppercase text-white/30 font-medium">
          STOCKHOLM, SWEDEN
        </span>
        <span className="text-[10px] tracking-[0.2em] text-white/25 font-medium">
          © 2026
        </span>
      </motion.div>

    </section>
  );
}

// ── Sticky nav ────────────────────────────────────────────────────────────────
function Nav({ scrolled }) {
  const [hovered,  setHovered]  = useState(null);
  const [imgError, setImgError] = useState(false);
  const [activeSection, setActiveSection] = useState(null);

  const links = [
    { label: 'ABOUT ME',        id: 'about'   },
    { label: 'SELECTED WORK',   id: 'work'    },
    { label: 'BLOGPOSTS',       id: 'blog'    },
    { label: 'CONTACT ME',      id: 'contact' },
  ];

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop, behavior: 'smooth' });
  };

  // Track which section is currently in view
  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY + window.innerHeight / 3;
      let current = null;
      for (const { id } of links) {
        const el = document.getElementById(id);
        if (el && sy >= el.offsetTop) current = id;
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 px-8 sm:px-12 lg:px-20 py-7 flex justify-between items-center bg-[#0a0a0a]/80 backdrop-blur-md"
      initial={{ opacity: 0, y: -10 }}
      animate={scrolled ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: SILK }}
    >
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="group flex items-center gap-2.5"
      >
        <span className="relative flex items-center justify-center w-9 h-9 rounded-full overflow-hidden ring-1 ring-white/15 group-hover:ring-white/35 transition-all duration-300">
          {imgError ? (
            <span className="absolute inset-0 flex items-center justify-center text-[11px] font-black bg-gradient-to-br from-blue-900 to-slate-900 text-white/70">
              NR
            </span>
          ) : (
            <img
              src="/DP.jpg"
              alt="Nishant Rai"
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          )}
        </span>
        <span className="text-[13px] font-semibold tracking-wide text-white/50 group-hover:text-white/80 transition-colors duration-300 hidden lg:block">
          Nishant Rai
        </span>
      </button>

      <div
        className="hidden md:flex items-center gap-11"
        onMouseLeave={() => setHovered(null)}
      >
        {links.map(({ label, id }, i) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              onMouseEnter={() => setHovered(i)}
              onClick={() => scrollTo(id)}
              className={`text-[13px] tracking-wide transition-all duration-300 hover:underline underline-offset-4 decoration-white/40 ${isActive ? 'font-bold text-white' : 'font-medium text-[#f0ede8]'}`}
              style={{ opacity: isActive ? 1 : hovered === null ? 0.85 : hovered === i ? 1 : 0.25 }}
            >
              {isActive ? `[${label}]` : label}
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}

// ── Blog posts ───────────────────────────────────────────────────────────────
const BLOG_POSTS = [
  { number: '01', title: 'Future-proofing the role of UX',              category: 'UX & AI',          year: '2026', href: '/blog-future-proofing-ux.html' },
  { number: '02', title: 'AI Models 101',                               category: 'UX & AI',          year: '2026', href: '/blog-ai-models-101.html' },
  { number: '03', title: 'ICT innovation in the age of AI',             category: 'Innovation',       year: '2025' },
  { number: '04', title: 'Harnessing the power of AR for a better world', category: 'Augmented Reality', year: '2024' },
];

function BlogItem({ post, index }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Reveal delay={index * 0.06}>
      <a
        href={post.href || '#'}
        className="group block"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="flex items-baseline gap-6 py-5 border-b border-white/[0.06] transition-all duration-300"
          style={{ paddingLeft: hovered ? '12px' : '0px' }}
        >
          <span className="text-[12px] tracking-[0.15em] text-white/25 font-medium tabular-nums w-6 shrink-0">
            {post.number}
          </span>
          <h3 className={`text-[clamp(1rem,1.6vw,1.2rem)] font-semibold tracking-tight flex-1 transition-colors duration-300 ${hovered ? 'text-white' : 'text-white/50'}`}>
            {post.title}
          </h3>
          <span className={`text-[11px] tracking-[0.12em] uppercase font-medium hidden md:block shrink-0 transition-colors duration-300 ${hovered ? 'text-white/60' : 'text-white/20'}`}>
            {post.category}
          </span>
          <span className={`text-[12px] tabular-nums shrink-0 transition-colors duration-300 ${hovered ? 'text-white/60' : 'text-white/20'}`}>
            {post.year}
          </span>
          <ArrowUpRight
            size={14}
            className={`shrink-0 transition-all duration-300 ${hovered ? 'text-white/70 translate-x-0.5 -translate-y-0.5' : 'text-white/0'}`}
          />
        </div>
      </a>
    </Reveal>
  );
}

function BlogSection() {
  return (
    <section id="blog" className="px-8 sm:px-12 lg:px-20 pt-32 pb-16">
      <div className="max-w-6xl grid md:grid-cols-[minmax(0,1fr)_1.3fr] gap-20 items-start">
        {/* Left column — matches About Me layout */}
        <div className="md:pt-14 flex flex-col items-center text-center">
          <Reveal>
            <p className="text-[13.5px] tracking-[0.25em] uppercase text-white/25 font-medium mb-8"><BlueHoverText text="Blogposts" /></p>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="w-52 h-52 flex items-center justify-center mb-4">
              <span className="text-[8rem] leading-none">✍🏽</span>
            </div>
          </Reveal>
          <h2 className="text-[clamp(2.8rem,5.5vw,5rem)] font-black leading-[1.05] tracking-tight text-white text-center" >
            <span className="block"><BlueHoverText text="Thoughts" /></span>
            <span className="block"><BlueHoverText text="& ideas." /></span>
          </h2>
        </div>
        {/* Right column — blog list */}
        <div className="md:pt-14">
          <div className="border-t border-white/[0.06]">
            {BLOG_POSTS.map((post, i) => (
              <BlogItem key={post.number} post={post} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Projects ──────────────────────────────────────────────────────────────────
const PROJECTS = [
  {
    number:  '01',
    title:   'Ericsson Drone Mobility',
    role:    'Lead UX Designer',
    year:    '2023',
    desc:    'Designed the UX for Ericsson\'s drone mobility platform — extending 5G connectivity to airborne assets for mission-critical operations. Won the iF Design Award 2023.',
    tags:    ['UX Design', 'User Research', 'Prototyping', 'Design Systems', '5G', 'iF Award'],
    live:    '/case-drone-mobility.html',
    image:   '/drone-mobility/2.png',
    pill:    'Project Lead',
    accent:  '#f97316',
  },
  {
    number:  '02',
    title:   'Ericsson Recurring Business',
    role:    'Lead UX Designer',
    year:    '2020–2023',
    desc:    'Designed the UX for Ericsson\'s subscription automation platform — a single toggle switch concept that automated invoicing and PO renewals, eliminating revenue leakage across thousands of global contracts.',
    tags:    ['Enterprise UX', 'SAP Integration', 'Dashboard Design', 'Automation', 'B2B'],
    live:    '/case-recurring-business.html',
    image:   '/recurring-business/thumb-watch.jpg',
    pill:    'Project Lead',
    accent:  '#14b8a6',
  },
  {
    number:  '03',
    title:   'Ericsson Design System',
    role:    'UI Component Contributor',
    year:    '2018–2023',
    desc:    'Contributed UI components and foundational guidelines to Ericsson\'s award-winning design system — used across the company\'s global B2B product portfolio. iF Award 2019 · Red Dot 2018.',
    tags:    ['UI Components', 'Design Tokens', 'Accessibility', 'Figma', 'Foundations'],
    live:    '/case-design-system.html',
    image:   '/design-system/thumb-control-room.jpg',
    pill:    'Contributor',
    accent:  '#a855f7',
  },
  {
    number:  '05',
    title:   'Software Asset Management',
    role:    'Lead UX Designer',
    year:    '2021–2024',
    desc:    'Designed SAM — Ericsson\'s internal platform that unified deployment, entitlement, and network data from three backend systems into a single workspace for 2,400+ Key Account Managers globally.',
    tags:    ['Enterprise UX', 'Data-Dense UI', 'Multi-Module', 'EDS Design System', 'B2B Internal'],
    live:    '/case-sam.html',
    image:   '/sam/SAM.png',
    pill:    'Project Lead',
    accent:  '#0ea5e9',
  },
];

// ── Horizontal scroll ─────────────────────────────────────────────────────────
function HorizontalWork() {
  const ref      = useRef(null);
  const [isMob, setMob] = useState(false);
  const isSnapping = useRef(false);
  const [activeSnap, setActiveSnap] = useState(0); // 0 = intro, 1+ = card index

  useEffect(() => {
    const upd = () => setMob(window.innerWidth < 768);
    upd();
    window.addEventListener('resize', upd, { passive: true });
    return () => window.removeEventListener('resize', upd);
  }, []);

  const panels = PROJECTS.length;
  const introW = 0.55; // 55vw
  const cardW  = 0.85; // 85vw per project
  const totalW = introW + panels * cardW; // in vw units (fraction)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (p) => p * -(window.innerWidth * (totalW - 1)));

  // Track active snap index based on scroll progress
  useEffect(() => {
    const snapProgresses = [0]; // intro at progress 0
    for (let i = 0; i < panels; i++) {
      const cardLeft = introW + i * cardW;
      const progress = (cardLeft - 0.06) / (totalW - 1);
      snapProgresses.push(progress);
    }

    const unsubscribe = scrollYProgress.on('change', (p) => {
      let closest = 0;
      let minDist = Infinity;
      snapProgresses.forEach((sp, idx) => {
        const d = Math.abs(p - sp);
        if (d < minDist) { minDist = d; closest = idx; }
      });
      setActiveSnap((prev) => prev !== closest ? closest : prev);
    });
    return unsubscribe;
  }, [scrollYProgress, panels, introW, cardW, totalW]);

  // Snap scroll between case studies
  useEffect(() => {
    if (isMob) return;

    // Calculate snap points as scrollY positions
    // Snap 0 = intro panel (progress=0)
    // Snap i+1 = card i centered: its left edge aligns with viewport left
    const getSnapPositions = () => {
      const el = ref.current;
      if (!el) return [];
      const workTop = el.offsetTop;
      const scrollH = el.offsetHeight - window.innerHeight; // total scrollable distance

      const snaps = [workTop]; // snap 0: intro
      for (let i = 0; i < panels; i++) {
        // x offset to bring card i's left edge to ~80px from viewport left (matching About Me alignment)
        const cardLeftInVw = introW + i * cardW;
        const xNeeded = (cardLeftInVw - 0.06) * window.innerWidth; // 0.06 ≈ 80px/1280px offset
        const progress = xNeeded / (window.innerWidth * (totalW - 1));
        const snapY = workTop + progress * scrollH;
        snaps.push(snapY);
      }
      return snaps;
    };

    const onWheel = (e) => {
      const el = ref.current;
      if (!el) return;
      const workTop = el.offsetTop;
      const workBottom = workTop + el.offsetHeight;
      const sy = window.scrollY;

      // Only handle when inside the work section
      if (sy < workTop - 10 || sy > workBottom - window.innerHeight + 10) return;

      // Debounce during snap animation
      if (isSnapping.current) {
        e.preventDefault();
        return;
      }

      const snaps = getSnapPositions();
      if (snaps.length === 0) return;

      // Find closest snap index
      let currentSnap = 0;
      let minDist = Infinity;
      snaps.forEach((s, i) => {
        const d = Math.abs(sy - s);
        if (d < minDist) { minDist = d; currentSnap = i; }
      });

      // Only snap if we're close to a snap point
      if (minDist > 100) return;

      const dir = e.deltaY > 0 ? 1 : -1;
      const nextSnap = currentSnap + dir;

      // Allow natural scroll out of the work section
      if (nextSnap < 0 || nextSnap >= snaps.length) return;

      e.preventDefault();
      isSnapping.current = true;

      window.scrollTo({ top: snaps[nextSnap], behavior: 'smooth' });

      // Release snap lock after animation completes
      setTimeout(() => { isSnapping.current = false; }, 800);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [isMob, panels, introW, cardW, totalW]);

  if (isMob) {
    return (
      <section id="work" className="px-8 py-24">
        <p className="text-[13.5px] tracking-[0.25em] uppercase text-white/25 font-medium mb-16"><BlueHoverText text="Selected Work" /></p>
        <div className="space-y-24">
          {PROJECTS.map((p, i) => <MobileCard key={i} p={p} />)}
        </div>
      </section>
    );
  }

  return (
    <div ref={ref} id="work" style={{ height: `${Math.ceil(totalW) * 100}vh` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div style={{ x, width: `${totalW * 100}vw` }} className="flex h-full">
          <div className="shrink-0 h-full flex items-center transition-opacity duration-500 ease-in-out" style={{ width: '55vw', opacity: activeSnap === 0 ? 1 : 0.25 }}>
            <div className="flex flex-col items-center text-center" style={{ width: '452px', marginLeft: '80px' }}>
              <p className="text-[13.5px] tracking-[0.25em] uppercase text-white/25 font-medium mb-8"><BlueHoverText text="Selected Work" /></p>
              <div className="w-52 h-52 flex items-center justify-center mb-4">
                <span className="text-[8rem] leading-none">⛴️</span>
              </div>
              <h2 className="text-[clamp(2.8rem,5.5vw,5rem)] font-black leading-[1.05] tracking-tight text-white text-center" >
                <span className="block"><BlueHoverText text="What I've" /></span>
                <span className="block"><BlueHoverText text="shipped." /></span>
              </h2>
              <div className="mt-6 inline-flex items-center gap-3 group cursor-pointer">
                <span className="text-[13px] font-medium tracking-[0.12em] uppercase text-white/40 group-hover:text-white/90 transition-colors duration-300">
                  <BlueHoverText text="Scroll to explore" />
                </span>
                <span className="relative flex items-center justify-center w-7 h-7 rounded-full border border-white/15 group-hover:border-white/50 transition-all duration-300 overflow-hidden">
                  <ArrowRight size={12} className="text-white/35 group-hover:text-white/80 transition-all duration-300" />
                </span>
              </div>
            </div>
          </div>
          {PROJECTS.map((p, i) => (
            <div
              key={i}
              className="shrink-0 h-full flex items-center pl-8 pr-20 transition-opacity duration-500 ease-in-out"
              style={{ width: '85vw', opacity: activeSnap === i + 1 ? 1 : 0.25 }}
            >
              <HorizCard p={p} />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function HorizCard({ p }) {
  return (
    <div className="w-full max-w-5xl grid grid-cols-[1.1fr_1fr] gap-20 items-center">
      <div>
        <p className="text-[10px] tracking-[0.2em] uppercase text-white/40 mb-4">
          {p.number} &nbsp;/&nbsp; {p.year}
        </p>
        <h3 className="text-[clamp(2.5rem,4vw,3.5rem)] font-black leading-tight tracking-tight mb-3" >
          {p.title}
        </h3>
        <div className="flex items-center gap-3 mb-8">
          <p className="text-sm font-medium" style={{ color: p.accent }}>{p.role}</p>
          {p.pill && (
            <span className="text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded-full border font-medium"
              style={{ borderColor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.04)' }}>
              {p.pill}
            </span>
          )}
        </div>
        <p className="text-[#f0ede8]/65 leading-relaxed mb-8 max-w-md text-[15px]">{p.desc}</p>
        <div className="flex flex-wrap gap-2 mb-10">
          {p.tags.map((t) => (
            <span key={t} className="text-[11px] px-3 py-1 border border-white/[0.12] rounded-full text-white/55 tracking-wide">
              {t}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-6">
          {p.github && (
            <a href={p.github} target="_blank" rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/90 transition-colors duration-300">
              <Github size={14} />
              <span className="group-hover:underline underline-offset-4">GitHub</span>
            </a>
          )}
          {p.live && (
            <a href={p.live}
              className="group inline-flex items-center gap-1.5 text-sm font-medium transition-colors duration-300"
              style={{ color: p.accent }}>
              <span className="group-hover:underline underline-offset-4">View Case Study</span>
              <ArrowUpRight size={14} />
            </a>
          )}
          {p.request && (
            <button className="group inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/90 transition-colors duration-300">
              <Mail size={14} />
              <span className="group-hover:underline underline-offset-4">Request Case Study</span>
            </button>
          )}
        </div>
      </div>
      <div
        className="aspect-[4/5] rounded-xl overflow-hidden relative"
        style={{ background: `radial-gradient(ellipse at 35% 40%, ${p.accent}30 0%, #0f0f0f 65%)` }}
      >
        {p.image ? (
          <img src={p.image} alt={p.title} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
        ) : (
          <>
            <div className="absolute top-8 right-8 text-[8rem] font-black leading-none select-none" style={{ color: p.accent + '18' }}>
              {p.number}
            </div>
            <div className="absolute bottom-6 left-6 text-[10px] tracking-[0.18em] uppercase text-white/30">
              Image · Coming soon
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function MobileCard({ p }) {
  return (
    <Reveal>
      <div>
        <div
          className="aspect-[16/10] rounded-xl mb-8 relative overflow-hidden"
          style={{ background: `radial-gradient(ellipse at 30% 40%, ${p.accent}22 0%, #111 70%)` }}
        >
          {p.image ? (
            <img src={p.image} alt={p.title} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
          ) : (
            <>
              <div className="absolute top-6 right-6 text-[6rem] font-black leading-none select-none" style={{ color: p.accent + '0d' }}>
                {p.number}
              </div>
              <div className="absolute bottom-5 left-5 text-[10px] tracking-widest uppercase text-white/20">
                Image · Coming soon
              </div>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 mb-2">
          <p className="text-[10px] tracking-widest uppercase text-white/25">{p.number} · {p.role}</p>
          {p.pill && (
            <span className="text-[9px] tracking-[0.1em] uppercase px-2 py-0.5 rounded-full border font-medium"
              style={{ borderColor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.04)' }}>
              {p.pill}
            </span>
          )}
        </div>
        <h3 className="text-3xl font-black tracking-tight mb-3">{p.title}</h3>
        <p className="text-white/45 text-sm leading-relaxed mb-6">{p.desc}</p>
        <div className="flex gap-5">
          {p.github && (
            <a href={p.github} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-white/35 hover:text-white/70 transition-colors">
              <Github size={13} /> GitHub
            </a>
          )}
          {p.live && (
            <a href={p.live} className="flex items-center gap-1 text-sm font-medium transition-colors" style={{ color: p.accent }}>
              View Case Study <ArrowUpRight size={13} />
            </a>
          )}
          {p.request && (
            <button className="flex items-center gap-1.5 text-sm text-white/35 hover:text-white/70 transition-colors">
              <Mail size={13} /> Request
            </button>
          )}
        </div>
      </div>
    </Reveal>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function Portfolio() {
  const [ready,    setReady]    = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Single scroll snap: hero ↔ About ↔ Works ↔ Blog
  useEffect(() => {
    let snapping = false;
    const onWheel = (e) => {
      if (snapping) { e.preventDefault(); return; }

      const aboutEl = document.getElementById('about');
      const workEl  = document.getElementById('work');
      const blogEl  = document.getElementById('blog');

      const aboutTop = aboutEl ? aboutEl.getBoundingClientRect().top + window.pageYOffset : 0;
      const workTop  = workEl  ? workEl.getBoundingClientRect().top  + window.pageYOffset : 0;
      const blogTop  = blogEl  ? blogEl.getBoundingClientRect().top  + window.pageYOffset : 0;
      const workBottom = workEl ? workTop + workEl.offsetHeight : 0;

      const snap = (to) => {
        e.preventDefault();
        snapping = true;
        window.scrollTo({ top: to, behavior: 'smooth' });
        setTimeout(() => { snapping = false; }, 800);
      };

      // Scrolling down from hero → jump to About
      if (window.scrollY < 50 && e.deltaY > 0) { snap(aboutTop); return; }

      // Scrolling up from About → jump back to hero
      if (aboutEl && e.deltaY < 0 && Math.abs(window.scrollY - aboutTop) < 80) { snap(0); return; }

      // Scrolling down from About → jump to Works
      if (aboutEl && workEl && e.deltaY > 0 && window.scrollY > aboutTop + 50 && window.scrollY < workTop - 50) { snap(workTop); return; }

      // Scrolling up from Works → jump back to About
      if (workEl && e.deltaY < 0 && Math.abs(window.scrollY - workTop) < 80) { snap(aboutTop); return; }

      // Scrolling down from end of Works → jump to Blog
      if (workEl && blogEl && e.deltaY > 0 && Math.abs(window.scrollY - (workBottom - window.innerHeight)) < 80) { snap(blogTop); return; }

      // Scrolling up from Blog → jump back to end of Works
      if (blogEl && workEl && e.deltaY < 0 && Math.abs(window.scrollY - blogTop) < 80) { snap(workBottom - window.innerHeight); return; }

      const contactEl = document.getElementById('contact');
      const contactTop = contactEl ? contactEl.getBoundingClientRect().top + window.pageYOffset : 0;
      const blogMid = blogEl ? blogTop + blogEl.offsetHeight / 2 : 0;

      // Scrolling down from Blog → jump to Contact
      if (blogEl && contactEl && e.deltaY > 0 && window.scrollY >= blogTop - 10 && window.scrollY < contactTop - 10) { snap(contactTop); return; }

      // Scrolling up from Contact → jump back to Blog
      if (contactEl && blogEl && e.deltaY < 0 && window.scrollY >= blogMid) { snap(blogTop); return; }
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div className="bg-[#0a0a0a] text-[#f0ede8] antialiased">

      {/* Global overlays */}
      <Cursor />
      <Grain />
      <ParticleField />
      {/* Scroll progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-blue-500 via-orange-500 to-yellow-400 origin-left z-[600]"
        style={{ scaleX: scrollYProgress }}
      />

      <Nav scrolled={scrolled} />

      {/* ══ HERO ══════════════════════════════════════════════════════════ */}
      <HeroLanding ready={ready} />

      {/* ══ ABOUT ═════════════════════════════════════════════════════════ */}
      <section id="about" className="px-8 sm:px-12 lg:px-20 pt-32 pb-16">
        <div className="max-w-6xl grid md:grid-cols-[minmax(0,1fr)_1.3fr] gap-20 items-stretch">
          <AboutLeft />
          <div className="md:pt-14 space-y-7">
            <Reveal delay={0.15}>
              <p className="text-[17px] text-white/50 leading-relaxed">
                I am an <span className="text-white/80">AI driven product designer</span> who believes that real value lies in shipping very high quality digital products. I work with an end-to-end approach from identifying the right problem, to collaborating closely with engineers and stakeholders to bring the digital products to life.
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <p className="text-[17px] text-white/50 leading-relaxed">
                Having lived and worked in 3 different countries, I bring a <span className="text-white/80">people first approach</span> which is highly influenced by diverse cultures and contexts. I understand people and their needs which help me give a bespoke experience to all the people and partners I work with.
              </p>
            </Reveal>
            <Reveal delay={0.35}>
              <p className="text-[17px] text-white/50 leading-relaxed">
                My love for running deeply influences my work. I take inspiration from the <span className="text-white/80">deep meditative states</span> that I experience during my runs which help me approach product design the same way with patience, momentum, consistency and continuous improvement.
              </p>
            </Reveal>
            <Reveal delay={0.45}>
              <p className="text-[17px] text-white/50 leading-relaxed">
                I love to build products that not only solve problems, but also <span className="text-white/80">create value for the business</span> and bring a sense of purpose and delight to the people who use them.
              </p>
            </Reveal>
            <Reveal delay={0.42}>
              <div className="flex gap-12 pt-4">
                {[['Ericsson AB', 'Current Employer'], ['14 Years', 'Experience'], ['Senior UX Specialist', 'Current Position']].map(([n, l]) => (
                  <div key={l}>
                    <div className="text-2xl font-black text-orange-500">{n}</div>
                    <div className="text-[10px] text-white/25 mt-1.5 tracking-[0.15em] uppercase">{l}</div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══ MARQUEE ═══════════════════════════════════════════════════════ */}
      <Marquee />

      {/* ══ WORK ══════════════════════════════════════════════════════════ */}
      <HorizontalWork />

      {/* ══ BLOG ═════════════════════════════════════════════════════════ */}
      <BlogSection />

      {/* ══ CONTACT ═══════════════════════════════════════════════════════ */}
      <section id="contact" className="px-8 sm:px-12 lg:px-20 pt-32 pb-16">
        <div className="max-w-6xl grid md:grid-cols-[minmax(0,1fr)_1.3fr] gap-20 items-start">
          {/* Left column — matches About Me / Blog layout */}
          <div className="md:pt-14 flex flex-col items-center text-center">
            <Reveal>
              <p className="text-[13.5px] tracking-[0.25em] uppercase text-white/25 font-medium mb-8"><BlueHoverText text="Contact Me" /></p>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="w-52 h-52 flex items-center justify-center mb-4">
                <span className="text-[8rem] leading-none">🤝🏽</span>
              </div>
            </Reveal>
            <h2 className="text-[clamp(2.8rem,5.5vw,5rem)] font-black leading-[1.05] tracking-tight text-white text-center" >
              <span className="block"><BlueHoverText text="Let us" /></span>
              <span className="block"><BlueHoverText text="connect." /></span>
            </h2>
          </div>
          {/* Right column — contact details */}
          <div className="md:pt-14 space-y-7">
            <Reveal delay={0.1}>
              <p className="text-[17px] text-white/50 leading-relaxed">
                I'm always open to new opportunities, collaborations, and conversations about <span className="text-white/80">design, technology, and building great products</span>. Feel free to reach out through any of the channels below.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="text-[17px] text-white/50 leading-relaxed">
                Whether you're looking for a <span className="text-white/80">senior UX specialist</span> to join your team, a design partner for your next venture, or simply want to exchange ideas over coffee in Stockholm — I'd love to hear from you.
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <div className="divide-y divide-white/[0.06] border-y border-white/[0.06] mt-8">
                {[
                  { label: 'Email',    value: 'nishantrai.1985@gmail.com',  href: 'mailto:nishantrai.1985@gmail.com' },
                  { label: 'Phone',    value: '+46 725 93 14 31',           href: 'tel:+46725931431' },
                  { label: 'LinkedIn', value: 'linkedin.com/in/rainishant', href: 'https://www.linkedin.com/in/rainishant/' },
                  { label: 'GitHub',   value: 'github.com/nishantrai1985',  href: 'https://github.com/nishantrai1985' },
                ].map(({ label, value, href }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group flex items-center justify-between py-5 hover:pl-2 transition-all duration-300"
                  >
                    <span className="text-[11px] tracking-[0.15em] uppercase text-white/25 w-20 shrink-0">{label}</span>
                    <span className="flex-1 text-[#f0ede8]/50 group-hover:text-[#f0ede8] transition-colors duration-300 font-medium text-[15px]">
                      {value}
                    </span>
                    <ArrowUpRight size={14} className="text-white/0 group-hover:text-white/60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0" />
                  </a>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ════════════════════════════════════════════════════════ */}
      <footer className="px-8 sm:px-12 lg:px-20 py-8 border-t border-white/[0.06]">
        <div className="w-full flex items-center justify-between">
          <p className="text-[11px] text-white/15 tracking-[0.15em] uppercase">Stockholm, Sweden</p>
          <p className="text-[11px] text-white/15 tracking-[0.15em] uppercase">© 2026 Nishant Rai</p>
        </div>
      </footer>

    </div>
  );
}
