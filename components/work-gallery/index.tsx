'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Lock } from 'lucide-react';
import { projects, type Project } from '@/lib/content';
import { Work } from '@/components/work';

// Scroll distance per project, and the hold before the first and after the last.
const STEP_SVH = 120;
const HOLD_SVH = 15;

// How each card shows its picture: a screenshot fills the card, a logo sits on a tinted panel.
type Art = { fit: 'cover' | 'logo'; bg: string; blend?: boolean };
const ART: Record<string, Art> = {
  modulus: { fit: 'logo', bg: '#eaf2f3', blend: true },
  'new-wings': { fit: 'cover', bg: '#1b1410' },
  sphere: { fit: 'cover', bg: '#050506' },
  manvasam: { fit: 'logo', bg: '#edf4e8' },
  confidential: { fit: 'logo', bg: '#141518' },
};
const artFor = (p: Project): Art => ART[p.slug] ?? { fit: 'logo', bg: p.bgc };

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smoother = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

function CardMedia({ project }: { project: Project }) {
  const art = artFor(project);

  if (!project.image) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/80">
        <Lock size={28} strokeWidth={1.5} />
        <span className="text-xs uppercase tracking-[0.25em]">Under NDA</span>
      </div>
    );
  }

  if (art.fit === 'cover') {
    return (
      // Wider than the card so it can drift as the card slides, which gives the row some depth.
      <div className="work-card-parallax absolute inset-y-0 -left-[6%] -right-[6%]">
        <Image
          src={project.image}
          alt=""
          fill
          sizes="(min-width: 768px) 80vw, 95vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-[22%] md:inset-x-[28%] md:inset-y-[24%]">
      <Image
        src={project.image}
        alt=""
        fill
        sizes="(min-width: 768px) 40vw, 60vw"
        className={`object-contain ${art.blend ? 'mix-blend-multiply' : ''}`}
      />
    </div>
  );
}

