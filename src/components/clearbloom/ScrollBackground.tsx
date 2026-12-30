'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const POSTER = '/clearbloom/hero-underwater-poster.jpg';
const LOOP = '/clearbloom/hero-underwater-loop.mp4';

export default function ScrollBackground() {
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [usePoster, setUsePoster] = useState(false);

  useEffect(() => {
    const root = document.documentElement;

    function setScrollVars() {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / max));
      root.style.setProperty('--cb-scroll', progress.toFixed(4));
      root.style.setProperty('--cb-scroll-y', `${window.scrollY}px`);
    }

    setScrollVars();
    window.addEventListener('scroll', setScrollVars, { passive: true });
    window.addEventListener('resize', setScrollVars);
    return () => {
      window.removeEventListener('scroll', setScrollVars);
      window.removeEventListener('resize', setScrollVars);
      root.style.removeProperty('--cb-scroll');
      root.style.removeProperty('--cb-scroll-y');
    };
  }, []);

  useEffect(() => {
    if (reduced) return;
    const video = videoRef.current;
    if (!video) return;
    const play = video.play();
    if (play) {
      play.catch(() => setUsePoster(true));
    }
  }, [reduced]);

  return (
    <div className="cb-scroll-bg" aria-hidden="true">
      {reduced || usePoster ? (
        <Image src={POSTER} alt="" fill priority sizes="100vw" />
      ) : (
        <video
          ref={videoRef}
          muted
          autoPlay
          loop
          playsInline
          preload="metadata"
          poster={POSTER}
          onError={() => setUsePoster(true)}
        >
          <source src={LOOP} type="video/mp4" />
        </video>
      )}
      <div className="cb-scroll-bg-grade" />
    </div>
  );
}
