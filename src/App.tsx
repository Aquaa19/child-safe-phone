import { useEffect, useState } from 'react';
import { BenefitsSection } from './components/BenefitsSection';
import { CitationsSection } from './components/CitationsSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MoonIcon, SunIcon } from './components/Icons';
import { DemoTab, LiveDemosSection } from './components/LiveDemosSection';
import { OurIdeaSection } from './components/OurIdeaSection';
import { ProblemSection } from './components/ProblemSection';
import { ResearchEvidenceSection } from './components/ResearchEvidenceSection';
import { PROJECT_INFO } from './data/researchData';

export function App() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [activeDemoTab, setActiveDemoTab] = useState<DemoTab>(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#motion-sensors') {
      return 'motion';
    }
    return 'typing';
  });

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === '#motion-sensors') {
        setActiveDemoTab('motion');
      } else if (window.location.hash === '#typing-rhythm' || window.location.hash === '#live-demos') {
        setActiveDemoTab('typing');
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-link">
            <picture>
              <source srcSet="/bagnan-college-logo.avif" type="image/avif" />
              <source srcSet="/bagnan-college-logo.webp" type="image/webp" />
              <img
                src="/bagnan-college-logo.png"
                alt="Bagnan College logo"
                width="36"
                height="36"
                className="brand-logo"
              />
            </picture>
            <div className="brand-text">
              <span className="brand-title">{PROJECT_INFO.shortTitle}</span>
              <span className="brand-sub">{PROJECT_INFO.applicationId}</span>
            </div>
          </a>

          <nav className="header-nav" aria-label="Page sections">
            <a href="#typing-rhythm" onClick={() => setActiveDemoTab('typing')}>
              Typing Demo
            </a>
            <a href="#motion-sensors" onClick={() => setActiveDemoTab('motion')}>
              3D Sensors
            </a>
            <a href="#problem">Problem</a>
            <a href="#our-idea">How It Works</a>
            <a href="#research-evidence">Evidence</a>
            <a href="#research-behind-this">Citations</a>
          </nav>

          <button
            type="button"
            className="theme-toggle"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={dark}
          >
            {dark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            <span className="theme-toggle-text">{dark ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </header>

      <main id="main-content">
        <HeroSection onOpenDemoTab={setActiveDemoTab} />
        <LiveDemosSection activeTab={activeDemoTab} onSelectTab={setActiveDemoTab} />
        <ProblemSection />
        <OurIdeaSection />
        <ResearchEvidenceSection />
        <BenefitsSection />
        <CitationsSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
