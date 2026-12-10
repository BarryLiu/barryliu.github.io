/**
 * Fluid physics primitives translated from Apple's Designing Fluid Interfaces (WWDC 2018).
 * - Critically damped & momentum springs parameterized by (dampingRatio, response)
 * - Exponential-decay momentum projection
 * - Progressive boundary rubber-banding
 * - Pointer velocity history tracker for seamless drag-to-spring handoff
 */

export type SpringConfig = {
  /** 1.0 = critically damped (no overshoot); ~0.8 = subtle bounce for momentum gestures */
  dampingRatio?: number;
  /** Time scale in seconds to reach target (Apple default: 0.3–0.4s) */
  response?: number;
  /** Value threshold to settle */
  restDelta?: number;
  /** Velocity threshold (units/sec) to settle */
  restVelocity?: number;
};

export type SpringState = {
  value: number;
  velocity: number;
  target: number;
};

const TWO_PI = Math.PI * 2;
const MAX_STEP = 1 / 240;

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Apple's exact exponential-decay momentum projection (WWDC 2018).
 * @param initialVelocity px/s
 * @param decelerationRate ~0.998 for scroll, ~0.99 for snappier flicks
 */
export function projectMomentum(initialVelocity: number, decelerationRate = 0.998): number {
  return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive edge resistance — real things slow smoothly past a boundary instead of hard-stopping.
 */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  if (dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * Advance a spring state forward by dt seconds using sub-stepped semi-implicit Euler integration.
 * Returns true if the spring has settled at its target.
 */
export function stepSpring(state: SpringState, dtSec: number, config: SpringConfig = {}): boolean {
  const dampingRatio = config.dampingRatio ?? 1.0;
  const response = Math.max(0.05, config.response ?? 0.35);
  const restDelta = config.restDelta ?? 0.05;
  const restVelocity = config.restVelocity ?? 0.5;

  const omega = TWO_PI / response;
  const stiffness = omega * omega;
  const damping = 2 * dampingRatio * omega;

  let remaining = Math.min(Math.max(dtSec, 0), 0.064);
  while (remaining > 0) {
    const step = Math.min(remaining, MAX_STEP);
    const displacement = state.value - state.target;
    const accel = -stiffness * displacement - damping * state.velocity;
    state.velocity += accel * step;
    state.value += state.velocity * step;
    remaining -= step;
  }

  if (Math.abs(state.value - state.target) <= restDelta && Math.abs(state.velocity) <= restVelocity) {
    state.value = state.target;
    state.velocity = 0;
    return true;
  }

  return false;
}

export type VelocitySample = { x: number; y: number; t: number };

export function createVelocityTracker(windowMs = 90) {
  const samples: VelocitySample[] = [];

  const prune = (now: number) => {
    while (samples.length > 2 && now - samples[0].t > windowMs) {
      samples.shift();
    }
  };

  return {
    reset(x: number, y: number, t = performance.now()) {
      samples.length = 0;
      samples.push({ x, y, t });
    },
    push(x: number, y: number, t = performance.now()) {
      samples.push({ x, y, t });
      prune(t);
    },
    velocity(now = performance.now()): { vx: number; vy: number } {
      prune(now);
      if (samples.length < 2) return { vx: 0, vy: 0 };
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = (last.t - first.t) / 1000;
      if (dt <= 0.001 || now - last.t > 120) return { vx: 0, vy: 0 };
      return {
        vx: (last.x - first.x) / dt,
        vy: (last.y - first.y) / dt,
      };
    },
  };
}
