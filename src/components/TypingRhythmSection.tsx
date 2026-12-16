import React, { useMemo, useRef, useState } from 'react';
import { KeyboardIcon, ShieldCheckIcon } from './Icons';
import { Reveal } from './Reveal';

interface KeySample {
  id: number;
  label: string;
  holdMs: number | null;
  gapMs: number;
  rrMs: number | null;
}

const MAX_BARS = 12;
// Threshold derived between Paper 3 (Int. J. Biometrics 2022, Fig. 3) mean UU1 ranges:
// Adult UU1 means: 480.69 ms (F) / 486.99 ms (M) | Child UU1 means: 528.97 ms (F) / 689.17 ms (M)
const CHILD_RR_THRESHOLD_MS = 510;

function formatKeyLabel(raw: string): string {
  if (raw === ' ') return '␣';
  if (raw === 'Backspace') return '⌫';
  if (raw.length === 1) return raw;
  return raw.slice(0, 3);
}

export const TypingRhythmSection: React.FC = () => {
  const [text, setText] = useState('');
  const [samples, setSamples] = useState<KeySample[]>([]);
  const [isMobileIme, setIsMobileIme] = useState(false);

  const downTimesRef = useRef<Map<string, number>>(new Map());
  const lastReleaseRef = useRef<number | null>(null);
  const lastDownRef = useRef<number | null>(null);
  const lastTypedCharRef = useRef<string | null>(null);
  const prevTextRef = useRef<string>('');
  const seqRef = useRef(0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.repeat) return;
    const now = performance.now();
    const idKey = e.code || e.key || 'ime';
    downTimesRef.current.set(idKey, now);
    lastDownRef.current = now;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    const prev = prevTextRef.current;
    prevTextRef.current = next;
    setText(next);

    if (next.length > prev.length) {
      lastTypedCharRef.current = next.slice(-1);
    } else if (next.length < prev.length) {
      lastTypedCharRef.current = '⌫';
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const now = performance.now();
    const idKey = e.code || e.key || 'ime';
    const downTime = downTimesRef.current.get(idKey) ?? lastDownRef.current;
    downTimesRef.current.delete(idKey);

    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
      return;
    }

    const rawHold = downTime !== null ? Math.round(now - downTime) : null;
    // Android virtual keyboards (IME) emit keydown+keyup together (~0-10 ms) with key='Unidentified'
    const looksLikeIme = e.key === 'Unidentified' || (rawHold !== null && rawHold <= 10);
    if (looksLikeIme) {
      setIsMobileIme(true);
    }

    const holdMs = rawHold !== null ? Math.max(1, Math.min(rawHold, 600)) : null;

    const prevRelease = lastReleaseRef.current;
    const prevDown = downTime ?? now;
    const rawGap = prevRelease !== null ? Math.round(prevDown - prevRelease) : 0;
    const gapMs = prevRelease !== null ? Math.max(0, Math.min(rawGap, 1500)) : 0;
    const rrMs = prevRelease !== null ? Math.max(10, Math.min(Math.round(now - prevRelease), 1600)) : null;

    lastReleaseRef.current = now;
    seqRef.current += 1;

    let labelSource = e.key;
    if (!labelSource || labelSource === 'Unidentified' || labelSource === 'Process') {
      labelSource = lastTypedCharRef.current ?? '•';
    }
    lastTypedCharRef.current = null;

    setSamples((prev) => [
      ...prev.slice(-(MAX_BARS - 1)),
      { id: seqRef.current, label: formatKeyLabel(labelSource), holdMs, gapMs, rrMs },
    ]);
  };

  const handleClear = () => {
    setText('');
    prevTextRef.current = '';
    setSamples([]);
    setIsMobileIme(false);
    downTimesRef.current.clear();
    lastReleaseRef.current = null;
    lastDownRef.current = null;
    lastTypedCharRef.current = null;
  };

  const stats = useMemo(() => {
    if (samples.length === 0) return { avgHold: 0, avgGap: 0, avgRr: 0 };
    const holds = samples.filter((x) => x.holdMs !== null);
    const avgHold = holds.length
      ? Math.round(holds.reduce((s, x) => s + (x.holdMs ?? 0), 0) / holds.length)
      : 0;
    const gaps = samples.slice(1);
    const avgGap = gaps.length ? Math.round(gaps.reduce((s, x) => s + x.gapMs, 0) / gaps.length) : 0;
    const rrs = samples.filter((x) => x.rrMs !== null);
    const avgRr = rrs.length ? Math.round(rrs.reduce((s, x) => s + (x.rrMs ?? 0), 0) / rrs.length) : 0;
    return { avgHold, avgGap, avgRr };
  }, [samples]);

  const demoStatus = useMemo(() => {
    if (samples.length < 5) {
      return {
        kind: 'pending' as const,
        badge: 'Waiting',
        title: `Type ${5 - samples.length} more key${5 - samples.length === 1 ? '' : 's'}…`,
        detail:
          'Needs 5+ keystrokes to compare your Release to release rhythm against published benchmarks.',
      };
    }
    if (stats.avgRr >= CHILD_RR_THRESHOLD_MS) {
      return {
        kind: 'child' as const,
        badge: 'Under 18 · Child-Safe Profile ON',
        title: 'You are a Kid',
        detail: `Demo estimate: avg Release to release is ${stats.avgRr} ms (≥ ${CHILD_RR_THRESHOLD_MS} ms; Paper 3 child release-to-release means were 529–689 ms). Demonstration only — not a real age prediction.`,
      };
    }
    return {
      kind: 'adult' as const,
      badge: '18+ · Normal Profile',
      title: 'You are an Adult',
      detail: `Demo estimate: avg Release to release is ${stats.avgRr} ms (< ${CHILD_RR_THRESHOLD_MS} ms; Paper 3 adult release-to-release means were 481–487 ms). Demonstration only — not a real age prediction.`,
    };
  }, [samples.length, stats.avgRr]);

  const maxVal = useMemo(() => {
    const m = samples.reduce((acc, s) => Math.max(acc, s.holdMs ?? 0, s.gapMs), 240);
    return Math.min(1500, Math.max(240, m));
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
                <span>See your keystroke timing &amp; rhythm demo</span>
              </span>
            </h2>
            <p className="section-lead">
              Type normally (or slowly at ~0.6s per key to simulate a child’s slower pace) in the box below — for
              example, <strong>&ldquo;Kolkata&rdquo;</strong>, the word typed in the 2018 &amp; 2022 studies.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="card typing-demo-card">
            <div className="demo-disclaimer" role="note">
              <span className="demo-badge">Demonstration Only</span>
              <span>
                This browser demo compares your typing rhythm using a simple Release to release threshold from{' '}
                <em>Roy et al. (2022, Fig. 3)</em> — <strong>it is not the trained XGBoost model or a real age prediction</strong>.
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
                onChange={handleChange}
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

            <div className={`rhythm-verdict verdict-${demoStatus.kind}`} aria-live="polite">
              <div className="verdict-top-row">
                <div className="verdict-head">
                  <ShieldCheckIcon size={24} />
                  <strong className="verdict-title">{demoStatus.title}</strong>
                </div>
                <span className="verdict-pill">{demoStatus.badge}</span>
              </div>
              <p className="verdict-detail">{demoStatus.detail}</p>
            </div>

            <div className="typing-stats-row">
              <div className="typing-stat">
                <span className="typing-stat-label">Avg Key hold time</span>
                <span className="typing-stat-val val-blue">{stats.avgHold} ms</span>
              </div>
              <div className="typing-stat">
                <span className="typing-stat-label">Avg Gap between keys</span>
                <span className="typing-stat-val val-teal">{stats.avgGap} ms</span>
              </div>
              <div className="typing-stat">
                <span className="typing-stat-label">Avg Release to release*</span>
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
                    const holdPct = s.holdMs ? Math.max(5, Math.round((s.holdMs / maxVal) * 100)) : 0;
                    const gapPct = s.gapMs > 0 ? Math.max(5, Math.round((s.gapMs / maxVal) * 100)) : 0;
                    return (
                      <div key={s.id} className="typing-bar-col">
                        <div className="typing-bar-pair">
                          <div className="bar-slot" title={`Hold: ${s.holdMs ?? 0} ms`}>
                            <span className="bar-num">{s.holdMs ?? '–'}</span>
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
              {isMobileIme && (
                <p className="ime-note">
                  Mobile virtual keyboards report synthetic press/release events (~1–10 ms hold, matching 6–7 ms hold
                  times in Paper 3), so <strong>Gap between keys</strong> and <strong>Release to release*</strong>{' '}
                  capture your true rhythm.
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
