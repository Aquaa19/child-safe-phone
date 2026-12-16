export interface LiveSensorSnapshot {
  alpha: number; // 0 to 360
  beta: number; // -180 to 180
  gamma: number; // -90 to 90
  rotRate: number; // deg/s magnitude (gyroscope)
  accel: number; // m/s^2 magnitude (accelerometer incl. gravity)
  hasLiveData: boolean;
  needsPermission: boolean;
  permissionDenied: boolean;
}

type Listener = (snap: LiveSensorSnapshot) => void;

const INITIAL_SNAPSHOT: LiveSensorSnapshot = {
  alpha: 0,
  beta: 72,
  gamma: 0,
  rotRate: 0,
  accel: 9.81,
  hasLiveData: false,
  needsPermission: false,
  permissionDenied: false,
};

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function normalizeAlpha(deg: number) {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

class DeviceSensorManager {
  private snapshot: LiveSensorSnapshot = { ...INITIAL_SNAPSHOT };
  private listeners = new Set<Listener>();
  private attached = false;
  private rafScheduled = false;

  constructor() {
    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof DOE.requestPermission === 'function') {
        this.snapshot.needsPermission = true;
      }
    }
  }

  public getSnapshot(): LiveSensorSnapshot {
    return this.snapshot;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    if (!this.attached && !this.snapshot.needsPermission && !this.snapshot.permissionDenied) {
      this.attachListeners();
    }
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public async requestIosPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return false;
    }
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
        this.snapshot = { ...this.snapshot, needsPermission: false, permissionDenied: false };
        this.attachListeners();
        this.emitNow();
        return true;
      }
      this.snapshot = { ...this.snapshot, permissionDenied: true };
      this.emitNow();
      return false;
    } catch {
      this.snapshot = { ...this.snapshot, permissionDenied: true };
      this.emitNow();
      return false;
    }
  }

  private scheduleEmit() {
    if (this.rafScheduled) return;
    this.rafScheduled = true;
    requestAnimationFrame(() => {
      this.rafScheduled = false;
      this.emitNow();
    });
  }

  private emitNow() {
    const copy = { ...this.snapshot };
    for (const fn of this.listeners) {
      fn(copy);
    }
  }

  private attachListeners() {
    if (this.attached || typeof window === 'undefined') return;
    if (!('DeviceOrientationEvent' in window)) return;
    this.attached = true;

    window.addEventListener(
      'deviceorientation',
      (e: DeviceOrientationEvent) => {
        if (e.alpha === null && e.beta === null && e.gamma === null) return;
        this.snapshot = {
          ...this.snapshot,
          hasLiveData: true,
          alpha: e.alpha !== null ? normalizeAlpha(e.alpha) : this.snapshot.alpha,
          beta: e.beta !== null ? clamp(e.beta, -180, 180) : this.snapshot.beta,
          gamma: e.gamma !== null ? clamp(e.gamma, -90, 90) : this.snapshot.gamma,
        };
        this.scheduleEmit();
      },
      true
    );

    window.addEventListener(
      'devicemotion',
      (e: DeviceMotionEvent) => {
        const rr = e.rotationRate;
        const acc = e.accelerationIncludingGravity ?? e.acceleration;
        let rotMag = this.snapshot.rotRate;
        let accMag = this.snapshot.accel;
        let updated = false;

        if (rr && (rr.alpha !== null || rr.beta !== null || rr.gamma !== null)) {
          const ra = rr.alpha ?? 0;
          const rb = rr.beta ?? 0;
          const rg = rr.gamma ?? 0;
          rotMag = Math.sqrt(ra * ra + rb * rb + rg * rg);
          updated = true;
        }
        if (acc && (acc.x !== null || acc.y !== null || acc.z !== null)) {
          const ax = acc.x ?? 0;
          const ay = acc.y ?? 0;
          const az = acc.z ?? 0;
          accMag = Math.sqrt(ax * ax + ay * ay + az * az);
          updated = true;
        }

        if (updated) {
          this.snapshot = { ...this.snapshot, rotRate: rotMag, accel: accMag };
          this.scheduleEmit();
        }
      },
      true
    );
  }
}

export const sensorManager = new DeviceSensorManager();
