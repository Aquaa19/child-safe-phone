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

        <div ref={ref} className="evidence-banner" role="note">
          <span className="evidence-tag">Published Research Results</span>
          <span>
            Each accuracy figure belongs to its own paper, dataset, and evaluation setup. Our 12-month pilot will
            measure real-world performance on natural free-text typing across schools and households.
          </span>
        </div>

        <div className="evidence-stats-grid">
          <Reveal delayMs={0}>
            <article className="card stat-card stat-card-featured">
              <div className="stat-venue">Int. J. Biometrics · 2022</div>
              <div className="stat-hero-num">
                <span className="stat-from">
                  <CountUp target={72.17} decimals={2} active={visible} />
                </span>
                <span className="stat-arrow" aria-hidden="true">→</span>
                <span className="stat-to">
                  <CountUp target={91.49} decimals={2} active={visible} />
                </span>
              </div>
              <h3 className="stat-label">Age-group accuracy (XGBoost, LOUOCV)</h3>
              <p className="stat-detail">
                92 users aged 7–67 on a smartphone. Adding gyroscope, acceleration &amp; rotation features (87 total
                features) to typing timing (31 features) boosted accuracy from 72.17% ± 0.57 to 91.49% ± 1.63, AUC from
                60.56% to 90.27%, and specificity from 31.08% to 85.59%.
              </p>
            </article>
          </Reveal>

          <Reveal delayMs={80}>
            <article className="card stat-card">
              <div className="stat-venue">IMECS · 2018 (Hong Kong)</div>
              <div className="stat-hero-num stat-num-blue">
                <CountUp target={91.2} decimals={1} active={visible} />
              </div>
              <h3 className="stat-label">Child vs adult accuracy (SVM RBF)</h3>
              <p className="stat-detail">
                100 desktop-keyboard users (51 children, 49 adults; Dataset A, ROC 0.96) using 10-fold
                cross-validation. Also achieved <strong>82.02%</strong> (ROC 0.81) on a 51-user touchscreen dataset
                (Dataset D).
              </p>
            </article>
          </Reveal>

          <Reveal delayMs={160}>
            <article className="card stat-card">
              <div className="stat-venue">ISSE (Springer) · 2018</div>
              <div className="stat-hero-num stat-num-teal">
                <CountUp target={80.21} decimals={2} active={visible} />
              </div>
              <h3 className="stat-label">Touchscreen timing only (NB + rpart)</h3>
              <p className="stat-detail">
                92 smartphone volunteers (15 children, 77 adults) typing a short word without motion sensors. Tested
                with strict leave-one-user-out (LOUOCV, 95% CI: 80.21% ± 0.40, sensitivity 85.13%, AUC 70.03%).
              </p>
            </article>
          </Reveal>
        </div>

        <Reveal delayMs={140}>
          <div className="card chart-comparison-card">
            <div className="comparison-header">
              <div>
                <h3 className="card-title">Impact of adding motion sensors to typing timing (published, 2022)</h3>
                <p className="card-sub">
                  XGBoost · Leave-one-user-out cross-validation (LOUOCV) · 92 users aged 7–67 [Roy, Sinha &amp; Roy,
                  2022]
                </p>
              </div>
              <span className="gain-pill">+19.32% accuracy gain</span>
            </div>

            <div className="bar-chart-rows" role="img" aria-label="Bar chart comparing published accuracy: Timing only 72.17% vs Timing plus motion sensors 91.49%, and IMECS 2018 SVM 91.2%, ISSE Springer 2018 80.21%">
              <div className="hbar-row">
                <div className="hbar-meta">
                  <span className="hbar-name">Typing timing only (31 features · XGBoost · 2022)</span>
                  <span className="hbar-pct">72.17%</span>
                </div>
                <div className="hbar-track">
                  <div
                    className={`hbar-fill hbar-slate ${visible ? 'is-filled' : ''}`}
                    style={{ transform: visible ? 'scaleX(0.7217)' : 'scaleX(0)' }}
                  />
                </div>
              </div>

              <div className="hbar-row">
                <div className="hbar-meta">
                  <span className="hbar-name">Touchscreen timing only (NB + rpart · ISSE 2018)</span>
                  <span className="hbar-pct">80.21%</span>
                </div>
                <div className="hbar-track">
                  <div
                    className={`hbar-fill hbar-teal ${visible ? 'is-filled' : ''}`}
                    style={{ transform: visible ? 'scaleX(0.8021)' : 'scaleX(0)' }}
                  />
                </div>
              </div>

              <div className="hbar-row">
                <div className="hbar-meta">
                  <span className="hbar-name">Desktop keyboard (SVM RBF · IMECS 2018)</span>
                  <span className="hbar-pct">91.20%</span>
                </div>
                <div className="hbar-track">
                  <div
                    className={`hbar-fill hbar-blue ${visible ? 'is-filled' : ''}`}
                    style={{ transform: visible ? 'scaleX(0.912)' : 'scaleX(0)' }}
                  />
                </div>
              </div>

              <div className="hbar-row">
                <div className="hbar-meta">
                  <span className="hbar-name">
                    <strong>Typing + motion sensors (87 features · XGBoost · 2022)</strong>
                  </span>
                  <span className="hbar-pct hbar-pct-highlight">91.49%</span>
                </div>
                <div className="hbar-track">
                  <div
                    className={`hbar-fill hbar-gradient ${visible ? 'is-filled' : ''}`}
                    style={{ transform: visible ? 'scaleX(0.9149)' : 'scaleX(0)' }}
                  />
                </div>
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
