import React from 'react';
import { Reveal } from './Reveal';

interface QrSectionProps {
  liveUrl?: string;
}

export const QrSection: React.FC<QrSectionProps> = ({ liveUrl = '' }) => {
  return (
    <section id="scan-qr" className="section">
      <div className="container">
        <Reveal>
          <div className="card qr-card">
            <div className="qr-copy">
              <span className="eyebrow">08 · Try on Mobile</span>
              <h2 className="section-title">Scan to open on your phone</h2>
              <p className="section-lead">
                Point your smartphone camera at the QR code to open this page directly on mobile and test the{' '}
                <strong>live hardware gyroscope and accelerometer</strong> demo in Section 03.
              </p>
              {liveUrl && (
                <div className="qr-url-box">
                  <span className="qr-url-label">Live URL:</span>
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="qr-url-link">
                    {liveUrl}
                  </a>
                </div>
              )}
            </div>
            <div className="qr-image-frame">
              <img
                src="/qr.svg"
                alt={liveUrl ? `QR code to open ${liveUrl}` : 'QR code to open this website on your phone'}
                width="220"
                height="220"
                loading="lazy"
                decoding="async"
                className="qr-img"
              />
              <span className="qr-caption">High error correction (Level H)</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
