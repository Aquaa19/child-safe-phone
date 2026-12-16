import React, { useEffect, useState } from 'react';
import { FLOW_STEPS } from '../data/researchData';
import { ArrowRightIcon, ChipIcon, KeyboardIcon, LockIcon, ShieldCheckIcon, SmartphoneIcon } from './Icons';
import { Reveal, useInViewOnce, useReducedMotion } from './Reveal';

const StepGlyph: React.FC<{ step: number }> = ({ step }) => {
  switch (step) {
    case 1:
      return <SmartphoneIcon size={22} />;
    case 2:
      return <KeyboardIcon size={22} />;
    case 3:
      return <ChipIcon size={22} />;
    case 4:
      return (
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" x2="4" y1="22" y2="15" />
        </svg>
      );
    default:
      return <ShieldCheckIcon size={22} />;
  }
};

export const OurIdeaSection: React.FC = () => {
  const { ref, visible } = useInViewOnce<HTMLDivElement>(0.15);
  const reduced = useReducedMotion();
  const [activeStep, setActiveStep] = useState<number>(1);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!visible) return;
    if (reduced) {
      setActiveStep(5);
      return;
    }

    setActiveStep(1);
    let current = 1;
    const timer = window.setInterval(() => {
      current += 1;
      if (current <= 5) {
        setActiveStep(current);
      } else {
        window.clearInterval(timer);
      }
    }, 650);

    return () => window.clearInterval(timer);
  }, [visible, reduced, cycle]);

  const currentDetail = FLOW_STEPS.find((s) => s.step === activeStep) ?? FLOW_STEPS[0];

  return (
    <section id="our-idea" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header section-header-row">
            <div>
              <span className="eyebrow">02 · Our Idea</span>
              <h2 className="section-title">How the phone switches to child-safe mode automatically</h2>
              <p className="section-lead">
                Everyone types and holds a phone differently. Our proposed system captures keystroke timing and built-in
                motion sensor patterns in fixed-length windows on the device itself — no continuous cloud processing, no
                separate child login.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setCycle((c) => c + 1)}
              aria-label="Replay step-by-step pipeline animation"
            >
              Replay flow
            </button>
          </div>
        </Reveal>

        <div ref={ref} className="flow-pipeline" aria-label="Detection pipeline steps">
          {FLOW_STEPS.map((item, idx) => {
            const isReached = activeStep >= item.step;
            const isCurrent = activeStep === item.step;
            return (
              <React.Fragment key={item.step}>
                <button
                  type="button"
                  onClick={() => setActiveStep(item.step)}
                  className={`flow-node ${isReached ? 'is-reached' : ''} ${isCurrent ? 'is-current' : ''} ${
                    item.step >= 4 ? 'is-accent' : ''
                  }`}
                  aria-pressed={isCurrent}
                >
                  <div className="flow-node-head">
                    <span className="flow-step-num">0{item.step}</span>
                    <span className="flow-icon-circle">
                      <StepGlyph step={item.step} />
                    </span>
                  </div>
                  <h3 className="flow-node-title">{item.title}</h3>
                  <p className="flow-node-sub">{item.subtitle}</p>
                </button>
                {idx < FLOW_STEPS.length - 1 && (
                  <div className={`flow-connector ${activeStep > item.step ? 'is-active' : ''}`} aria-hidden="true">
                    <ArrowRightIcon size={18} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <Reveal delayMs={120}>
          <div className="flow-detail-card" aria-live="polite">
            <div className="flow-detail-badge">Step 0{currentDetail.step} · {currentDetail.title}</div>
            <p className="flow-detail-text">{currentDetail.detail}</p>
          </div>
        </Reveal>

        <Reveal delayMs={180}>
          <div className="timing-anatomy-grid">
            <div className="card timing-anatomy-card">
              <div className="card-kicker">What the phone measures while you type</div>
              <div className="keys-diagram" aria-label="Keystroke timing diagram showing hold, flight, press-to-press and release-to-release intervals between Key A and Key B">
                <div className="keys-row">
                  <div className="key-block">
                    <div className="key-events">
                      <span>PRESS</span>
                      <span>RELEASE</span>
                    </div>
                    <div className="key-cap">KEY A</div>
                  </div>
                  <div className="key-gap-space" />
                  <div className="key-block">
                    <div className="key-events">
                      <span>PRESS</span>
                      <span>RELEASE</span>
                    </div>
                    <div className="key-cap">KEY B</div>
                  </div>
                </div>

                <div className="timing-bars-list">
                  <div className="timing-row">
                    <span className="timing-label">Hold time (KD / PR)</span>
                    <div className="timing-track">
                      <span className="timing-span span-hold" />
                    </div>
                  </div>
                  <div className="timing-row">
                    <span className="timing-label">Flight time (RP)</span>
                    <div className="timing-track">
                      <span className="timing-span span-flight" />
                    </div>
                  </div>
                  <div className="timing-row">
                    <span className="timing-label">Press → Press (PP)</span>
                    <div className="timing-track">
                      <span className="timing-span span-pp" />
                    </div>
                  </div>
                  <div className="timing-row">
                    <span className="timing-label timing-label-star">Release → Release (RR)*</span>
                    <div className="timing-track">
                      <span className="timing-span span-rr" />
                    </div>
                  </div>
                </div>

                <p className="timing-footnote">
                  <strong>*Release-to-release</strong> intervals ranked the most important timing features for age-group
                  recognition in Roy et al. (<em>Int. J. Biometrics</em>, 2022), which also found children type with
                  larger timing values (more slowly) than adults.
                </p>
              </div>
            </div>

            <div className="card privacy-pillar-card">
              <div className="privacy-pillar-icon">
                <LockIcon size={24} />
              </div>
              <h3 className="card-title">Privacy-first &amp; on-device</h3>
              <ul className="check-list">
                <li>
                  <strong>Never reads content:</strong> only millisecond keystroke timing and motion readings are
                  processed — never the actual letters or messages typed.
                </li>
                <li>
                  <strong>Lightweight local ML:</strong> the 2022 study selected XGBoost partly because it uses minimal
                  resources suited for mobile devices without continuous cloud streaming.
                </li>
                <li>
                  <strong>No separate login:</strong> works seamlessly on a shared family smartphone.
                </li>
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
