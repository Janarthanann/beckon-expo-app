/**
 * Beckon's motion and haptics layer: rolling numbers, draw-ins (the earnings bars), screen-ready timing and the named haptics. Everything
 * respects Reduce Motion (final state at once, haptics kept) and stays quiet on the web (no haptics).
 */
export { haptics, withHaptic } from './haptics';
export { ease, itemProgress, useDrawIn, useReduceMotion, useScreenReady, useStagger, type Stagger } from './timing';
export { RollingNumber } from './RollingNumber';
export { GrowBar } from './Grow';
