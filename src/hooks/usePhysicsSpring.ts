import { useEffect } from 'react';
import { useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';

// ─────────────────────────────────────────────────────────────────────────────
// usePhysicsSpring
//
// Animates a shared value to `target` whenever target or config changes.
// Exposes mass/damping/stiffness as live parameters — great for playgrounds.
// ─────────────────────────────────────────────────────────────────────────────

export interface PhysicsSpringConfig {
  mass?: number;
  damping?: number;
  stiffness?: number;
}

/**
 * @param initialValue  Starting value (before first spring fires). Default: 0
 * @param target        Drives the animation — change it to re-trigger spring.
 * @param config        Live spring parameters (re-triggers on change).
 */
export function usePhysicsSpring(
  target: number,
  config: PhysicsSpringConfig = {},
  initialValue = 0,
): SharedValue<number> {
  const value = useSharedValue(initialValue);

  useEffect(() => {
    value.value = withSpring(target, {
      mass: config.mass ?? 1,
      damping: config.damping ?? 20,
      stiffness: config.stiffness ?? 200,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, config.mass, config.damping, config.stiffness]);

  return value;
}
