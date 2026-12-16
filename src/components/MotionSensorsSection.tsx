import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GyroIcon } from './Icons';
import { Reveal } from './Reveal';

interface SensorState {
  alpha: number; // 0 to 360 (W3C Z-axis)
  beta: number; // -180 to 180 (W3C X-axis)
  gamma: number; // -90 to 90 (W3C Y-axis)
  rotRate: number; // deg/s magnitude
  accel: number; // m/s^2 magnitude
}

const DEFAULT_DESKTOP_SENSOR: SensorState = {
  alpha: 0,
  beta: 72,
  gamma: 0,
  rotRate: 0,
  accel: 9.81,
};

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function normalizeAlpha(deg: number) {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

interface CircularGaugeProps {
  label: string;
  symbol: string;
  axis: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  colorClass: string;
}

const CircularGauge: React.FC<CircularGaugeProps> = ({
  label,
  symbol,
  axis,
  value,
  min,
  max,
  unit,
  colorClass,
}) => {
  const ratio = clamp((value - min) / (max - min), 0, 1);
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - ratio * 0.75); // 270 deg arc

  return (
    <div className={`gauge-card ${colorClass}`}>
      <div className="gauge-svg-wrap">
        <svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
          <circle
            cx="36"
            cy="36"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="6"
            strokeDasharray={`${circ * 0.75} ${circ}`}
            strokeLinecap="round"
            transform="rotate(135 36 36)"
          />
          <circle
            cx="36"
            cy="36"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeDasharray={`${circ * 0.75} ${circ}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform="rotate(135 36 36)"
            className="gauge-arc"
          />
        </svg>
        <div className="gauge-center">
          <span className="gauge-symbol">{symbol}</span>
        </div>
      </div>
      <div className="gauge-meta">
        <div className="gauge-top">
          <span className="gauge-label">{label}</span>
          <span className="gauge-axis">{axis}</span>
        </div>
        <div className="gauge-value">
          {value.toFixed(1)}
          <span>{unit}</span>
        </div>
      </div>
    </div>
  );
};

export const MotionSensorsSection: React.FC = () => {
  const [sensor, setSensor] = useState<SensorState>(DEFAULT_DESKTOP_SENSOR);
  const [alphaOrigin, setAlphaOrigin] = useState<number>(0);
  const [followYaw, setFollowYaw] = useState<boolean>(true);
  const [mode, setMode] = useState<'drag' | 'live' | 'permission-needed' | 'denied'>('drag');
  const [needsIosPermission, setNeedsIosPermission] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const latestRef = useRef<SensorState>(DEFAULT_DESKTOP_SENSOR);
  const alphaOriginRef = useRef<number | null>(null);
  const liveStartTimeRef = useRef<number | null>(null);
  const sectionVisibleRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; alpha: number; beta: number; gamma: number; shift: boolean } | null>(
    null
  );
  const rafScheduledRef = useRef(false);

  const scheduleUpdate = useCallback(() => {
    if (rafScheduledRef.current) return;
    rafScheduledRef.current = true;
    requestAnimationFrame(() => {
      rafScheduledRef.current = false;
      setSensor({ ...latestRef.current });
      if (alphaOriginRef.current !== null) {
        setAlphaOrigin(alphaOriginRef.current);
      }
    });
  }, []);

  const attachListeners = useCallback(() => {
    let gotReading = false;

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha === null && e.beta === null && e.gamma === null) return;
      const nextAlpha = e.alpha !== null ? normalizeAlpha(e.alpha) : latestRef.current.alpha;
      const now = performance.now();

      if (e.alpha !== null) {
        if (liveStartTimeRef.current === null) {
          liveStartTimeRef.current = now;
        }
        // Calibrate starting heading once the section is visible and sensor fusion has settled (~250 ms),
        // skipping initial 0.0 startup frames that some mobile browsers emit before magnetometer lock.
        const settled = now - liveStartTimeRef.current > 250;
        if (alphaOriginRef.current === null && sectionVisibleRef.current && settled && nextAlpha !== 0) {
          alphaOriginRef.current = nextAlpha;
          setAlphaOrigin(nextAlpha);
        }
      }
      if (!gotReading) {
        gotReading = true;
        setMode('live');
      }
      latestRef.current = {
        ...latestRef.current,
        alpha: nextAlpha,
        beta: e.beta !== null ? clamp(e.beta, -180, 180) : latestRef.current.beta,
        gamma: e.gamma !== null ? clamp(e.gamma, -90, 90) : latestRef.current.gamma,
      };
      scheduleUpdate();
    };

    const onMotion = (e: DeviceMotionEvent) => {
      const rr = e.rotationRate;
      const acc = e.accelerationIncludingGravity ?? e.acceleration;
      let rotMag = latestRef.current.rotRate;
      let accMag = latestRef.current.accel;
      if (rr && (rr.alpha !== null || rr.beta !== null || rr.gamma !== null)) {
        const ra = rr.alpha ?? 0;
        const rb = rr.beta ?? 0;
        const rg = rr.gamma ?? 0;
        rotMag = Math.sqrt(ra * ra + rb * rb + rg * rg);
      }
      if (acc && (acc.x !== null || acc.y !== null || acc.z !== null)) {
        const ax = acc.x ?? 0;
        const ay = acc.y ?? 0;
        const az = acc.z ?? 0;
        accMag = Math.sqrt(ax * ax + ay * ay + az * az);
      }
      latestRef.current = { ...latestRef.current, rotRate: rotMag, accel: accMag };
      scheduleUpdate();
    };

    window.addEventListener('deviceorientation', onOrientation, true);
    window.addEventListener('devicemotion', onMotion, true);

    return () => {
      window.removeEventListener('deviceorientation', onOrientation, true);
      window.removeEventListener('devicemotion', onMotion, true);
    };
  }, [scheduleUpdate]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      sectionVisibleRef.current = true;
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            sectionVisibleRef.current = true;
            if (alphaOriginRef.current === null && latestRef.current.alpha !== 0) {
              alphaOriginRef.current = latestRef.current.alpha;
              setAlphaOrigin(latestRef.current.alpha);
            }
          }
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setMode('drag');
      return;
    }

    const DOE = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof DOE.requestPermission === 'function') {
      setNeedsIosPermission(true);
      setMode('permission-needed');
      return;
    }

    const cleanup = attachListeners();
    return cleanup;
  }, [attachListeners]);

  const handleEnableIosSensors = async () => {
    try {
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      const DME = window.DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      const res = DOE.requestPermission ? await DOE.requestPermission() : 'granted';
      if (DME?.requestPermission) {
        await DME.requestPermission().catch(() => 'denied');
      }
      if (res === 'granted') {
        setNeedsIosPermission(false);
        setMode('live');
        attachListeners();
      } else {
        setMode('denied');
      }
    } catch {
      setMode('denied');
    }
  };

  const handleZeroHeading = () => {
    alphaOriginRef.current = latestRef.current.alpha;
    setAlphaOrigin(latestRef.current.alpha);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode === 'live') return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      alpha: latestRef.current.alpha,
      beta: latestRef.current.beta,
      gamma: latestRef.current.gamma,
      shift: e.shiftKey,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    let nextAlpha = dragStartRef.current.alpha;
    let nextGamma = dragStartRef.current.gamma;
    if (dragStartRef.current.shift || e.shiftKey) {
      nextAlpha = normalizeAlpha(dragStartRef.current.alpha - dx * 0.6);
    } else {
      nextGamma = clamp(dragStartRef.current.gamma + dx * 0.5, -90, 90);
    }

    const rawBeta = dragStartRef.current.beta + dy * 0.5;
    const nextBeta = rawBeta > 180 ? rawBeta - 360 : rawBeta < -180 ? rawBeta + 360 : rawBeta;
    const deltaSpeed = Math.min(280, Math.hypot(dx, dy) * 1.1);

    latestRef.current = {
      alpha: nextAlpha,
      beta: nextBeta,
      gamma: nextGamma,
      rotRate: deltaSpeed,
      accel: 9.81 + Math.abs(nextGamma) * 0.03,
    };
    scheduleUpdate();
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
    latestRef.current = { ...latestRef.current, rotRate: 0, accel: 9.81 };
    scheduleUpdate();
  };

  const handleReset = () => {
    alphaOriginRef.current = 0;
    setAlphaOrigin(0);
    latestRef.current = DEFAULT_DESKTOP_SENSOR;
    setSensor(DEFAULT_DESKTOP_SENSOR);
  };

  // Exact W3C DeviceOrientation intrinsic Z(alpha) -> X'(beta) -> Y''(gamma) rotation mapped to CSS 3D:
  // rotateX(90deg) places the CSS upright phone into W3C flat reference (alpha=0, beta=0, gamma=0).
  // Relative heading deltaAlpha = alpha - alphaOrigin keeps the 3D phone facing the viewer regardless of room direction.
  const activeOrigin = alphaOriginRef.current ?? latestRef.current.alpha;
  const deltaAlpha = mode === 'live' ? (followYaw ? sensor.alpha - activeOrigin : 0) : sensor.alpha - alphaOrigin;
  const phoneTransform = `rotateX(90deg) rotateZ(${-deltaAlpha}deg) rotateX(${-sensor.beta}deg) rotateY(${sensor.gamma}deg)`;

  return (
    <section id="motion-sensors" className="section section-alt">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="eyebrow">03 · Motion Sensors</span>
            <h2 className="section-title">
              <span className="inline-icon-heading">
                <GyroIcon size={30} className="accent-teal-icon" />
                <span>How the phone senses tilt, rotation &amp; grip</span>
              </span>
            </h2>
            <p className="section-lead">
              In Dr. Soumen Roy’s 2022 study, adding gyroscope, acceleration, and rotation readings at every key press
              and release boosted age-group accuracy from 72.17% to 91.49%. Axes follow the{' '}
              <strong>W3C DeviceOrientation</strong> standard.
            </p>
          </div>
        </Reveal>

        <div className="sensors-layout">
          <Reveal className="card sensor-stage-card">
            <div className="sensor-stage-header">
              <span className={`mode-pill ${mode === 'live' ? 'mode-live' : 'mode-drag'}`}>
                <span className="pill-dot" aria-hidden="true" />
                {mode === 'live' ? 'Live Mobile Sensors Active' : 'Interactive 3D Phone (Drag to Tilt)'}
              </span>
              <div className="sensor-stage-actions">
                {needsIosPermission && mode !== 'live' && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleEnableIosSensors}>
                    Try it (Enable Sensors)
                  </button>
                )}
                {mode === 'live' ? (
                  <>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleZeroHeading}>
                      Zero Heading (α)
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setFollowYaw((y) => !y)}
                      aria-pressed={followYaw}
                    >
                      {followYaw ? 'Yaw: ON' : 'Yaw: OFF'}
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div
              ref={stageRef}
              className={`phone-3d-viewport ${isDragging ? 'is-dragging' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="region"
              aria-label="Interactive 3D smartphone showing X, Y, and Z orientation axes"
              tabIndex={0}
              onKeyDown={(e) => {
                if (mode === 'live') return;
                let { alpha, beta, gamma } = latestRef.current;
                if (e.key === 'ArrowLeft') {
                  if (e.shiftKey) alpha = normalizeAlpha(alpha + 10);
                  else gamma = clamp(gamma - 8, -90, 90);
                } else if (e.key === 'ArrowRight') {
                  if (e.shiftKey) alpha = normalizeAlpha(alpha - 10);
                  else gamma = clamp(gamma + 8, -90, 90);
                } else if (e.key === 'ArrowUp') beta = clamp(beta - 8, -180, 180);
                else if (e.key === 'ArrowDown') beta = clamp(beta + 8, -180, 180);
                else return;
                e.preventDefault();
                latestRef.current = { alpha, beta, gamma, rotRate: 45, accel: 9.85 };
                scheduleUpdate();
              }}
            >
              <div className="phone-3d-scene">
                <div className="phone-3d-body" style={{ transform: phoneTransform }}>
                  <div className="phone-3d-face phone-3d-front">
                    <div className="p3d-speaker" />
                    <div className="p3d-screen">
                      <div className="p3d-gyro-badge">W3C Orientation</div>
                      <div className="p3d-readout">
                        <span>α {sensor.alpha.toFixed(0)}°</span>
                        <span>β {sensor.beta.toFixed(0)}°</span>
                        <span>γ {sensor.gamma.toFixed(0)}°</span>
                      </div>
                      <div className="p3d-kbd">
                        <span /><span /><span /><span /><span />
                        <span /><span /><span /><span /><span />
                      </div>
                    </div>
                  </div>
                  <div className="phone-3d-face phone-3d-back">
                    <div className="p3d-camera-module">
                      <span className="p3d-lens" />
                      <span className="p3d-lens" />
                    </div>
                    <div className="p3d-back-label">BACK</div>
                  </div>
                  <div className="phone-3d-edge-left" />
                  <div className="phone-3d-edge-right" />
                  <div className="phone-3d-edge-top" />
                  <div className="phone-3d-edge-bottom" />

                  {/* X, Y, Z Axis indicators */}
                  <div className="axis-pin axis-x">
                    <span className="axis-line" />
                    <span className="axis-tag">X (β)</span>
                  </div>
                  <div className="axis-pin axis-y">
                    <span className="axis-line" />
                    <span className="axis-tag">Y (γ)</span>
                  </div>
                  <div className="axis-pin axis-z">
                    <span className="axis-dot" />
                    <span className="axis-tag">Z (α) out</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="gauges-grid">
              <CircularGauge
                label="Alpha"
                symbol="α"
                axis="Z-axis"
                value={sensor.alpha}
                min={0}
                max={360}
                unit="°"
                colorClass="gauge-blue"
              />
              <CircularGauge
                label="Beta"
                symbol="β"
                axis="X-axis"
                value={sensor.beta}
                min={-180}
                max={180}
                unit="°"
                colorClass="gauge-purple"
              />
              <CircularGauge
                label="Gamma"
                symbol="γ"
                axis="Y-axis"
                value={sensor.gamma}
                min={-90}
                max={90}
                unit="°"
                colorClass="gauge-teal"
              />
            </div>

            <div className="motion-extra-row">
              <div className="motion-chip">
                <span className="motion-chip-sym">ω</span>
                <div>
                  <div className="motion-chip-label">Rotation rate (gyro)</div>
                  <div className="motion-chip-val">{sensor.rotRate.toFixed(1)} deg/s</div>
                </div>
              </div>
              <div className="motion-chip">
                <span className="motion-chip-sym">a</span>
                <div>
                  <div className="motion-chip-label">Acceleration (x, y, z)</div>
                  <div className="motion-chip-val">{sensor.accel.toFixed(2)} m/s²</div>
                </div>
              </div>
            </div>

            <p className="sensor-note">
              {mode === 'live'
                ? 'True W3C gravity orientation active (β = 0° flat, β = 90° vertical). Tap "Zero Heading (α)" anytime to re-center your compass facing direction.'
                : mode === 'denied'
                  ? 'Sensor permission was declined — drag the 3D phone above to explore tilt axes.'
                  : 'Live hardware sensors activate automatically on mobile devices. On desktop, drag to tilt pitch/roll (hold Shift + drag to spin yaw α).'}
            </p>
          </Reveal>

          <Reveal delayMs={100} className="sensor-explain-col">
            <div className="card axis-explain-card">
              <h3 className="card-title">W3C DeviceOrientation &amp; Motion Axes</h3>
              <ul className="axis-list">
                <li>
                  <span className="axis-pill pill-blue">α Alpha · Z-axis</span>
                  <p>
                    Rotation around the Z axis (compass heading perpendicular to the screen), from{' '}
                    <strong>0° to 360°</strong>.
                  </p>
                </li>
                <li>
                  <span className="axis-pill pill-purple">β Beta · X-axis</span>
                  <p>
                    Front-to-back tilt around the X axis (side-to-side across the phone), from{' '}
                    <strong>−180° to 180°</strong>.
                  </p>
                </li>
                <li>
                  <span className="axis-pill pill-teal">γ Gamma · Y-axis</span>
                  <p>
                    Left-to-right tilt around the Y axis (top-to-bottom along the phone), from{' '}
                    <strong>−90° to 90°</strong>.
                  </p>
                </li>
                <li>
                  <span className="axis-pill pill-indigo">ω Gyroscope · deg/s</span>
                  <p>
                    Angular rotation rate around each axis while fingers tap the touchscreen.
                  </p>
                </li>
                <li>
                  <span className="axis-pill pill-amber">a Accelerometer · m/s²</span>
                  <p>
                    Linear acceleration and acceleration with gravity along x, y, and z caused by micro-shifts in grip
                    and tapping force.
                  </p>
                </li>
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
