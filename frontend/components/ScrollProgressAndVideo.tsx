'use client';

import { useEffect, useRef } from 'react';

export function ScrollProgressAndVideo() {
  const progressRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const scrollProgressBar = progressRef.current;

    function updateScrollProgress() {
      if (!scrollProgressBar) return;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      scrollProgressBar.style.width = `${pct}%`;
    }

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();

    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
    };
  }, []);

  useEffect(() => {
    const bgVideo = videoRef.current;
    const wrap = wrapRef.current;
    if (!bgVideo) return;

    let videoDuration = 0;
    let targetTime = 0;
    let currentTime = 0;
    let rafId: number | null = null;
    let isReady = false;

    const LERP_FACTOR = 0.12;
    const SEEK_EPSILON = 0.001;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const EFFECTIVE_LERP = prefersReducedMotion ? 1.0 : LERP_FACTOR;

    function getScrollProgress() {
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      return maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;
    }

    function seekToProgress(progress: number) {
      if (!isReady) return;
      targetTime = progress * videoDuration;
    }

    function rafLoop() {
      if (!bgVideo) return;
      const diff = targetTime - currentTime;

      if (Math.abs(diff) < SEEK_EPSILON) {
        if (bgVideo.currentTime !== targetTime) {
          bgVideo.currentTime = targetTime;
        }
        currentTime = targetTime;
        rafId = null;
        return;
      }

      currentTime += diff * EFFECTIVE_LERP;
      currentTime = Math.min(Math.max(currentTime, 0), videoDuration);
      bgVideo.currentTime = currentTime;
      rafId = requestAnimationFrame(rafLoop);
    }

    function startRAF() {
      if (!rafId) {
        rafId = requestAnimationFrame(rafLoop);
      }
    }

    function onScrollVideo() {
      if (!isReady) return;
      seekToProgress(getScrollProgress());
      startRAF();
    }

    function onMetadataLoaded() {
      if (!bgVideo) return;
      videoDuration = bgVideo.duration;
      isReady = true;
      bgVideo.currentTime = 0;
      currentTime = 0;
      targetTime = 0;

      const initialProgress = getScrollProgress();
      if (initialProgress > 0) {
        seekToProgress(initialProgress);
        startRAF();
      }
    }

    function onVideoError() {
      if (wrap && bgVideo) {
        bgVideo.style.display = 'none';
        wrap.style.backgroundImage = "url('/assets/images/about/about-1.jpg')";
        wrap.style.backgroundSize = 'cover';
        wrap.style.backgroundPosition = 'center';
      }
    }

    bgVideo.addEventListener('loadedmetadata', onMetadataLoaded);
    bgVideo.addEventListener('error', onVideoError);
    bgVideo.load();
    window.addEventListener('scroll', onScrollVideo, { passive: true });

    (window as unknown as { _videoEngine?: unknown })._videoEngine = {
      getScrollProgress,
      bgVideo,
    };

    return () => {
      bgVideo.removeEventListener('loadedmetadata', onMetadataLoaded);
      bgVideo.removeEventListener('error', onVideoError);
      window.removeEventListener('scroll', onScrollVideo);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <>
      <div id="scroll-progress" ref={progressRef} aria-hidden="true" />
      <div id="bg-video-wrap" ref={wrapRef} aria-hidden="true">
        <video
          id="bg-video"
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          poster="/assets/images/about/about-1.jpg"
          disablePictureInPicture
        >
          <source src="/Source/video_2026-09-28_09-14-15.mp4" type="video/mp4" />
        </video>
      </div>
      <div id="bg-overlay" aria-hidden="true" />
    </>
  );
}
