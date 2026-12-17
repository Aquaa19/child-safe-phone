import React from 'react';
import { BENEFITS } from '../data/researchData';
import { BenefitIcon } from './Icons';
import { Reveal } from './Reveal';

export const BenefitsSection: React.FC = () => {
  return (
    <section id="who-benefits" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="eyebrow">05 · Who Benefits</span>
            <h2 className="section-title">Designed for everyday families, schools &amp; safer childhoods</h2>
            <p className="section-lead">
              By moving age-group protection onto the device itself, the system adds an automatic, privacy-conscious
              layer of digital safety without complicating how people use their phones.
            </p>
          </div>
        </Reveal>

        <div className="benefits-grid">
          {BENEFITS.map((item, idx) => (
            <Reveal key={item.id} delayMs={idx * 65}>
              <article className="card benefit-card">
                <div className="benefit-icon-box" aria-hidden="true">
                  <BenefitIcon type={item.id} size={24} />
                </div>
                <h3 className="card-title">{item.title}</h3>
                <p className="card-text">{item.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
