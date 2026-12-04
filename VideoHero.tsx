/*
 * VIDEO HERO — Sure-Fix Remodeling
 *
 * Standard full-screen background video hero: autoplays muted, loops,
 * plays inline on mobile. Headline + CTAs sit on top of the footage.
 * Users with prefers-reduced-motion get the static poster instead.
 */

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { useLeadStepper } from '@/contexts/LeadStepperContext';
import { BUSINESS } from '@/lib/constants';
import PhoneLink from '@/components/PhoneLink';

// ── Config ─────────────────────────────────────────────────────────
const VIDEO_SRC          = '/videos/hero.mp4';
const VIDEO_SRC_MOBILE   = '/videos/hero-mobile.mp4';
const VIDEO_POSTER       = '/videos/hero-poster.jpg';
const VIDEO_MOBILE_MEDIA = '(max-width: 1023px)';

const SERIF = '"Cormorant Garamond", Georgia, serif';
const SANS = '"Figtree", system-ui, sans-serif';
const CTA_BLUE = '#394696';
// ───────────────────────────────────────────────────────────────────

function pickHeroSrc(): string {
  if (typeof window === 'undefined') return VIDEO_SRC_MOBILE;
  const mobile = window.matchMedia(VIDEO_MOBILE_MEDIA).matches;
  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  const slowNet =
    Boolean(conn?.saveData) || conn?.effectiveType === '2g' || conn?.effectiveType === '3g';
  return mobile || slowNet ? VIDEO_SRC_MOBILE : VIDEO_SRC;
}

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

export default function VideoHero() {
  const { openStepper } = useLeadStepper();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc] = useState(pickHeroSrc);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const cb = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
  }, []);

  // Some browsers ignore the autoPlay attribute after client-side navigation — nudge it.
  useEffect(() => {
    if (reducedMotion) return;
    videoRef.current?.play().catch(() => { /* autoplay blocked — poster stays visible */ });
  }, [reducedMotion, videoSrc]);

  return (
    <section
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-[#0d1117] isolate"
      aria-label="Sure-Fix Remodeling"
    >
      {/* ── Video ──────────────────────────────────────────────── */}
      {reducedMotion ? (
        <img
          src={VIDEO_POSTER}
          alt="Sure-Fix Remodeling showroom"
          className="absolute inset-0 h-full w-full object-cover object-center"
          fetchPriority="high"
        />
      ) : (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={VIDEO_POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}

      {/* Veils for text legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(13,17,23,0.35) 0%, transparent 28%, transparent 50%, rgba(13,17,23,0.6) 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 72% 96% at 50% 48%, transparent 62%, rgba(0,0,0,0.28) 100%)' }}
      />

      {/* ── Content ────────────────────────────────────────────── */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-4 pb-[max(2.5rem,env(safe-area-inset-bottom,0px))] min-[400px]:px-8 sm:pb-16">
        <div className="flex w-full max-w-xl flex-col items-center text-center">
          <motion.h1
            {...fadeUp(0.3)}
            className="text-white tracking-tight"
            style={{
              fontFamily: SERIF,
              fontWeight: 300,
              fontSize: 'clamp(2rem, 5.4vw, 3.75rem)',
              lineHeight: 1.06,
              letterSpacing: '-0.02em',
            }}
          >
            <span className="block font-light not-italic">Step</span>
            <span className="block font-normal mt-1.5 italic">inside.</span>
          </motion.h1>
          <motion.p
            {...fadeUp(0.5)}
            className="mt-4 max-w-[22rem] text-white/75 font-light min-[400px]:mt-5"
            style={{ fontFamily: SANS, fontSize: 'clamp(0.85rem, 1.1vw, 0.95rem)', letterSpacing: '0.04em', lineHeight: 1.65 }}
          >
            Designed, built, and finished under one roof — with an in-house materials showroom in Easton.
          </motion.p>
        </div>

        <motion.div
          {...fadeUp(0.7)}
          className="mt-6 flex w-full max-w-sm flex-col items-center justify-center gap-4 min-[400px]:max-w-none min-[400px]:flex-row min-[400px]:gap-6 sm:mt-8"
        >
          <button
            type="button"
            onClick={() => openStepper()}
            className="min-h-[48px] w-full min-[400px]:w-auto rounded-full px-9 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white shadow-lg shadow-black/25 transition-[filter] duration-300 hover:brightness-[1.06] [-webkit-tap-highlight-color:transparent]"
            style={{ fontFamily: SANS, background: CTA_BLUE, border: 'none' }}
          >
            Begin your remodel
          </button>
          <PhoneLink
            className="flex min-h-[48px] min-w-[44px] items-center justify-center text-[11px] uppercase tracking-[0.14em] text-white/80 transition-colors hover:text-white min-[400px]:inline-flex"
            style={{ fontFamily: SANS, fontWeight: 500 }}
          >
            <span className="inline-flex items-center gap-2">
              <Phone size={13} strokeWidth={1.5} />
              {BUSINESS.phone}
            </span>
          </PhoneLink>
        </motion.div>
      </div>
    </section>
  );
}
