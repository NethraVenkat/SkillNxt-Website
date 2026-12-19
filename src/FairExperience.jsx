import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './fair.css';
import FairPremium from './FairPremium';
import './experiences/experiences.css';

export function ThemeControl() {
  const [theme, setTheme] = useState(() => {
    try {
      const previous = localStorage.getItem('skillnxt-theme');
      if (previous === 'day' || previous === 'night') return previous;
    } catch {}
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('skillnxt-theme', theme); } catch {}
  }, [theme]);
  return <div className="theme-switch premium-theme" data-mode={theme} role="group" aria-label="Colour theme">
    {['day', 'night'].map(mode => <button key={mode} type="button" aria-pressed={theme === mode} onClick={() => setTheme(mode)}><svg className="theme-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{mode==='day'?<><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>:<path d="M20.4 14A8.6 8.6 0 0 1 10 3.6 8.6 8.6 0 1 0 20.4 14Z"/>}</svg><span>{mode === 'day' ? 'Day' : 'Night'}</span></button>)}
  </div>;
}

export function FairExperience({active}) { return active ? <FairPremium/> : null; }
