import { useEffect, useState } from 'react';
import { BenefitsSection } from './components/BenefitsSection';
import { CitationsSection } from './components/CitationsSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MoonIcon, SunIcon } from './components/Icons';
import { MotionSensorsSection } from './components/MotionSensorsSection';
import { OurIdeaSection } from './components/OurIdeaSection';
import { ProblemSection } from './components/ProblemSection';
import { QrSection } from './components/QrSection';
import { ResearchEvidenceSection } from './components/ResearchEvidenceSection';
import { TypingRhythmSection } from './components/TypingRhythmSection';
import { PROJECT_INFO } from './data/researchData';

// Populated after initial production deployment when QR assets are generated.
const LIVE_URL = 'https://sfic-arkadyutimandal.vercel.app';

export function App() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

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
            <a href="#problem">Problem</a>
            <a href="#our-idea">How It Works</a>
            <a href="#motion-sensors">Sensors</a>
            <a href="#typing-rhythm">Typing Demo</a>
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
        <HeroSection />
        <ProblemSection />
        <OurIdeaSection />
        <MotionSensorsSection />
        <TypingRhythmSection />
        <ResearchEvidenceSection />
        <BenefitsSection />
        <CitationsSection />
        {LIVE_URL && <QrSection liveUrl={LIVE_URL} />}
      </main>

      <Footer />
    </div>
  );
}

export default App;
