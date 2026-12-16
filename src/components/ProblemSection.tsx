import React from 'react';
import { THREATS } from '../data/researchData';
import { ThreatIcon } from './Icons';
import { Reveal } from './Reveal';

export const ProblemSection: React.FC = () => {
  return (
    <section id="problem" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="eyebrow">01 · The Problem</span>
            <h2 className="section-title">Children share parents’ phones — and inherit adult risks</h2>
            <p className="section-lead">
              Children below 18 increasingly use smartphones shared with their parents. AI-driven recommendation systems
              learn from the parent’s browsing and serve ads, products, and pages unsuitable for a child. Manual parental
              controls fail here: someone must configure them by hand, and they cannot tell who is actually holding the
              phone at that moment.
            </p>
          </div>
        </Reveal>

        <div className="cards-grid cards-grid-4">
          {THREATS.map((threat, idx) => (
            <Reveal key={threat.id} delayMs={idx * 70}>
              <article className="card threat-card">
                <div className="threat-card-top">
                  <div className="threat-icon-box" aria-hidden="true">
                    <ThreatIcon type={threat.id} size={24} />
                  </div>
                  <span className="threat-badge">{threat.badge}</span>
                </div>
                <h3 className="card-title">{threat.title}</h3>
                <p className="card-text">{threat.description}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delayMs={220}>
          <div className="gap-callout">
            <div className="gap-col">
              <span className="gap-label gap-label-warn">The Shared-Phone Gap</span>
              <p>Manual parental controls cannot detect when a parent hands an unlocked phone to a child.</p>
            </div>
            <div className="gap-divider" aria-hidden="true" />
            <div className="gap-col">
              <span className="gap-label gap-label-teal">Our Goal</span>
              <p>
                Automatically recognise a child user from touch &amp; motion behaviour and switch on protection without
                requiring a separate child account or login.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
