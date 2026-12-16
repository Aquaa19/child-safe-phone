import React, { useMemo, useRef, useState } from 'react';
import { KeyboardIcon } from './Icons';
import { Reveal } from './Reveal';

interface KeySample {
  id: number;
  label: string;
  holdMs: number;
  gapMs: number;
  rrMs: number | null;
}

const MAX_BARS = 12;

export const TypingRhythmSection: React.FC = () => {
  const [text, setText] = useState('');
  const [samples, setSamples] = useState<KeySample[]>([]);

  const downTimesRef = useRef<Map<string, number>>(new Map());
  const lastReleaseRef = useRef<number | null>(null);
  const lastDownRef = useRef<number | null>(null);
  const seqRef = useRef(0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.repeat) return;
    const now = performance.now();
    const idKey = e.code || e.key;
    downTimesRef.current.set(idKey, now);
    lastDownRef.current = now;
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const now = performance.now();
    const idKey = e.code || e.key;
    const downTime = downTimesRef.current.get(idKey) ?? lastDownRef.current;
    downTimesRef.current.delete(idKey);

    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
      return;
    }

    const rawHold = downTime !== null ? Math.round(now - downTime) : 75;
    // Clamp synthetic mobile IME events that report ~0-2ms hold to a small visible floor
    const holdMs = Math.max(8, Math.min(rawHold, 600));

    const prevRelease = lastReleaseRef.current;
    const prevDown = downTime ?? now;
    const rawGap = prevRelease !== null ? Math.round(prevDown - prevRelease) : 0;
    const gapMs = prevRelease !== null ? Math.max(0, Math.min(rawGap, 900)) : 0;
    const rrMs = prevRelease !== null ? Math.max(10, Math.min(Math.round(now - prevRelease), 1200)) : null;

    lastReleaseRef.current = now;
    seqRef.current += 1;

    const cleanLabel =
      e.key === ' '
        ? '␣'
        : e.key === 'Backspace'
          ? '⌫'
          : e.key.length === 1
            ? e.key
            : e.key.slice(0, 3);

    setSamples((prev) => [
      ...prev.slice(-(MAX_BARS - 1)),
      { id: seqRef.current, label: cleanLabel, holdMs, gapMs, rrMs },
    ]);
  };

  const handleClear = () => {
    setText('');
    setSamples([]);
    downTimesRef.current.clear();
    lastReleaseRef.current = null;
    lastDownRef.current = null;
  };

  const stats = useMemo(() => {
    if (samples.length === 0) return { avgHold: 0, avgGap: 0, avgRr: 0 };
    const avgHold = Math.round(samples.reduce((s, x) => s + x.holdMs, 0) / samples.length);
    const gaps = samples.slice(1);
    const avgGap = gaps.length ? Math.round(gaps.reduce((s, x) => s + x.gapMs, 0) / gaps.length) : 0;
    const rrs = samples.filter((x) => x.rrMs !== null);
    const avgRr = rrs.length ? Math.round(rrs.reduce((s, x) => s + (x.rrMs ?? 0), 0) / rrs.length) : 0;
    return { avgHold, avgGap, avgRr };
  }, [samples]);

  const maxVal = useMemo(() => {
    const m = samples.reduce((acc, s) => Math.max(acc, s.holdMs, s.gapMs), 220);
    return Math.min(900, Math.max(220, m));
  }, [samples]);

  return (
    <section id="typing-rhythm" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="eyebrow">04 · Interactive Typing Rhythm</span>
            <h2 className="section-title">
              <span className="inline-icon-heading">
                <KeyboardIcon size={30} className="accent-purple-icon" />
                <span>See your keystroke timing in real time</span>
              </span>
            </h2>
            <p className="section-lead">
              Type a few characters below (for example, <strong>&ldquo;Kolkata&rdquo;</strong> — the word typed in the
              2018 &amp; 2022 studies) to watch how millisecond <strong>hold times</strong> and{' '}
              <strong>gaps between keys</strong> are measured.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="card typing-demo-card">
            <div className="demo-disclaimer" role="note">
              <span className="demo-badge">Demonstration Only</span>
              <span>
                This widget measures key hold &amp; gap timing locally in your browser to illustrate keystroke dynamics —{' '}
                <strong>it is not a real age prediction</strong>.
              </span>
            </div>

            <div className="typing-input-row">
              <label htmlFor="typing-demo-input" className="sr-only">
                Type here to measure key hold time and gap between keys
              </label>
              <input
                id="typing-demo-input"
                type="text"
                className="typing-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                placeholder='Type here (e.g. "Kolkata" or any sentence)...'
                autoComplete="off"
                spellCheck={false}
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleClear}>
                Clear
              </button>
            </div>

            <div className="typing-stats-row">
              <div className="typing-stat">
                <span className="typing-stat-label">Avg Hold Time (PR)</span>
                <span className="typing-stat-val val-blue">{stats.avgHold} ms</span>
              </div>
              <div className="typing-stat">
                <span className="typing-stat-label">Avg Gap / Flight (RP)</span>
                <span className="typing-stat-val val-teal">{stats.avgGap} ms</span>
              </div>
              <div className="typing-stat">
                <span className="typing-stat-label">Avg Release → Release (RR)</span>
                <span className="typing-stat-val val-purple">{stats.avgRr} ms</span>
              </div>
            </div>

            <div className="typing-chart-wrap" aria-label="Live bar chart of key hold and gap durations">
              <div className="chart-legend">
                <span className="legend-item">
                  <i className="legend-dot dot-blue" /> Key hold time (ms)
                </span>
                <span className="legend-item">
                  <i className="legend-dot dot-teal" /> Gap from previous key (ms)
                </span>
              </div>

              {samples.length === 0 ? (
                <div className="typing-empty">
                  Start typing in the box above to see your last {MAX_BARS} keystrokes appear here.
                </div>
              ) : (
                <div className="typing-bars">
                  {samples.map((s) => {
                    const holdPct = Math.max(6, Math.round((s.holdMs / maxVal) * 100));
                    const gapPct = s.gapMs > 0 ? Math.max(6, Math.round((s.gapMs / maxVal) * 100)) : 0;
                    return (
                      <div key={s.id} className="typing-bar-col">
                        <div className="typing-bar-pair">
                          <div className="bar-slot" title={`Hold: ${s.holdMs} ms`}>
                            <span className="bar-num">{s.holdMs}</span>
                            <div className="bar-fill bar-hold" style={{ height: `${holdPct}%` }} />
                          </div>
                          <div className="bar-slot" title={`Gap: ${s.gapMs} ms`}>
                            <span className="bar-num">{s.gapMs > 0 ? s.gapMs : '–'}</span>
                            <div className="bar-fill bar-gap" style={{ height: `${gapPct}%` }} />
                          </div>
                        </div>
                        <span className="bar-key-label">{s.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
