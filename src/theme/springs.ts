import { WithSpringConfig } from 'react-native-reanimated';

/**
 * Centralised spring presets.
 * Import SPRINGS from @/src/theme/springs — never inline spring config.
 */
export const SPRINGS = {
  /** Button presses, card taps — fast settle */
  snappy: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  } as WithSpringConfig,

  /** Gentle layout transitions */
  smooth: {
    damping: 22,
    stiffness: 90,
    mass: 1,
  } as WithSpringConfig,

  /** Authentic iOS rubber-band bounce */
  elastic: {
    damping: 10,
    stiffness: 80,
    mass: 0.8,
  } as WithSpringConfig,

  /** Ambient / background animations */
  slow: {
    damping: 25,
    stiffness: 50,
    mass: 1.5,
  } as WithSpringConfig,

  /** Very bouncy — deliberate effect only */
  bouncy: {
    damping: 4,
    stiffness: 100,
    mass: 0.5,
  } as WithSpringConfig,
} as const;
