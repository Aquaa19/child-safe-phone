import React from 'react';
import { PROJECT_INFO } from '../data/researchData';

export const Footer: React.FC = () => {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <picture>
            <source srcSet="/bagnan-college-logo.avif" type="image/avif" />
            <source srcSet="/bagnan-college-logo.webp" type="image/webp" />
            <img
              src="/bagnan-college-logo.png"
              alt="Bagnan College emblem"
              width="56"
              height="56"
              loading="lazy"
              decoding="async"
              className="footer-logo"
            />
          </picture>
          <div>
            <div className="footer-college">{PROJECT_INFO.college}</div>
            <div className="footer-dept">
              {PROJECT_INFO.department} · {PROJECT_INFO.presenter} · Guide: {PROJECT_INFO.guide}
            </div>
          </div>
        </div>

        <div className="footer-event">
          <div className="footer-event-title">
            Seva First Innovation Challenge (SFIC) · Howrah District Conclave
          </div>
          <div className="footer-event-meta">
            December 2026 · Application {PROJECT_INFO.applicationId} · {PROJECT_INFO.category}
          </div>
        </div>
      </div>
    </footer>
  );
};
