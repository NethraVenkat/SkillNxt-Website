import { useEffect, useState } from 'react';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Fades sections in as they scroll into view. Nothing is ever hidden when JavaScript is off,
   IntersectionObserver is missing or the visitor prefers reduced motion: the hidden state
   only applies under .reveal-ready, which this hook adds. Classes are removed after the
   entrance plays, so every element goes back to its normal styles and hovers. */
export default function useReveal(ref, { items = '', groups = '' } = {}) {
  useEffect(() => {
    const root = ref.current;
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
  }, [ref]);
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
