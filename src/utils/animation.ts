import { interpolateColor } from 'react-native-reanimated';
import { SPRINGS } from '@/src/theme/springs';

// ─────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────
// Snap-point: picks the nearest snap destination factoring in
// fling velocity. The 0.2 coefficient gives flings a natural feel.
// ─────────────────────────────────────────────────────────────
export function snapPoint(
  value: number,
  velocity: number,
  points: number[],
): number {
  'worklet';
  const projected = value + 0.2 * velocity;
  return points.reduce((prev, curr) =>
    Math.abs(curr - projected) < Math.abs(prev - projected) ? curr : prev,
  );
}

// ─────────────────────────────────────────────────────────────
// Clamp a value between min and max (runs on the UI thread).
// ─────────────────────────────────────────────────────────────
export function clampValue(val: number, min: number, max: number): number {
  'worklet';
  return Math.min(Math.max(val, min), max);
}

// ─────────────────────────────────────────────────────────────
// Authentic iOS rubber-band effect.
// Uses (1 - e^-x) which naturally asymptotes — no clamping needed.
// `limit` is the soft boundary (e.g. card width, screen edge).
// ─────────────────────────────────────────────────────────────
export function rubberBandEffect(val: number, limit: number): number {
  'worklet';
  const sign = val > 0 ? 1 : -1;
  const abs = Math.abs(val);
  return sign * (1 - Math.exp(-abs / limit)) * limit * 0.55;
}

// ─────────────────────────────────────────────────────────────
// Convenience wrapper for single-progress colour interpolation.
// `progress` must be a 0–1 worklet value.
// ─────────────────────────────────────────────────────────────
export function interpolateColorProgress(
  progress: number,
  from: string,
  to: string,
): string {
  'worklet';
  return interpolateColor(progress, [0, 1], [from, to]);
}

// ─────────────────────────────────────────────────────────────
// Calculate the current active index of a carousel.
// `offset` is the scroll position, `itemSize` includes spacing.
// ─────────────────────────────────────────────────────────────
export function getCarouselIndex(
  offset: number,
  itemSize: number,
  count: number,
): number {
  'worklet';
  const rawIndex = offset / itemSize;
  return Math.min(Math.max(Math.round(rawIndex), 0), count - 1);
}

// ─────────────────────────────────────────────────────────────
// Format a numeric hour into a HH:00 time string.
// Useful for scheduling and time-picker UI components.
// ─────────────────────────────────────────────────────────────
export function formatTime(hour: number): string {
  'worklet';
  return `${hour.toString().padStart(2, '0')}:00`;
}

// ─────────────────────────────────────────────────────────────
// Linear interpolation (mix) between two values.
// `value` should be between 0 and 1.
// ─────────────────────────────────────────────────────────────
export function mix(value: number, x: number, y: number): number {
  'worklet';
  return x + value * (y - x);
}