export function WorkGallery() {
  const items = React.useMemo(() => projects.filter((p) => p.featured), []);
  const n = items.length;

  const [fallback, setFallback] = React.useState(false);
  const [active, setActive] = React.useState(0);

  const sectionRef = React.useRef<HTMLElement>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const targetRef = React.useRef(0);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setFallback(true);
  }, []);

  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section || fallback) return;

    let current = targetRef.current;
    let step = 0;
    let frame = 0;
    let last = performance.now();
    let running = false;

    const measure = () => {
      const card = cardRefs.current[0];
      if (!card) return;
      // Side cards shrink, so they can sit a little closer and still peek in from the edges.
      step = card.offsetWidth * 0.93 + Math.max(20, window.innerWidth * 0.035);
    };

    const readScroll = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const span = rect.height - vh;
      const hold = (HOLD_SVH / 100) * vh;
      const scrolled = clamp(-rect.top, 0, span);
      const raw = clamp((scrolled - hold) / Math.max(1, span - hold * 2)) * (n - 1);
      const base = Math.min(Math.floor(raw), Math.max(0, n - 2));
      // Whole numbers dwell, so each project rests in the middle while scrolling stays native.
      targetRef.current = base + smoother(0.2, 0.8, raw - base);
      setActive(Math.round(targetRef.current));
    };

    const paint = () => {
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const d = i - current;
        const a = Math.abs(d);
        const scale = 1 - Math.min(a, 1) * 0.14;
        card.style.transform = `translate3d(calc(-50% + ${d * step}px), -50%, 0) scale(${scale})`;
        card.style.opacity = String(clamp(1 - (a - 1) * 0.9, 0, 1));
        card.style.zIndex = String(10 - Math.round(a));
        card.style.setProperty('--d', d.toFixed(4));
        card.style.setProperty('--t', String(clamp(1 - a * 1.6)));
      });
    };

    // Eases toward the scroll position, then stops once it has caught up.
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      current += (targetRef.current - current) * (1 - Math.exp(-dt * 11));
      if (Math.abs(targetRef.current - current) < 0.0005) current = targetRef.current;
      paint();
      if (current !== targetRef.current) frame = requestAnimationFrame(tick);
      else running = false;
    };
    const wake = () => {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      readScroll();
      wake();
    };
    const onResize = () => {
      measure();
      readScroll();
      paint();
    };

    measure();
    readScroll();
    current = targetRef.current;
    paint();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [fallback, n]);

  const goTo = React.useCallback(
    (index: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const hold = (HOLD_SVH / 100) * vh;
      const span = rect.height - vh;
      const top = window.scrollY + rect.top + hold + (index / Math.max(1, n - 1)) * (span - hold * 2);
      window.scrollTo({ top, behavior: 'smooth' });
    },
    [n],
  );

  const onCardClick = (index: number) => {
    if (index !== Math.round(targetRef.current)) {
      goTo(index);
      return;
    }
    const href = items[index]?.href;
    if (href) window.open(href, '_blank', 'noopener,noreferrer');
  };

  if (fallback) return <Work />;

  const project = items[active];

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="relative bg-[var(--bg)]"
      style={{ height: `calc(100svh + ${(n - 1) * STEP_SVH + HOLD_SVH * 2}svh)` }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col overflow-hidden">
        <div className="pt-20 sm:pt-24 [@media(max-height:480px)]:pt-16">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)] sm:px-6 md:px-10">
            <h2 id="work-heading" className="work-eyebrow">
              Selected work
            </h2>
            <span className="tabular ml-auto text-[var(--fg)]" aria-hidden>
              {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* The visual carousel. The list further down carries the same content for keyboards and screen readers. */}
        <div className="relative flex-1" aria-hidden>
          {items.map((p, i) => {
            const art = artFor(p);
            return (
              <div
                key={p.slug}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                onClick={() => onCardClick(i)}
                className="work-card absolute left-1/2 top-1/2 cursor-pointer will-change-transform"
                style={{ transform: `translate3d(-50%, -50%, 0)`, opacity: i === 0 ? 1 : 0 }}
              >
                <div
                  className="work-card-media relative w-full overflow-hidden rounded-[1.25rem] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] md:rounded-[1.75rem]"
                  style={{ backgroundColor: art.bg }}
                >
                  <CardMedia project={p} />
                  {p.highlight && (
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-[#121212] backdrop-blur md:left-5 md:top-5 md:text-xs">
                      {p.highlight}
                    </span>
                  )}
                </div>
                <div className="work-card-text mt-4 flex flex-col gap-1 md:mt-5 lg:flex-row lg:items-baseline lg:justify-between lg:gap-6">
                  <div className="font-display text-2xl leading-tight text-[var(--fg)] md:text-4xl lg:shrink-0">{p.title}</div>
                  <div className="text-xs text-[var(--fg-muted)] md:text-sm lg:text-right">
                    {[p.category, p.location, p.year].filter(Boolean).join(' / ')}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pb-6 pt-4 sm:pb-8 md:pb-10 [@media(max-height:480px)]:pb-3 [@media(max-height:480px)]:pt-2" aria-hidden>
          {/* The catalog link sits last, so it stays put when a project has no link of its own. */}
          <div className="mx-auto flex max-w-[1400px] items-center justify-center gap-2 whitespace-nowrap px-4 min-[360px]:gap-4 sm:gap-6 sm:px-6 md:justify-end md:px-10">
            {project.href && (
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--fg)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--bg)] transition-transform hover:-translate-y-0.5 min-[360px]:px-5 min-[360px]:text-sm"
              >
                View Project
                {/* Under 360px both buttons only fit on one line without the arrow. */}
                <ArrowUpRight size={15} strokeWidth={1.75} className="hidden transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 min-[360px]:block" />
              </a>
            )}
            <Link
              href="/projects"
              tabIndex={-1}
              className="rounded-full border border-[var(--border)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--fg)] transition-transform hover:-translate-y-0.5 min-[360px]:px-5 min-[360px]:text-sm"
            >
              View Full Catalog
            </Link>
          </div>
        </div>

        {/* The real content for keyboards, screen readers and crawlers. Focus moves the carousel. */}
        <ul>
          {items.map((p, i) => (
            <li key={p.slug}>
              {p.href ? (
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onFocus={() => goTo(i)}
                  className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-20 focus:z-20 focus:rounded-full focus:bg-[var(--fg)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--bg)]"
                >
                  {p.title}: {p.category}, {p.location}. {p.impact}
                </a>
              ) : (
                <span className="sr-only">
                  {p.title}: {p.category}, {p.location}. {p.impact}
                </span>
              )}
            </li>
          ))}
          <li>
            <Link
              href="/projects"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-20 focus:z-20 focus:rounded-full focus:bg-[var(--fg)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--bg)]"
            >
              View Full Catalog
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
