import React from 'react';
import { TIMELINE_PHASES } from '../data/researchData';
import { CountUp, Reveal, useInViewOnce } from './Reveal';

export const ResearchEvidenceSection: React.FC = () => {
  const { ref, visible } = useInViewOnce<HTMLDivElement>(0.15);

  return (
    <section id="research-evidence" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="eyebrow">05 · Research Evidence</span>
            <h2 className="section-title">Published results our prototype builds on</h2>
            <p className="section-lead">
              Our proposed Android system builds directly on three peer-reviewed studies by Dr. Soumen Roy and
              colleagues. All accuracy figures below are <strong>published research results</strong> from those studies
              — not results from our prototype app.
            </p>
          </div>
        </Reveal>

        <div className="evidence-banner" role="note">
          <span className="evidence-tag">Published Research Results</span>
          <span>
            Each accuracy figure belongs to its own paper, dataset, and evaluation setup. Our 12-month pilot will
            measure real-world performance on natural free-text typing across schools and households.
          </span>
        </div>

        <Reveal delayMs={80}>
          <div ref={ref} className="card chart-comparison-card">
            <div className="comparison-header">
              <div>
                <h3 className="card-title">Impact of adding motion sensors to typing timing</h3>
                <p className="card-sub">
                  Published age-group &amp; child-vs-adult accuracy across Dr. Soumen Roy’s three studies (2018–2022)
                </p>
              </div>
              <span className="gain-pill">+19.32% accuracy gain</span>
            </div>

            <div
              className="bar-chart-rows"
              role="img"
              aria-label="Bar chart of published accuracy: Typing timing only 72.17%, Touchscreen timing only 80.21%, Desktop keyboard SVM 91.20%, Typing plus motion sensors 91.49%"
            >
              <div className="hbar-row">
                <div className="hbar-meta">
                  <span className="hbar-name">Typing timing only · XGBoost · Int. J. Biometrics 2022</span>
                  <span className="hbar-pct">
                    <CountUp target={72.17} decimals={2} active={visible} />
                  </span>
                </div>
                <div className="hbar-track">
                  <div
                    className={`hbar-fill hbar-slate ${visible ? 'is-filled' : ''}`}
                    style={{ transform: visible ? 'scaleX(0.7217)' : 'scaleX(0)' }}
                  />
                </div>
                <p className="hbar-sub">
                  ± 0.57 · 31 timing features · 92 users aged 7–67, leave-one-user-out (LOUOCV) · AUC 60.56%,
                  specificity 31.08%.
                </p>
              </div>

              <div className="hbar-row">
                <div className="hbar-meta">
                  <span className="hbar-name">Touchscreen timing only · NB + rpart · ISSE (Springer) 2018</span>
                  <span className="hbar-pct">
                    <CountUp target={80.21} decimals={2} active={visible} />
                  </span>
                </div>
                <div className="hbar-track">
                  <div
                    className={`hbar-fill hbar-teal ${visible ? 'is-filled' : ''}`}
                    style={{ transform: visible ? 'scaleX(0.8021)' : 'scaleX(0)' }}
                  />
                </div>
                <p className="hbar-sub">
                  ± 0.40 (95% CI) · 92 smartphone volunteers (15 children, 77 adults), LOUOCV · sensitivity 85.13%,
                  AUC 70.03%.
                </p>
              </div>

              <div className="hbar-row">
                <div className="hbar-meta">
                  <span className="hbar-name">Desktop keyboard · SVM (RBF) · IMECS 2018 (Hong Kong)</span>
                  <span className="hbar-pct">
                    <CountUp target={91.2} decimals={2} active={visible} />
                  </span>
                </div>
                <div className="hbar-track">
                  <div
                    className={`hbar-fill hbar-blue ${visible ? 'is-filled' : ''}`}
                    style={{ transform: visible ? 'scaleX(0.912)' : 'scaleX(0)' }}
                  />
                </div>
                <p className="hbar-sub">
                  100 users (51 children, 49 adults; Dataset A, 10-fold CV, ROC 0.96) · 82.02% (ROC 0.81) on 51-user
                  touchscreen Dataset D.
                </p>
              </div>

              <div className="hbar-row">
                <div className="hbar-meta">
                  <span className="hbar-name">
                    <strong>Typing + motion sensors · XGBoost · Int. J. Biometrics 2022</strong>
                  </span>
                  <span className="hbar-pct hbar-pct-highlight">
                    → <CountUp target={91.49} decimals={2} active={visible} />
                  </span>
                </div>
                <div className="hbar-track">
                  <div
                    className={`hbar-fill hbar-gradient ${visible ? 'is-filled' : ''}`}
                    style={{ transform: visible ? 'scaleX(0.9149)' : 'scaleX(0)' }}
                  />
                </div>
                <p className="hbar-sub">
                  ± 1.63 · 87 features (gyroscope, acceleration &amp; rotation at key press/release) · AUC 90.27%,
                  specificity 85.59%.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={160}>
          <div className="card research-demo-callout">
            <div className="research-demo-copy">
              <h3 className="card-title">Try the research demo</h3>
              <p className="card-text">
                Dr. Soumen Roy&apos;s Biometric Intelligence System predicts age group, gender and handedness from how
                you type &lsquo;kolkata&rsquo;. Works best on a laptop/desktop keyboard; it may load slowly.
              </p>
            </div>
            <a
              href="https://soumenroy.shinyapps.io/shiny_project/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm research-demo-btn"
            >
              Open research demo ↗
            </a>
          </div>
        </Reveal>

        <Reveal delayMs={180}>
          <div className="card roadmap-card">
            <div className="roadmap-head">
              <div>
                <div className="card-kicker">Proposed 12-Month Implementation Plan</div>
                <h3 className="card-title">From published feasibility to an on-device Android pilot</h3>
              </div>
              <div className="budget-box">
                <span className="budget-label">Estimated 12-Month Budget</span>
                <span className="budget-val">Rs. 3,00,000</span>
              </div>
            </div>
            <div className="roadmap-grid">
              {TIMELINE_PHASES.map((phase) => (
                <div key={phase.months} className="roadmap-phase">
                  <span className="phase-badge">{phase.months}</span>
                  <div className="phase-title">{phase.title}</div>
                  <p className="phase-detail">{phase.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
