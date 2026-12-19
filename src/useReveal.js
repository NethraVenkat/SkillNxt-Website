import { useEffect, useState } from 'react';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Fades sections in as they scroll into view. Nothing is ever hidden when JavaScript is off,
   IntersectionObserver is missing or the visitor prefers reduced motion: the hidden state
   only applies under .reveal-ready, which this hook adds. Classes are removed after the
   entrance plays, so every element goes back to its normal styles and hovers. */
export default function useReveal(ref, { items = '', groups = '', repeat = false } = {}) {
  useEffect(() => {
    const root = ref.current;
    // Programs opts into repeatable reveals on inner surfaces. The existing
    // Home entrance behavior below remains the default and is unchanged.
    if (repeat) {
      if (!root || !('IntersectionObserver' in window)) return;
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      let observer;
      const targets = [...root.querySelectorAll(items)];
      const reset = () => {
        observer?.disconnect();
        targets.forEach(el => {
          el.classList.remove('reveal', 'is-in');
          el.style.removeProperty('--reveal-offset');
        });
        root.classList.remove('reveal-ready');
      };
      const start = () => {
        reset();
        if (media.matches) return;
        const boundaries = new Map();
        targets.forEach(el => {
          el.classList.add('reveal');
          const boundary = el.parentElement;
          boundaries.set(boundary, [...(boundaries.get(boundary) || []), el]);
        });
        observer = new IntersectionObserver(entries => entries.forEach(entry => {
          const surfaces = boundaries.get(entry.target) || [];
          const visible = entry.isIntersecting && (entry.intersectionRatio >= .12 || entry.boundingClientRect.height > innerHeight * .9);
          for (const el of surfaces) {
            el.style.setProperty('--reveal-offset', entry.boundingClientRect.top < 0 ? '-16px' : '16px');
            el.classList.toggle('is-in', visible);
          }
        }), { rootMargin: '0px 0px -8% 0px', threshold: [0, .12] });
        boundaries.forEach((_, boundary) => observer.observe(boundary));
        root.classList.add('reveal-ready');
      };
      start();
      media.addEventListener('change', start);
      return () => { media.removeEventListener('change', start); reset(); };
    }
    if (!root || !('IntersectionObserver' in window) || reduced()) return;
    const targets = [];
    if (items) root.querySelectorAll(items).forEach(el => { el.classList.add('reveal'); targets.push(el); });
    if (groups) root.querySelectorAll(groups).forEach(el => { el.classList.add('reveal-group'); targets.push(el); });
    const timers = [];
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-in');
      observer.unobserve(el);
      timers.push(setTimeout(() => el.classList.remove('reveal', 'reveal-group', 'is-in'), 1600));
    }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    targets.forEach(el => observer.observe(el));
    root.classList.add('reveal-ready');
    return () => { observer.disconnect(); timers.forEach(clearTimeout); };
  }, [ref, repeat, items, groups]);
}

/* True once the element has scrolled into view (always true with reduced motion) */
export function useInView(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window) || reduced()) { setSeen(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); observer.disconnect(); }
    }, { threshold: .35 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return seen;
}
