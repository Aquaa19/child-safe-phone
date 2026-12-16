import React from 'react';
import { CITATIONS } from '../data/researchData';
import { BookIcon } from './Icons';
import { Reveal } from './Reveal';

export const CitationsSection: React.FC = () => {
  return (
    <section id="research-behind-this" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="eyebrow">07 · Research Behind This</span>
            <h2 className="section-title">
              <span className="inline-icon-heading">
                <BookIcon size={28} className="accent-blue-icon" />
                <span>Peer-reviewed foundations</span>
              </span>
            </h2>
            <p className="section-lead">
              This project builds on three published research papers led by Dr. Soumen Roy (Department of Computer
              Science, Bagnan College) in collaboration with Prof. Utpal Roy and Prof. Devadatta Sinha.
            </p>
          </div>
        </Reveal>

        <ol className="citations-list">
          {CITATIONS.map((cite, idx) => (
            <Reveal key={cite.id} as="li" delayMs={idx * 70} className="card citation-card">
              <div className="citation-num" aria-hidden="true">
                [{cite.id}]
              </div>
              <div className="citation-body">
                <div className="citation-meta">
                  <span className="citation-authors">{cite.authors}</span> ({cite.year})
                </div>
                <h3 className="citation-title">&ldquo;{cite.title}&rdquo;</h3>
                <div className="citation-venue">
                  <em>{cite.venue}</em> · {cite.details}
                  {cite.doi && (
                    <>
                      {' '}
                      ·{' '}
                      <a href={cite.doi} target="_blank" rel="noopener noreferrer" className="citation-link">
                        DOI Link
                      </a>
                    </>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal as="li" delayMs={210} className="card citation-card">
            <div className="citation-num" aria-hidden="true">
              [4]
            </div>
            <div className="citation-body">
              <div className="citation-meta">
                <span className="citation-authors">Roy, S.</span> — Biometric Intelligence System: Keystroke
                Dynamics-Based Personal Attribute Identification (live Shiny web app).{' '}
                <a
                  href="https://soumenroy.shinyapps.io/shiny_project/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="citation-link"
                >
                  https://soumenroy.shinyapps.io/shiny_project/
                </a>
              </div>
            </div>
          </Reveal>
        </ol>
      </div>
    </section>
  );
};
