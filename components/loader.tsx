'use client';

import * as React from 'react';
import { loading } from '@/lib/loading';

// Shown until the hero scene has loaded. If it takes longer than this, the page opens anyway.
const GIVE_UP_MS = 15000;
const SCROLL_KEYS = [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'];

/** A plain 0 to 100 bar over the page while the hero loads. */
export function Loader() {
  const [gone, setGone] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const numberRef = React.useRef<HTMLSpanElement>(null);
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Scrolling under the cover would open the page somewhere in the middle.
    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => SCROLL_KEYS.includes(e.key) && e.preventDefault();
    window.addEventListener('wheel', block, { passive: false });
    window.addEventListener('touchmove', block, { passive: false });
    window.addEventListener('keydown', blockKeys);
    loading.block(true);
    const unblock = () => {
      window.removeEventListener('wheel', block);
      window.removeEventListener('touchmove', block);
      window.removeEventListener('keydown', blockKeys);
      loading.block(false);
    };

    const giveUp = window.setTimeout(() => loading.finish(), GIVE_UP_MS);
    const start = performance.now();
    let last = start;
    let shown = 0;
    let finishedAt = 0;
    let frame = 0;
    let fade = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const { progress, done } = loading.get();
      // The first stretch covers the page's own code arriving, before the hero can report anything.
      const floor = Math.min(0.12, ((now - start) / 1500) * 0.12);
      const target = done ? 1 : Math.max(progress, floor);
      // Eases toward the target. Once everything has loaded it runs on to 100 quickly.
      shown += (target - shown) * (1 - Math.exp(-dt * (done ? 12 : 5)));
      if (done && 1 - shown < 0.004) shown = 1;

      const value = String(Math.round(shown * 100));
      if (numberRef.current && numberRef.current.textContent !== value) {
        numberRef.current.textContent = value;
        root.setAttribute('aria-valuenow', value);
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown})`;

      if (shown === 1) {
        finishedAt ||= now;
        // A short pause on 100, so the number is read before it fades.
        if (now - finishedAt > 250) {
          root.style.opacity = '0';
          unblock();
          fade = window.setTimeout(() => setGone(true), 500);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(giveUp);
      window.clearTimeout(fade);
      unblock();
    };
  }, []);

  if (gone) return null;

  return (
    <>
      <div
        ref={rootRef}
        id="page-loader"
        role="progressbar"
        aria-label="Loading"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black text-white transition-opacity duration-500 ease-out"
      >
        <div className="w-[min(56vw,240px)]">
          <div className="flex items-baseline justify-between text-xs text-white/50">
            <span>Loading</span>
            <span className="tabular text-white">
              <span ref={numberRef}>0</span>%
            </span>
          </div>
          <div className="mt-3 h-px w-full bg-white/15">
            <div ref={barRef} className="h-full w-full origin-left bg-white" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>
      </div>
      {/* Without JavaScript nothing would ever lift the cover. */}
      <noscript>
        <style>{'#page-loader{display:none}'}</style>
      </noscript>
    </>
  );
}
