import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate, useScroll, useTransform,
} from 'framer-motion';
import { ArrowUpLeft } from 'lucide-react';

const SILK = [0.7, 0.05, 0.13, 1];
const EASE_OUT = [0.33, 1, 0.68, 1];

/* ══════════════════════════════════════════════════════════════════════════════
   SHARED OVERLAYS — Cursor · Grain · Particles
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
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundSize: '256px 256px', opacity: 0.06, mixBlendMode: 'screen',
      }} />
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
    const N = 300;
    const particles = Array.from({ length: N }, () => ({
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

  return <canvas ref={canvasRef} className="fixed inset-0 z-[1] pointer-events-none" />;
}


/* ══════════════════════════════════════════════════════════════════════════════
   DECORATIVE HABILLAGE — corner brackets, orbit, dots, asterisk, rules
   ══════════════════════════════════════════════════════════════════════════════ */

function DecoHabillage({ ready }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={ready ? { opacity: 1 } : {}}
      transition={{ duration: 1.4, delay: 0.8, ease: SILK }}
      className="absolute pointer-events-none"
      style={{ inset: 'calc(70px + 2rem) 2rem 2rem 2rem', zIndex: 0 }}
      aria-hidden
    >
      {/* Corner brackets */}
      <span className="absolute top-0 left-0 w-8 h-8 border-t border-l border-white/[0.15]" />
      <span className="absolute top-0 right-0 w-8 h-8 border-t border-r border-white/[0.15]" />
      <span className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-white/[0.15]" />
      <span className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-white/[0.15]" />

      {/* Registration marks — center top/bottom */}
      {['top', 'bottom'].map(pos => (
        <span key={pos} className={`absolute left-1/2 -translate-x-1/2 w-4 h-4 opacity-30 ${pos === 'top' ? '-top-2' : '-bottom-2'}`}>
          <span className="absolute left-1/2 top-0 w-px h-full bg-white/40" style={{ transform: 'translateX(-50%)' }} />
          <span className="absolute top-1/2 left-0 w-full h-px bg-white/40" style={{ transform: 'translateY(-50%)' }} />
        </span>
      ))}

      {/* Measurement scale — right side, vertical ticks */}
      <span className="absolute right-0 top-1/2 -translate-y-1/2 w-px opacity-25"
        style={{
          height: '120px',
          background: 'repeating-linear-gradient(to bottom, rgba(255,255,255,0.5) 0px, rgba(255,255,255,0.5) 1px, transparent 1px, transparent 8px)',
        }} />

      {/* Focus bracket — bottom-left viewfinder */}
      <span className="absolute bottom-10 left-10 w-[22px] h-[22px] opacity-30">
        <span className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/40" />
        <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/40" />
      </span>

      {/* Rotating asterisk */}
      <span className="absolute top-[28%] right-[50px] text-sm text-white/[0.15] animate-[spin_12s_linear_5]">
        ✦
      </span>

      {/* Coordinates annotation */}
      <span className="absolute bottom-2 right-8 text-[10px] tracking-[0.18em] uppercase text-white/[0.15] font-medium">
        59.33° N 18.07° E
      </span>

      {/* Horizontal rule lines */}
      <span className="absolute left-0 top-1/2 w-[60px] h-px bg-white/[0.1]" />
      <span className="absolute right-0 top-[35%] w-[60px] h-px bg-white/[0.1]" />

      {/* Orbit ring */}
      <span className="absolute top-[15%] left-[50px] w-10 h-10 rounded-full border border-white/[0.1] opacity-80 animate-[pulse_6s_ease-in-out_5]">
        <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/30" />
      </span>

      {/* Dot grid cluster */}
      <span className="absolute bottom-[30%] right-[50px] w-5 h-5 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1.2px, transparent 1.2px)',
          backgroundSize: '8px 8px',
        }} />

      {/* Vertical label */}
      <span className="absolute left-2 top-1/2 text-[10px] tracking-[0.25em] uppercase text-white/[0.15] font-medium whitespace-nowrap"
        style={{ transform: 'translateY(-50%) rotate(-90deg)', transformOrigin: 'left center' }}>
        PROFILE — 2026
      </span>
    </motion.div>
  );
}


