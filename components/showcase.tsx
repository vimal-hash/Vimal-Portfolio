'use client';

import * as React from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Download } from 'lucide-react';
import { DefaultLoadingManager, type DirectionalLight } from 'three';

import { Portfolio3 } from '@/components/Portfolio3';
import CameraRig from '@/components/CameraRig';
import { hasWebGL2, WebGLBoundary } from '@/components/webgl-boundary';
import { hero } from '@/lib/content';
import { loading } from '@/lib/loading';

const ease = [0.16, 1, 0.3, 1] as const;
const SCENE_BG = '#000000';
// On desktop the headline waits for the intro's lights to come up.
const DESKTOP_TEXT_DELAY_MS = 4200;
// Most device pixels the scene may draw per frame. Past this a sharper picture isn't worth the frame time.
const PIXEL_BUDGET = { lite: 1.0e6, full: 3.6e6 };
const TEXT_SHADOW = '0 1px 2px rgba(0,0,0,0.9), 0 2px 16px rgba(0,0,0,0.7), 0 4px 40px rgba(0,0,0,0.5)';

// Phones get the light version: a smaller model, one cheap shader, no shadows and no post-processing.
const detectLite = () => window.innerWidth < 768 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

function pickDpr(lite: boolean, quality: number) {
  const device = window.devicePixelRatio || 1;
  const fit = Math.sqrt((lite ? PIXEL_BUDGET.lite : PIXEL_BUDGET.full) / (window.innerWidth * window.innerHeight));
  const dpr = Math.min(device, lite ? 2 : 1.75, fit);
  return Math.max(Math.min(device, lite ? 0.85 : 1), dpr * quality);
}

