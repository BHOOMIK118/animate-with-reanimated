export const SPRINGS = {
  snappy: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
  elastic: {
    damping: 10,
    stiffness: 100,
    mass: 1,
  },
  smooth: {
    damping: 20,
    stiffness: 100,
    mass: 1,
  },
  bouncy: {
    damping: 5,
    stiffness: 100,
    mass: 0.5,
  },
};

export const EASINGS = {
  standard: (t: number) => t * (2 - t),
  inOut: (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
};