/* ══════════════════════════════════════════════════════════════════════════════
   3D BIO CARD — holographic tilt, specular light canvas, drag/throw physics
   ══════════════════════════════════════════════════════════════════════════════ */

function BioCard({ ready }) {
  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const [visible, setVisible] = useState(false);

  // Tilt + drag state
  const state = useRef({
    rx: 0, ry: 0, trx: 0, tryy: 0,
    hovering: false, dragging: false, released: false,
    x: 0, y: 0, vx: 0, vy: 0,
    startMX: 0, startMY: 0, startX: 0, startY: 0,
    prevMX: 0, prevMY: 0,
    spin: 0, spinV: 0, scale: 1,
    settled: false, settledAt: 0, frozenRX: 0, frozenRY: 0, frozenSpin: 0, liftScale: 1,
  });

  // Holographic light renderer
  const LW = 200, LH = 150;
  const lastKeyRef = useRef('');

  const renderLight = useCallback((tiltRY, tiltRX) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const key = Math.round(tiltRY * 10) + ',' + Math.round(tiltRX * 10);
    if (key === lastKeyRef.current) return;
    lastKeyRef.current = key;

    const imgData = ctx.createImageData(LW, LH);
    const d = imgData.data;
    const gradAngle = (145 + tiltRY * 3) * Math.PI / 180;
    const cosA = Math.cos(gradAngle), sinA = Math.sin(gradAngle);
    const offset = tiltRY * 0.06 + tiltRX * 0.04;
    const specPos = 0.5 + tiltRY * 0.04 - tiltRX * 0.03;

    for (let y = 0; y < LH; y++) {
      for (let x = 0; x < LW; x++) {
        const nx = x / LW, ny = y / LH;
        const proj = (nx * cosA + ny * sinA) + offset;
        const bandIntensity = (Math.sin(proj * Math.PI * 5) * 0.5 + 0.5);
        const hue = ((proj * 360 * 1.5 + tiltRY * 15) % 360 + 360) % 360;
        const h6 = hue / 60, sector = Math.floor(h6) % 6, f = h6 - Math.floor(h6);
        let rr = 0, gg = 0, bb = 0;
        if (sector === 0) { rr = 1; gg = f; }
        else if (sector === 1) { rr = 1 - f; gg = 1; }
        else if (sector === 2) { gg = 1; bb = f; }
        else if (sector === 3) { gg = 1 - f; bb = 1; }
        else if (sector === 4) { rr = f; bb = 1; }
        else { rr = 1; bb = 1 - f; }
        const irid = bandIntensity * 0.12;
        const distSpec = Math.abs(proj - specPos);
        const spec = Math.exp(-distSpec * distSpec * 80) * 0.18;
        const rv = spec + rr * irid, gv = spec + gg * irid, bv = spec + bb * irid;
        const noise = (Math.random() - 0.5) * 0.006;
        const maxC = Math.max(rv, gv, bv);
        const idx = (y * LW + x) * 4;
        d[idx]     = Math.max(0, Math.min(255, Math.round((rv + noise) * 255)));
        d[idx + 1] = Math.max(0, Math.min(255, Math.round((gv + noise) * 255)));
        d[idx + 2] = Math.max(0, Math.min(255, Math.round((bv + noise) * 255)));
        d[idx + 3] = Math.max(0, Math.min(255, Math.round((maxC + noise * 0.5) * 1.8 * 255)));
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const isTouch = 'ontouchstart' in window;
    const s = state.current;
    const t0 = performance.now();
    let raf;

    // IntersectionObserver for card reveal
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.3 });
    obs.observe(card);

    // Mouse tilt
    const onEnter = () => { s.hovering = true; };
    const onMove = (e) => {
      if (s.dragging) return;
      s.hovering = true;
      const r = card.getBoundingClientRect();
      s.tryy = ((e.clientX - r.left) / r.width - 0.5) * 18;
      s.trx = (0.5 - (e.clientY - r.top) / r.height) * 12;
    };
    const onLeave = () => {
      s.hovering = false;
      if (!s.dragging) { s.trx = 0; s.tryy = 0; }
    };

    // Drag
    const onDown = (e) => {
      if (e.button !== 0 || isTouch) return;
      e.preventDefault();
      s.dragging = true; s.released = false; s.settled = false;
      s.startMX = e.clientX; s.startMY = e.clientY;
      s.prevMX = e.clientX; s.prevMY = e.clientY;
      s.startX = s.x; s.startY = s.y;
      s.vx = 0; s.vy = 0; s.spinV = 0;
      card.setPointerCapture(e.pointerId);
      card.style.cursor = 'grabbing';
    };
    const onDrag = (e) => {
      if (!s.dragging) return;
      s.x = s.startX + (e.clientX - s.startMX);
      s.y = s.startY + (e.clientY - s.startMY);
      s.vx = (e.clientX - s.prevMX) * 0.8;
      s.vy = (e.clientY - s.prevMY) * 0.8;
      s.prevMX = e.clientX; s.prevMY = e.clientY;
      s.tryy = Math.max(-30, Math.min(30, s.vx * 2));
      s.trx = Math.max(-20, Math.min(20, -s.vy * 1.5));
    };
    const onUp = () => {
      if (!s.dragging) return;
      s.dragging = false; s.released = true;
      card.style.cursor = 'grab';
      const speed = Math.sqrt(s.vx ** 2 + s.vy ** 2);
      s.spinV = (s.vx > 0 ? 1 : -1) * Math.min(speed * 1.2, 25);
    };

    if (!isTouch) {
      card.addEventListener('mouseenter', onEnter);
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
      card.addEventListener('pointerdown', onDown);
      card.addEventListener('pointermove', onDrag);
      card.addEventListener('pointerup', onUp);
      card.addEventListener('pointercancel', onUp);
    }

    // Animation loop
    function tick(now) {
      const elapsed = now - t0;

      // Idle float
      if (!isTouch && !s.hovering && !s.dragging && !s.released && Math.abs(s.x) < 1 && Math.abs(s.y) < 1) {
        const t = elapsed * 0.001;
        s.tryy = Math.sin(t * 0.7) * 3 + Math.sin(t * 1.3) * 1.5;
        s.trx = Math.cos(t * 0.5) * 2 + Math.cos(t * 1.1) * 1;
      }

      // Spring-back after throw
      if (s.released) {
        s.x += s.vx; s.y += s.vy;
        s.vx = (s.vx - 0.04 * s.x) * 0.88;
        s.vy = (s.vy - 0.04 * s.y) * 0.88;
        s.tryy = Math.max(-30, Math.min(30, s.vx * 3));
        s.trx = Math.max(-20, Math.min(20, -s.vy * 2));
        s.spin += s.spinV; s.spinV *= 0.94;

        const speed = Math.abs(s.vx) + Math.abs(s.vy);
        const dist = Math.abs(s.x) + Math.abs(s.y);
        if (speed < 0.3 && dist < 1) {
          s.x = 0; s.y = 0; s.vx = 0; s.vy = 0;
          if (!s.settled) {
            s.settled = true; s.settledAt = performance.now();
            s.frozenRX = s.rx; s.frozenRY = s.ry;
            const va = (s.spin * 0.15) % 360;
            const na = ((va % 360) + 360) % 360;
            s.frozenSpin = (na > 180 ? na - 360 : na) / 0.15;
            s.spin = s.frozenSpin;
          }
          const ts = performance.now() - s.settledAt;
          const smooth = (x) => x * x * x * (x * (x * 6 - 15) + 10);
          if (ts > 2500) {
            const t0l = ts - 2500;
            if (t0l < 500) { s.liftScale = 1 + smooth(Math.min(1, t0l / 500)) * 0.06; s.tryy = s.frozenRY; s.trx = s.frozenRX; }
            else if (t0l < 1900) { s.liftScale = 1.06; const p = smooth(Math.min(1, (t0l - 500) / 1400)); s.rx = s.frozenRX * (1 - p); s.ry = s.frozenRY * (1 - p); s.spin = s.frozenSpin * (1 - p); s.trx = s.rx; s.tryy = s.ry; }
            else if (t0l < 2400) { s.liftScale = 1 + (1 - smooth(Math.min(1, (t0l - 1900) / 500))) * 0.06; s.trx = 0; s.tryy = 0; s.spin = 0; }
            else { s.released = false; s.settled = false; s.spin = 0; s.spinV = 0; s.liftScale = 1; s.trx = 0; s.tryy = 0; }
          } else { s.trx = s.frozenRX; s.tryy = s.frozenRY; s.liftScale = 1; }
        }
      }

      // Interpolate tilt
      s.rx += (s.trx - s.rx) * 0.06;
      s.ry += (s.tryy - s.ry) * 0.06;

      // Apply transforms
      if (!isTouch) {
        let sc = 1;
        if (s.dragging) sc = 1.03;
        else if (s.liftScale && s.liftScale !== 1) sc = s.liftScale;
        else if (s.released) sc = 1 + Math.min(0.04, (Math.abs(s.vx) + Math.abs(s.vy)) * 0.003);

        card.style.transform =
          `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) rotateZ(${(s.spin * 0.15).toFixed(2)}deg) scale(${sc.toFixed(3)})`;

        // Dynamic shadow
        const shX = (-s.ry * 2 - s.x * 0.1).toFixed(1);
        const shY = (22 + s.rx * 1.5 - s.y * 0.1).toFixed(1);
        const shBlur = (55 + (Math.abs(s.rx) + Math.abs(s.ry)) * 2).toFixed(0);
        card.style.boxShadow =
          `${shX}px ${shY}px ${shBlur}px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.12), inset 0 1px 0 rgba(255,255,255,0.05)`;
      }

      renderLight(s.ry, s.rx);
      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf); obs.disconnect();
      if (!isTouch) {
        card.removeEventListener('mouseenter', onEnter); card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave); card.removeEventListener('pointerdown', onDown);
        card.removeEventListener('pointermove', onDrag); card.removeEventListener('pointerup', onUp);
        card.removeEventListener('pointercancel', onUp);
      }
    };
  }, [renderLight]);

  const PERSONALITY_WORDS = ['Creative', 'Sporty', 'Hard-working', 'Deep', 'Explorer'];
  const [personalityIdx, setPersonalityIdx] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setPersonalityIdx((prev) => (prev + 1) % PERSONALITY_WORDS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const STATS = [
    { label: 'Personality', value: PERSONALITY_WORDS[personalityIdx] },
    { label: 'Experience', value: '15 Years' },
    { label: 'Based in', value: '🇸🇪 Stockholm, SE' },
  ];

  const SKILLS = ['UX Research', 'Interaction Design', 'Design Systems', 'Enterprise UX', 'B2B Products', 'Mentoring', 'Architecture'];

  return (
    <div
      ref={cardRef}
      className={`bio-card transition-all duration-[1200ms] will-change-transform ${visible ? 'opacity-100' : 'opacity-0 scale-[0.92]'}`}
      style={{
        width: 'clamp(320px, 82vw, 1100px)', maxWidth: '94vw',
        background: 'linear-gradient(145deg, #1a1a1a, #111111, #141414)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '18px', position: 'relative', overflow: 'hidden',
        transformStyle: 'preserve-3d', perspective: '1200px',
        cursor: 'grab', userSelect: 'none',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.15), inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      {/* Holographic light canvas */}
      <canvas ref={canvasRef} width={LW} height={LH} aria-hidden
        className="absolute inset-0 w-full h-full pointer-events-none z-[5] mix-blend-screen opacity-70"
        style={{ borderRadius: '18px', imageRendering: 'auto' }} />

      {/* Two-column grid: image | body — collapses on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-[0.42fr_0.58fr]" style={{ gridRow: '1' }}>

        {/* Portrait */}
        <div className="relative overflow-hidden min-h-[220px] md:min-h-[340px] p-3 md:p-4 flex items-center justify-center">
          {imgError ? (
            <div className="w-[180px] h-[180px] md:w-[260px] md:h-[260px] rounded-full flex items-center justify-center text-4xl font-black bg-gradient-to-br from-blue-900 to-slate-900 text-white/40">NR</div>
          ) : (
            <img src="/DP.jpg" alt="Nishant Rai" loading="lazy"
              className="w-[180px] h-[180px] md:w-[260px] md:h-[260px] rounded-full object-cover object-center"
              style={{ border: '3px solid rgba(255,255,255,0.1)' }}
              onError={() => setImgError(true)} />
          )}
        </div>

        {/* Card body */}
        <div className="px-5 py-5 md:py-6 md:pr-7 md:pl-2">
          {/* Title row */}
          <div className="mb-3 md:mb-4 pb-3 md:pb-4 border-b border-white/[0.08]">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[clamp(1.3rem,2.8vw,2.2rem)] font-extrabold tracking-[-0.02em] leading-[1.05] whitespace-nowrap"
                >
                Nishant Rai
              </h2>
              <span className="text-[8px] md:text-[9px] tracking-[0.16em] uppercase text-white/40 font-medium whitespace-nowrap px-2.5 md:px-3 py-1 border border-white/[0.08] rounded-full mt-1 flex-shrink-0">
                Product Design Specialist
              </span>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 mb-3 md:mb-4 pb-3 md:pb-4 border-b border-white/[0.08]">
            {STATS.map(({ label, value }, i) => (
              <div key={label} className={`text-center px-1 ${i < 2 ? 'border-r border-white/[0.08]' : ''}`}>
                <span className="block text-[8px] md:text-[10px] tracking-[0.16em] uppercase text-white/40 font-medium mb-0.5 md:mb-1">{label}</span>
                {label === 'Personality' ? (
                  <span className="block relative h-[18px] md:h-[22px] overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={value}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.35 }}
                        className="absolute inset-0 text-[12px] md:text-[15px] font-bold tracking-[-0.01em]"
                                             >{value}</motion.span>
                    </AnimatePresence>
                  </span>
                ) : (
                  <span className="block text-[12px] md:text-[15px] font-bold tracking-[-0.01em]"
                    >{value}</span>
                )}
              </div>
            ))}
          </div>

          {/* Description */}
          <p className="text-[12px] md:text-[13px] leading-[1.7] md:leading-[1.75] text-[#9a9590] mb-3 md:mb-4"
            style={{ perspective: '600px', transformStyle: 'preserve-3d' }}>
            Product Design Specialist based in Stockholm. Currently working with Ericsson and crafting human and digital experience for B2B enterprise solutions. I also mentor young designers to become the future creative capital of the tech industry.
          </p>

          {/* Skills */}
          <div className="flex gap-1.5 md:gap-2 flex-wrap">
            {SKILLS.map(tag => (
              <span key={tag}
                className="text-[9px] md:text-[10px] tracking-[0.08em] text-white/40 px-2.5 md:px-3.5 py-1 md:py-1.5 border border-white/[0.08] rounded-full transition-all duration-300 hover:border-white/[0.18] hover:text-white/80">
                ★ {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


/* ══════════════════════════════════════════════════════════════════════════════
   EXPERIENCE TIMELINE — central line, alternating cards, parallax years
   ══════════════════════════════════════════════════════════════════════════════ */

const TIMELINE = [
  { number: '01', year: '2026', range: '2025 — 2026', title: '💼 Senior UX Specialist cont.', company: 'Ericsson AB', location: 'Stockholm, SE', desc: 'Immersed myself into learning AI and transforming my creative workflows. Focussed on people management and developed dynamic leadership style.' },
  { number: '02', year: '2025', range: 'June 2025', title: '🤘Sweden Rock Festival', company: null, location: 'Sölvesborg, Sweden', desc: 'Always wanted to experience a metal festival. I experienced bliss with my favorite bands like Korn, Slipknot and Meshuggah.' },
  { number: '03', year: '2023', range: 'August 2022', title: '🇸🇪 Swedish Citizenship', company: null, location: '📍Stockholm, Sweden', desc: 'After 6 years of integration and learning, I became a Swedish citizen.' },
  { number: '04', year: '2023', range: 'May 2023', title: '🏆 Won IF Design Award', company: null, location: '🇩🇪 Berlin, Germany', desc: 'Won IF design award for my work on a project called Ericsson Drone Mobility. A big step in my design career.' },
  { number: '05', year: '2022', range: 'September 2022', title: '💼 Senior Specialist UX', company: 'Ericsson AB', location: 'Stockholm, Sweden', desc: 'Got promoted to senior role with hardcore focus on UX and digital transformation.' },
  { number: '06', year: '2022', range: 'June 2022', title: '🏃First Marathon', company: null, location: '📍Stockholm, Sweden', desc: 'Ran my first marathon with minimal training and made it my life goal to become a consistent runner and run atleast one half marathon every week.' },
  { number: '07', year: '2018', range: 'February 2018', title: '🇸🇪 Relocated to Ericsson Stockholm', company: null, location: '📍Stockholm, Sweden', desc: 'Took a giant leap with an internal mobility to work in the central UX team for Ericsson based in Kista, Stockholm, Sweden.' },
  { number: '08', year: '2017', range: 'May 2017', title: '⛰️ Everest Base Camp', company: null, location: '🇳🇵Mt. Everest, Nepal', desc: 'Did a challenging 8 day to and fro trek to Everest Base Camp in Nepal.' },
  { number: '09', year: '2014', range: 'June 2014', title: '💼 Senior UX Designer', company: 'Ericsson Global India', location: '📍Gurgaon, India', desc: 'Lead a team of 4 UX Designers working on the product called Ericsson Multi Mediation.' },
  { number: '10', year: '2013', range: '2013', title: '💼 UX Designer', company: 'Tata Consultancy Services', location: '📍Mumbai, India', desc: 'Started my professional career as a UX designer. Worked on key internal applications such as Ultimatix, TCS Maitree and HolidayHomes' },
  { number: '11', year: '2012', range: '2012', title: '👨‍🎓Exchange student', company: 'TU Dresden', location: '📍Dresden, Germany', desc: 'Completed a part of my master\'s thesis as a DAAD Exchange student.' },
  { number: '12', year: '2010', range: '2010 — 2012', title: '👨‍🎓Master of Design', company: 'IIT Kanpur', location: '📍Kanpur, India', desc: null },
  { number: '13', year: '2009', range: '2004 — 2009', title: '👨‍🎓Bachelor of Architecture', company: 'NIT Hamirpur', location: '📍Hamirpur, India', desc: null },
];

function TimelineItem({ entry, index, flip }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } }, { threshold: 0.15, rootMargin: '-80px 0px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const yearStyle = {
    opacity: vis ? (hovered ? 0.5 : 0.2) : 0.06,
    transform: `scale(${hovered ? 1.05 : 1})`,
    transition: 'opacity 0.6s cubic-bezier(0.16,1,0.3,1), transform 0.6s cubic-bezier(0.16,1,0.3,1)',
  };

  return (
    <div
      ref={ref}
      className="relative"
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 60px 1fr',
        alignItems: 'start',
        paddingBottom: '5rem',
        opacity: vis ? 1 : 0,
        transform: vis ? 'translateY(0)' : 'translateY(30px)',
        transition: 'opacity 0.8s cubic-bezier(0.16,1,0.3,1), transform 0.8s cubic-bezier(0.16,1,0.3,1)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Full-width horizontal rule */}
      <div className="absolute top-3 -left-[5vw] -right-[5vw] h-px pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.35) 15%, transparent 42%, transparent 58%, rgba(255,255,255,0.35) 85%, transparent 100%)',
          opacity: vis ? (hovered ? 0.3 : 0.15) : 0,
          transition: 'opacity 0.8s cubic-bezier(0.16,1,0.3,1)',
        }} />

      {/* Year column */}
      <div className={`relative ${flip ? 'order-3 text-left' : 'text-right'}`}>
        <span className="absolute text-[10px] tracking-[0.2em] text-white/40 font-medium"
          style={{
            top: '0.3rem',
            opacity: vis ? 0.8 : 0,
            transition: 'opacity 0.6s',
            ...(flip ? { right: 0 } : { left: 0 }),
          }}>
          {entry.number}
        </span>
        <span className="block font-extrabold leading-[0.85] tracking-[-0.05em] text-white select-none"
          style={{
            fontSize: 'clamp(4rem, 10vw, 8rem)',
            ...yearStyle,
          }}>
          {entry.year}
        </span>
      </div>

      {/* Dot column */}
      <div className={`flex justify-center pt-2 relative z-[2] ${flip ? 'order-2' : ''}`}>
        <span className="relative w-3 h-3 rounded-full border-2 transition-all duration-500"
          style={{
            borderColor: vis ? (hovered ? '#e8e4de' : '#918a84') : 'rgba(255,255,255,0.08)',
            background: vis ? (hovered ? '#e8e4de' : '#918a84') : '#0c0c0c',
            boxShadow: vis ? (hovered ? '0 0 24px rgba(255,255,255,0.25)' : '0 0 16px rgba(255,255,255,0.15)') : 'none',
          }}>
          {/* Ring pulse */}
          <span className="absolute top-1/2 left-1/2 w-7 h-7 rounded-full border border-white/40 transition-all duration-600"
            style={{
              transform: `translate(-50%, -50%) scale(${vis ? (hovered ? 1.5 : 1) : 0})`,
              opacity: vis ? (hovered ? 0.7 : 0.5) : 0,
            }} />
        </span>
      </div>

      {/* Card column */}
      <div className={`${flip ? 'order-1 text-right' : ''}`}
        style={flip ? { display: 'flex', justifyContent: 'flex-end' } : {}}>
        <div className="max-w-[420px] px-6 pt-6 pb-8 rounded-[18px] relative transition-all duration-400"
          style={{
            background: '#151515',
            border: '1px solid rgba(255,255,255,0.08)',
            borderColor: hovered ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
            boxShadow: hovered ? '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06), 0 0 30px rgba(255,255,255,0.03)' : 'none',
            textAlign: 'left',
          }}>
          {/* Top glow line */}
          <div className="absolute top-0 left-0 w-full h-[2px] transition-opacity duration-500 rounded-t-[18px]"
            style={{
              background: 'linear-gradient(90deg, transparent, #918a84, transparent)',
              opacity: vis ? (hovered ? 1 : 0.7) : 0,
            }} />
          <span className="block text-[10px] leading-[1.6] tracking-[0.18em] uppercase text-white/40 font-medium mb-3">{entry.range}</span>
          <h3 className="text-[clamp(1rem,1.15vw,1.15rem)] font-bold leading-[1.8] mb-1 pb-0.5 transition-colors duration-300"
            style={{ color: hovered ? '#e8e4de' : 'rgba(232,228,222,0.8)' }}>
            {entry.title}
          </h3>
          {(entry.company || entry.location) && (
            <span className="block text-[10px] leading-[1.6] tracking-[0.05em] text-white/40 mb-3">
              {entry.company}{entry.company && entry.location && <br />}{entry.location}
            </span>
          )}
          {entry.desc && <p className="text-[13px] leading-[1.65] text-[#9a9590]">{entry.desc}</p>}
        </div>
      </div>
    </div>
  );
}

function ExperienceTimeline() {
  const sectionRef = useRef(null);
  const [lineFill, setLineFill] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = r.top - vh * 0.5;
      const end = r.bottom - vh;
      const total = end - start;
      if (total > 0) setLineFill(Math.max(0, Math.min(100, (-start / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section ref={sectionRef} className="relative mx-auto overflow-visible"
      style={{ maxWidth: '1400px', padding: '10rem 2rem' }}>

      {/* Heading with flanking lines */}
      <div className="relative text-center mb-40">
        <h2 className="text-[clamp(1.25rem,1.8vw,1.75rem)] font-bold uppercase tracking-[-0.01em] inline-block"
          >
          Experience & Key Moments
        </h2>
        <span className="absolute top-1/2 h-px opacity-40"
          style={{ right: 'calc(50% + 6em)', width: 'clamp(40px, 10vw, 120px)', background: 'linear-gradient(90deg, transparent, #918a84)', transform: 'rotate(180deg)' }} />
        <span className="absolute top-1/2 h-px opacity-40"
          style={{ left: 'calc(50% + 6em)', width: 'clamp(40px, 10vw, 120px)', background: 'linear-gradient(90deg, transparent, #918a84)' }} />
      </div>

      {/* Central line */}
      <div className="absolute left-1/2 top-0 w-px h-full -translate-x-1/2 z-0"
        style={{ background: 'rgba(255,255,255,0.08)' }}>
        <div className="w-full transition-[height] duration-150 ease-linear"
          style={{
            height: `${lineFill}%`,
            background: 'linear-gradient(to bottom, #918a84, #e8e4de)',
            boxShadow: '0 0 12px rgba(255,255,255,0.06)',
          }} />
      </div>

      {/* Timeline items */}
      {TIMELINE.map((entry, i) => (
        <TimelineItem key={entry.number} entry={entry} index={i} flip={i % 2 === 1} />
      ))}
    </section>
  );
}


/* ══════════════════════════════════════════════════════════════════════════════
   SCROLL HINT
   ══════════════════════════════════════════════════════════════════════════════ */

function ScrollHint() {
  return (
    <div className="flex flex-col items-center gap-3 mt-10 animate-[scrollPulse_2.4s_ease-in-out_infinite]">
      <span className="text-[10px] tracking-[0.25em] uppercase text-white/50 font-medium">Scroll</span>
      <span className="w-px h-12" style={{ background: 'linear-gradient(to bottom, rgba(232,228,222,0.5), transparent)' }} />
    </div>
  );
}


/* ══════════════════════════════════════════════════════════════════════════════
   FOOTER
   ══════════════════════════════════════════════════════════════════════════════ */

function Footer() {
  const links = [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rainishant/' },
    { label: 'GitHub', href: 'https://github.com/nishantrai1985' },
  ];
  return (
    <footer className="border-t border-white/[0.06] px-8 py-8">
      <div className="max-w-[1400px] mx-auto flex justify-between items-center">
        <span className="text-[11px] tracking-[0.12em] text-white/25 font-medium">© 2026 Nishant Rai</span>
        <div className="flex gap-6">
          {links.map(({ label, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer"
              className="text-[11px] tracking-[0.12em] text-white/25 hover:text-white/60 transition-colors duration-300 font-medium">{label}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}


/* ══════════════════════════════════════════════════════════════════════════════
   JOURNEY PAGE — MAIN EXPORT
   ══════════════════════════════════════════════════════════════════════════════ */

export default function Journey() {
  const [ready, setReady] = useState(false);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const smx = useSpring(mx, { damping: 28, stiffness: 55 });
  const smy = useSpring(my, { damping: 28, stiffness: 55 });
  const glow = useMotionTemplate`radial-gradient(520px circle at ${smx}px ${smy}px, rgba(255,255,255,0.025), transparent 70%)`;

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 80);
    const h = (e) => { mx.set(e.clientX); my.set(e.clientY); };
    window.addEventListener('mousemove', h, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener('mousemove', h); };
  }, []);

  return (
    <div className="bg-[#0c0c0c] text-[#e8e4de] antialiased min-h-screen">
      <Cursor />
      <Grain />
      <ParticleField />
      <motion.div className="fixed inset-0 pointer-events-none z-[2]" style={{ background: glow }} />

      {/* ── Nav — mescubook style ── */}
      <motion.nav
        initial={{ opacity: 0, y: -10 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, delay: 0.2, ease: SILK }}
        className="absolute top-0 left-0 right-0 z-50 px-8 sm:px-12 lg:px-16 flex justify-between items-center"
        style={{ height: '70px' }}
      >
        <a href="/" data-hover
          className="group inline-flex items-center gap-3">
          <span className="relative flex items-center justify-center w-7 h-7 rounded-full border border-white/15 group-hover:border-white/50 transition-all duration-300 overflow-hidden">
            <ArrowUpLeft size={12} className="text-white/35 group-hover:text-white/80 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
          </span>
          <span className="text-[13px] font-medium tracking-[0.12em] uppercase text-white/40 group-hover:text-white/90 transition-colors duration-300">
            Back
          </span>
        </a>
        <div className="flex items-center gap-0">
          {[
            { label: 'About', href: '/#about', active: true },
            { label: 'Work', href: '/#work' },
            { label: 'Blog', href: '/#blog' },
            { label: 'Contact', href: '/#contact' },
          ].map(({ label, href, active }, i) => (
            <React.Fragment key={label}>
              {i > 0 && (
                <span className="text-[13px] text-white/20 mx-2 select-none" aria-hidden>/</span>
              )}
              <a href={href} data-hover
                className={`text-[13px] font-medium tracking-wide transition-colors duration-300 ${
                  active
                    ? 'text-white/90'
                    : 'text-white/40 hover:text-white/80'
                }`}>
                {label}
              </a>
            </React.Fragment>
          ))}
        </div>
      </motion.nav>

      {/* ── Bio Section — full viewport with 3D card ── */}
      <section className="relative flex flex-col justify-center items-center px-8 pb-8"
        style={{ minHeight: '100vh', minHeight: '100dvh', paddingTop: 'calc(70px + 2rem)', perspective: '1200px' }}>
        <DecoHabillage ready={ready} />
        <BioCard ready={ready} />
        <ScrollHint />
      </section>

      {/* ── Experience Timeline ── */}
      <ExperienceTimeline />

      {/* ── Footer ── */}
      <Footer />
    </div>
  );
}
