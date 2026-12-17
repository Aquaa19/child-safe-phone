import React from 'react';
import { PROJECT_INFO } from '../data/researchData';
import { ArrowRightIcon, GyroIcon, KeyboardIcon, LockIcon, ShieldCheckIcon } from './Icons';
import type { DemoTab } from './LiveDemosSection';

interface HeroSectionProps {
  onOpenDemoTab?: (tab: DemoTab) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenDemoTab }) => {
  return (
    <section id="hero" className="hero-section">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
      </div>

      <div className="container hero-grid">
        <div className="hero-content">
          <div className="event-pills">
            <span className="pill pill-teal">
              <span className="pill-dot" aria-hidden="true" />
              {PROJECT_INFO.applicationId}
            </span>
            <span className="pill pill-outline">{PROJECT_INFO.category}</span>
            <span className="pill pill-outline">{PROJECT_INFO.event} · {PROJECT_INFO.date}</span>
          </div>

          <div className="hero-brand-wrap">
            <div className="hero-brand-name">
              <span className="brand-word-child">Child</span>
              <span className="brand-word-sense">Sense</span>
            </div>
            <p className="hero-brand-tagline">The phone that knows it&rsquo;s a child.</p>
          </div>

          <h1 className="hero-title">{PROJECT_INFO.title}</h1>

          <div className="author-band" role="region" aria-label="Presenter and guide">
            <div className="author-band-inner">
              <span>
                <strong>{PROJECT_INFO.presenter}</strong>
              </span>
              <span className="author-sep" aria-hidden="true">·</span>
              <span>
                Guide: <strong>{PROJECT_INFO.guide}</strong>
              </span>
              <span className="author-sep" aria-hidden="true">·</span>
              <span>
                {PROJECT_INFO.department}, {PROJECT_INFO.college}
              </span>
            </div>
          </div>

          <p className="hero-tagline">{PROJECT_INFO.tagline}</p>
          <p className="hero-subtitle">{PROJECT_INFO.subtitle}</p>

          <div className="hero-actions">
            <a
              href="#motion-sensors"
              className="btn btn-primary"
              onClick={() => onOpenDemoTab?.('motion')}
            >
              <GyroIcon size={19} />
              <span>Try 3D Sensor Demo</span>
              <ArrowRightIcon size={16} />
            </a>
            <a
              href="#typing-rhythm"
              className="btn btn-secondary"
              onClick={() => onOpenDemoTab?.('typing')}
            >
              <KeyboardIcon size={19} />
              <span>Test Typing Rhythm</span>
            </a>
            <a href="#research-evidence" className="btn btn-ghost">
              <span>Published Evidence</span>
            </a>
          </div>

          <div className="hero-privacy-note">
            <LockIcon size={15} />
            <span>On-device ML · Only touch timing &amp; motion patterns — never what you type</span>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-phone-stage">
            <div className="orbit-ring orbit-ring-1" />
            <div className="orbit-ring orbit-ring-2" />

            <div className="floating-phone">
              <div className="phone-notch" />
              <div className="phone-screen">
                <div className="phone-status-bar">
                  <span>On-Device ML</span>
                  <span className="status-pill-on">ACTIVE</span>
                </div>

                <div className="shield-pulse-wrap">
                  <div className="shield-pulse-ring" />
                  <div className="shield-circle">
                    <ShieldCheckIcon size={38} />
                  </div>
                </div>

                <div className="phone-detect-badge">CHILD DETECTED</div>
                <div className="phone-safe-title">Safe Profile: ON</div>
                <div className="phone-safe-sub">Content filter &amp; guard active</div>

                <div className="phone-mini-bars">
                  <span className="mini-bar b1" />
                  <span className="mini-bar b2" />
                  <span className="mini-bar b3" />
                  <span className="mini-bar b4" />
                  <span className="mini-bar b5" />
                </div>

                <div className="phone-mini-chips">
                  <span>Key Timing</span>
                  <span>Gyro + Accel</span>
                </div>
              </div>
            </div>

            <div className="hero-float-chip chip-top">
              <GyroIcon size={16} />
              <span>α · β · γ motion</span>
            </div>
            <div className="hero-float-chip chip-bottom">
              <KeyboardIcon size={16} />
              <span>Hold &amp; flight timing</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
