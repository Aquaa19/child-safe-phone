import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LiveSensorSnapshot, sensorManager } from '../utils/sensorManager';
import { KeyboardIcon, ShieldCheckIcon } from './Icons';
import { Reveal } from './Reveal';

interface KeySample {
  id: number;
  label: string;
  holdMs: number | null;
  gapMs: number;
  rrMs: number | null;
  rotRate: number;
  accelDelta: number;
  beta: number;
  gamma: number;
  hasMotion: boolean;
  isRapidOutlier: boolean;
  isPauseOutlier: boolean;
}

const MAX_BARS = 12;
const CHILD_RR_THRESHOLD_MS = 510;
const MIN_VALID_SAMPLES = 5;
const RAPID_MASH_MS = 65;
const PAUSE_OUTLIER_MS = 1800;

function formatKeyLabel(raw: string): string {
  if (raw === ' ') return '␣';
  if (raw === 'Backspace') return '⌫';
  if (raw.length === 1) return raw;
  return raw.slice(0, 3);
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : Math.round(sorted[mid]);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export const TypingRhythmSection: React.FC = () => {
  const [text, setText] = useState('');
  const [samples, setSamples] = useState<KeySample[]>([]);
  const [isMobileIme, setIsMobileIme] = useState(false);
  const [pasteFlagged, setPasteFlagged] = useState(false);
  const [liveSensor, setLiveSensor] = useState<LiveSensorSnapshot>(() => sensorManager.getSnapshot());

  const downTimesRef = useRef<Map<string, number>>(new Map());
  const lastReleaseRef = useRef<number | null>(null);
  const lastDownRef = useRef<number | null>(null);
  const lastTypedCharRef = useRef<string | null>(null);
  const prevTextRef = useRef<string>('');
  const seqRef = useRef(0);
  const lastBulkEventAtRef = useRef<number>(0);

  useEffect(() => {
    return sensorManager.subscribe(setLiveSensor);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.repeat) return;
    const now = performance.now();
    const idKey = e.code || e.key || 'ime';
    downTimesRef.current.set(idKey, now);
    lastDownRef.current = now;
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    setPasteFlagged(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    const prev = prevTextRef.current;
    prevTextRef.current = next;
    setText(next);

    // Reject bulk inserts/autofill bursts (>2 characters added at once) from timing analysis
    if (next.length - prev.length > 2) {
      setPasteFlagged(true);
      lastBulkEventAtRef.current = performance.now();
      return;
    }

    setPasteFlagged(false);
    if (next.length === 0) {
      setSamples([]);
      lastReleaseRef.current = null;
      lastDownRef.current = null;
      lastTypedCharRef.current = null;
      return;
    }
    if (next.length > prev.length) {
      lastTypedCharRef.current = next.slice(-1);
    } else if (next.length < prev.length) {
      lastTypedCharRef.current = '⌫';
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const now = performance.now();
    if (now - lastBulkEventAtRef.current < 80) {
      return;
    }
    const idKey = e.code || e.key || 'ime';
    const downTime = downTimesRef.current.get(idKey) ?? lastDownRef.current;
    downTimesRef.current.delete(idKey);

    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
      return;
    }

    const rawHold = downTime !== null ? Math.round(now - downTime) : null;
    const looksLikeIme = e.key === 'Unidentified' || (rawHold !== null && rawHold <= 10);
    if (looksLikeIme) {
      setIsMobileIme(true);
    }

    const holdMs = rawHold !== null ? Math.max(1, Math.min(rawHold, 600)) : null;
    const prevRelease = lastReleaseRef.current;
    const prevDown = downTime ?? now;
    const rawGap = prevRelease !== null ? Math.round(prevDown - prevRelease) : 0;
    const gapMs = prevRelease !== null ? Math.max(0, Math.min(rawGap, 2500)) : 0;
    const rawRr = prevRelease !== null ? Math.round(now - prevRelease) : null;
    const rrMs = rawRr !== null ? Math.max(10, Math.min(rawRr, 2500)) : null;

    const isRapidOutlier = rrMs !== null && rrMs < RAPID_MASH_MS;
    const isPauseOutlier = rrMs !== null && rrMs > PAUSE_OUTLIER_MS;

    lastReleaseRef.current = now;
    seqRef.current += 1;

    let labelSource = e.key;
    if (!labelSource || labelSource === 'Unidentified' || labelSource === 'Process') {
      labelSource = lastTypedCharRef.current ?? '•';
    }
    lastTypedCharRef.current = null;

    const snap = sensorManager.getSnapshot();

    setSamples((prev) => [
      ...prev.slice(-39),
      {
        id: seqRef.current,
        label: formatKeyLabel(labelSource),
        holdMs,
        gapMs,
        rrMs,
        rotRate: snap.rotRate,
        accelDelta: Math.abs(snap.accel - 9.81),
        beta: snap.beta,
        gamma: snap.gamma,
        hasMotion: snap.hasLiveData,
        isRapidOutlier,
        isPauseOutlier,
      },
    ]);
  };

  const handleClear = () => {
    setText('');
    prevTextRef.current = '';
    setSamples([]);
    setIsMobileIme(false);
    setPasteFlagged(false);
    lastBulkEventAtRef.current = 0;
    downTimesRef.current.clear();
    lastReleaseRef.current = null;
    lastDownRef.current = null;
    lastTypedCharRef.current = null;
  };

  const analysis = useMemo(() => {
    const recentText = text.slice(-120);
    const allChars = Array.from(recentText.toLowerCase().replace(/\s+/g, ''));
    const uniqueChars = new Set(allChars).size;

    let maxConsecutive = 0;
    let curRun = 0;
    let prevChar = '';
    const charCounts = new Map<string, number>();
    for (const ch of allChars) {
      curRun = ch === prevChar ? curRun + 1 : 1;
      if (curRun > maxConsecutive) maxConsecutive = curRun;
      prevChar = ch;
      charCounts.set(ch, (charCounts.get(ch) ?? 0) + 1);
    }
    const maxCharRatio = allChars.length > 0 ? Math.max(...charCounts.values()) / allChars.length : 0;

    const words = recentText
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .map((w) => w.replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, ''))
      .filter((w) => w.length > 0);
    const wordCounts = new Map<string, number>();
    for (const w of words) {
      wordCounts.set(w, (wordCounts.get(w) ?? 0) + 1);
    }
    const maxWordRepeats = words.length > 0 ? Math.max(...wordCounts.values()) : 0;
    const uniqueWords = wordCounts.size;

    const rrSamples = samples.filter((s) => s.rrMs !== null);
    const rapidCount = rrSamples.filter((s) => s.isRapidOutlier).length;
    const pauseCount = rrSamples.filter((s) => s.isPauseOutlier).length;
    const validRrSamples = rrSamples.filter((s) => !s.isRapidOutlier && !s.isPauseOutlier);

    const validRrs = validRrSamples.map((s) => s.rrMs as number);
    const medianRr = median(validRrs);
    const avgHold = samples.length
      ? Math.round(samples.reduce((s, x) => s + (x.holdMs ?? 0), 0) / samples.length)
      : 0;
    const validGaps = validRrSamples.map((s) => s.gapMs);
    const avgGap = validGaps.length ? Math.round(validGaps.reduce((s, x) => s + x, 0) / validGaps.length) : 0;

    // Motion / Gyro aggregation across typed samples
    const motionSamples = samples.filter((s) => s.hasMotion);
    const hasMotionFusion = motionSamples.length >= 3;
    const avgGyro = hasMotionFusion
      ? motionSamples.reduce((s, x) => s + x.rotRate, 0) / motionSamples.length
      : 0;
    const avgAccelDelta = hasMotionFusion
      ? motionSamples.reduce((s, x) => s + x.accelDelta, 0) / motionSamples.length
      : 0;
    const tiltSway = hasMotionFusion
      ? Math.max(...motionSamples.map((s) => s.beta)) -
        Math.min(...motionSamples.map((s) => s.beta)) +
        (Math.max(...motionSamples.map((s) => s.gamma)) - Math.min(...motionSamples.map((s) => s.gamma)))
      : 0;

    const isMashSpeed =
      rrSamples.length >= 4 &&
      (rapidCount / rrSamples.length >= 0.35 ||
        (validRrs.length >= 3 && (medianRr < 75 || (words.length <= 1 && allChars.length >= 6 && medianRr < 85))));

    // Anomaly detection
    let anomalyReason: string | null = null;
    if (pasteFlagged) {
      anomalyReason = 'Paste or bulk autofill detected — please type naturally key by key.';
    } else if (
      allChars.length >= 4 &&
      (maxConsecutive >= 4 || (allChars.length >= 6 && (uniqueChars <= 2 || maxCharRatio > 0.6)))
    ) {
      anomalyReason = 'Repeated or low-variety characters detected — type a natural word or phrase with varied keys.';
    } else if (
      (words.length >= 3 && (uniqueWords <= 1 || maxWordRepeats >= 3)) ||
      (words.length >= 4 && uniqueWords <= 2)
    ) {
      anomalyReason = 'Repeated word pattern detected — type varied natural words instead of repeating a loop.';
    } else if (isMashSpeed) {
      anomalyReason = 'Unrealistically rapid key-mashing detected — outliers filtered.';
    } else if (hasMotionFusion && avgGyro > 120) {
      anomalyReason = 'Excessive phone shaking detected (> 120 deg/s) — hold your phone normally while typing.';
    }

    // Combined Keystroke + Gyro fusion score (0 = adult-like, 1 = child-like)
    // Primary baseline 0.50 = 510 ms (Paper 3 adult UU1 481-487 ms vs child UU1 529-689 ms);
    // live gyro sway applies a bounded +-0.09 adjustment so steady holds do not erase slow typing.
    const typingScore = clamp01((medianRr - 310) / (710 - 310));
    const gyroSwayScore = clamp01((avgGyro - 4) / 28) * 0.6 + clamp01((tiltSway - 2) / 14) * 0.4;
    const motionDelta = hasMotionFusion ? (gyroSwayScore - 0.35) * 0.14 : 0;
    const combinedScore = clamp01(typingScore + motionDelta);
    const isFlatMotionless = hasMotionFusion && avgGyro < 0.8 && tiltSway < 0.4;

    return {
      avgHold,
      avgGap,
      medianRr,
      validCount: validRrs.length,
      rapidCount,
      pauseCount,
      hasMotionFusion,
      avgGyro,
      avgAccelDelta,
      tiltSway,
      isFlatMotionless,
      anomalyReason,
      combinedScore,
    };
  }, [text, samples, pasteFlagged]);

  const demoStatus = useMemo(() => {
    if (analysis.anomalyReason) {
      return {
        kind: 'anomaly' as const,
        badge: 'Anomaly Filtered',
        title: 'Irregular Input Ignored',
        detail: analysis.anomalyReason,
      };
    }

    if (analysis.validCount < MIN_VALID_SAMPLES) {
      const remaining = MIN_VALID_SAMPLES - analysis.validCount;
      return {
        kind: 'pending' as const,
        badge: 'Waiting',
        title: `Type ${remaining} more natural key${remaining === 1 ? '' : 's'}…`,
        detail:
          'Needs at least 5 clean, varied key transitions (outliers and repeated-key spam are filtered) to run keystroke + gyro fusion.',
      };
    }

    const isKid = analysis.combinedScore >= 0.5;
    const fusionNote = analysis.hasMotionFusion
      ? `Combined keystroke (${analysis.medianRr} ms median Release to release) + live gyro (${analysis.avgGyro.toFixed(1)} deg/s, ${analysis.tiltSway.toFixed(1)}° tilt sway).`
      : `Desktop mode: keystroke timing only (${analysis.medianRr} ms median Release to release; ${
          isKid ? `≥ ${CHILD_RR_THRESHOLD_MS} ms child range` : `< ${CHILD_RR_THRESHOLD_MS} ms adult range`
        }).`;

    if (isKid) {
      return {
        kind: 'child' as const,
        badge: 'Under 18 · Child-Safe Profile ON',
        title: 'You are a Kid',
        detail: `${fusionNote} Demonstration only — not a real age prediction.`,
      };
    }

    return {
      kind: 'adult' as const,
      badge: '18+ · Normal Profile',
      title: 'You are an Adult',
      detail: `${fusionNote} Demonstration only — not a real age prediction.`,
    };
  }, [analysis]);

  const visibleBars = samples.slice(-MAX_BARS);
  const maxVal = useMemo(() => {
    const m = visibleBars.reduce((acc, s) => Math.max(acc, s.holdMs ?? 0, s.gapMs), 240);
    return Math.min(1500, Math.max(240, m));
  }, [visibleBars]);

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
                This browser demo combines outlier-filtered Release to release timing with live gyroscope/motion
                readings when available — <strong>it is not the trained XGBoost model or a real age prediction</strong>.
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
                onPaste={handlePaste}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                placeholder='Type a natural word or phrase (e.g. "Kolkata")...'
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

              <div className="fusion-pills">
                <span className="fusion-pill">
                  Keystroke: {analysis.validCount} clean ({analysis.rapidCount + analysis.pauseCount} outliers filtered)
                </span>
                {analysis.hasMotionFusion ? (
                  <span className="fusion-pill fusion-pill-teal">
                    Gyro avg: {analysis.avgGyro.toFixed(1)} deg/s · {analysis.tiltSway.toFixed(1)}° sway
                    {analysis.isFlatMotionless ? ' (lying still)' : ''}
                  </span>
                ) : liveSensor.needsPermission ? (
                  <button
                    type="button"
                    className="fusion-pill fusion-pill-btn"
                    onClick={() => void sensorManager.requestIosPermission()}
                  >
                    Enable iOS Gyro Fusion
                  </button>
                ) : (
                  <span className="fusion-pill">Motion: desktop mode (keystroke only)</span>
                )}
              </div>
            </div>

            <div className="typing-stats-row">
              <div className="typing-stat">
                <span className="typing-stat-label">Avg Key hold time</span>
                <span className="typing-stat-val val-blue">{analysis.avgHold} ms</span>
              </div>
              <div className="typing-stat">
                <span className="typing-stat-label">Avg Gap between keys</span>
                <span className="typing-stat-val val-teal">{analysis.avgGap} ms</span>
              </div>
              <div className="typing-stat">
                <span className="typing-stat-label">Median Release to release*</span>
                <span className="typing-stat-val val-purple">{analysis.medianRr} ms</span>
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

              {visibleBars.length === 0 ? (
                <div className="typing-empty">
                  Start typing in the box above to see your last {MAX_BARS} keystrokes appear here.
                </div>
              ) : (
                <div className="typing-bars">
                  {visibleBars.map((s) => {
                    const holdPct = s.holdMs ? Math.max(5, Math.round((s.holdMs / maxVal) * 100)) : 0;
                    const gapPct = s.gapMs > 0 ? Math.max(5, Math.round((s.gapMs / maxVal) * 100)) : 0;
                    return (
                      <div key={s.id} className={`typing-bar-col ${s.isRapidOutlier || s.isPauseOutlier ? 'is-outlier' : ''}`}>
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