export default function Showcase() {
  const [mounted, setMounted] = React.useState(false);
  const [lite, setLite] = React.useState(false);
  const [noScene, setNoScene] = React.useState(false);
  const [sceneReady, setSceneReady] = React.useState(false);
  const [introDone, setIntroDone] = React.useState(false);
  const [showText, setShowText] = React.useState(false);
  const [inView, setInView] = React.useState(true);
  const [still, setStill] = React.useState(false);
  const [quality, setQuality] = React.useState(1);
  const [dpr, setDpr] = React.useState(1);
  const [viewport, setViewport] = React.useState(0);
  const dirLightRef = React.useRef<DirectionalLight>(null);
  const rootRef = React.useRef<HTMLDivElement>(null!);

  // Nothing draws while the hero is off screen, so it can't compete with scrolling further down.
  React.useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '200px 0px' });
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!hasWebGL2()) {
      setNoScene(true);
      setShowText(true);
      loading.finish();
      return;
    }

    // Every model, texture and decoder goes through three's default loading manager.
    const manager = DefaultLoadingManager;
    const previous = manager.onProgress;
    manager.onProgress = (_url, loaded, total) => loading.report(0.15 + 0.8 * (loaded / Math.max(total, 1)));

    const update = () => {
      setLite(detectLite());
      setViewport((v) => v + 1);
    };
    setLite(detectLite());
    setDpr(pickDpr(detectLite(), 1));
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setMounted(true);
    window.addEventListener('resize', update);
    return () => {
      manager.onProgress = previous;
      window.removeEventListener('resize', update);
    };
  }, []);

  React.useEffect(() => {
    if (mounted) setDpr(pickDpr(lite, quality));
  }, [mounted, lite, quality, viewport]);

  // Phones show the text straight away, under the loader. Desktop waits for the intro.
  React.useEffect(() => {
    if (!sceneReady) return;
    if (lite) {
      setShowText(true);
      return;
    }
    const timer = setTimeout(() => setShowText(true), DESKTOP_TEXT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [sceneReady, lite]);

  // The scene doesn't move, so its shadow map is drawn once.
  React.useEffect(() => {
    const light = dirLightRef.current;
    if (!light || !sceneReady) return;
    light.shadow.autoUpdate = false;
    light.shadow.needsUpdate = true;
  }, [sceneReady, lite]);

  const onReady = React.useCallback(() => {
    setSceneReady(true);
    loading.finish();
  }, []);
  const onIntroDone = React.useCallback(() => setIntroDone(true), []);
  const onSceneError = React.useCallback(() => {
    setNoScene(true);
    setShowText(true);
    loading.finish();
  }, []);

  // Phones drift unless the visitor has asked for less motion, in which case they draw only on change.
  const frameloop = !inView ? 'never' : lite && still ? 'demand' : 'always';

  return (
    <div ref={rootRef} className="relative h-[100svh] w-full overflow-hidden" style={{ background: SCENE_BG }}>
      {/* For phones while the scene arrives, and for browsers that can't draw it at all. */}
      {(lite || noScene) && (
        <picture>
          <source media="(min-width: 768px)" srcSet="/hero-poster-wide.jpg" />
          <img
            src="/hero-poster-phone.jpg"
            alt=""
            aria-hidden
            decoding="async"
            className="pointer-events-none absolute inset-0 z-[5] h-full w-full object-cover transition-opacity duration-700 ease-out"
            style={{ opacity: sceneReady && !noScene ? 0 : 1 }}
          />
        </picture>
      )}

      {/* Keeps the text readable when the scene's bright lights pass behind it. */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        aria-hidden
        style={{
          background:
            'linear-gradient(to right, rgba(0, 0, 0, 0.23) 0%, rgba(0, 0, 0, 0.17) 20%, rgba(0, 0, 0, 0) 45%, transparent 60%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/2"
        aria-hidden
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)' }}
      />

      <AnimatePresence>
        {showText && (
          <motion.div
            key="hero-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease }}
            className="pointer-events-none absolute inset-0 z-20 flex items-end"
          >
            <div className="mx-auto w-full max-w-[1400px] px-5 pb-14 sm:px-6 md:px-10 md:pb-28 [@media(max-height:480px)]:pb-6">
              <div className="pointer-events-auto max-w-xl">
                <motion.h1
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, ease, delay: 0.35 }}
                  className="text-balance font-sans text-[clamp(2.5rem,6.5vw,5rem)] font-semibold leading-[1.02] tracking-tight text-white [@media(max-height:480px)]:text-[2rem]"
                  style={{ textShadow: TEXT_SHADOW }}
                >
                  {hero.headline.line1}{' '}
                  <span className="font-display font-normal text-white/80">{hero.headline.line1Italic}</span>
                  <br />
                  {hero.headline.line2}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease, delay: 0.55 }}
                  className="mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-white/85 sm:mt-5 sm:text-base [@media(max-height:480px)]:mt-2 [@media(max-height:480px)]:text-sm"
                  style={{ textShadow: '0 1px 2px rgba(0,0,0,0.9), 0 2px 12px rgba(0,0,0,0.6)' }}
                >
                  {hero.subhead}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease, delay: 0.75 }}
                  className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7 [@media(max-height:480px)]:mt-3"
                >
                  <a
                    href={hero.primaryCta.href}
                    className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-white/20"
                  >
                    {hero.primaryCta.label}
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.75}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                  <a
                    href={hero.secondaryCta.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/30 px-5 py-3 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white/10 md:backdrop-blur-sm"
                  >
                    {hero.secondaryCta.label}
                    <Download size={14} strokeWidth={1.75} />
                  </a>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease, delay: 1.5 }}
            className="pointer-events-none absolute bottom-5 left-1/2 z-20 -translate-x-1/2 text-[10px] uppercase tracking-[0.25em] text-white/60 lg:bottom-8 [@media(max-height:480px)]:hidden"
          >
            <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
              Scroll ↓
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {mounted && !noScene && (
        <WebGLBoundary onError={onSceneError}>
          <Canvas
            shadows={!lite}
            camera={{ fov: 50, near: 0.1, far: 2000, position: [-4, 3, -9] }}
            className="!h-full !w-full"
            dpr={dpr}
            gl={{
              // Desktop draws through the effect composer, which does its own antialiasing.
              antialias: lite,
              powerPreference: 'high-performance',
              alpha: false,
              stencil: false,
            }}
            frameloop={frameloop}
          >
            {/* A device that can't keep up trades sharpness for frame rate, down to a limit that still looks clean. */}
            <PerformanceMonitor flipflops={2} onDecline={() => setQuality((q) => Math.max(0.6, q - 0.15))} />
            <ambientLight color="#ffffff" />

            {!lite && (
              <directionalLight
                ref={dirLightRef}
                position={[-20, 10, 0]}
                intensity={0.5}
                castShadow
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
                shadow-camera-near={1}
                shadow-camera-far={10}
                color="#ffffff"
              />
            )}
            <color args={[SCENE_BG]} attach="background" />

            <React.Suspense fallback={null}>
              <Portfolio3 isMobile={lite} onReady={onReady} onAnimationComplete={onIntroDone} />
            </React.Suspense>

            {!lite && (
              <EffectComposer multisampling={4}>
                <Bloom luminanceThreshold={0.1} intensity={0.005} mipmapBlur />
                <ToneMapping />
              </EffectComposer>
            )}

            <CameraRig active={introDone} drift={lite && !still} />
          </Canvas>
        </WebGLBoundary>
      )}
    </div>
  );
}
