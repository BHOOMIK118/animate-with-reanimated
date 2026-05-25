/**
 * PlasticPeelAnimation — Wrap & Peel Studio
 *
 * A gesture-driven animation showcasing physical CD wrap peeling, paper curling, and paper tearing.
 *
 * Variants:
 * 1. Plastic Wrap: 1D horizontal tear strip with Bezier S-curve, sliding specular shine, and tension creases.
 * 2. Packing Paper: 2D page curl starting from top-right corner with perpendicular bisector math.
 * 3. Paper Tear: 2D ragged diagonal tear starting from top-left corner with procedural wobble noise,
 *    torn white fiber strokes, and GPU kraft texture blend shaders.
 */

import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Canvas, Path, Skia, LinearGradient, Group, FractalNoise, Blend } from '@shopify/react-native-skia';
import { Play, Plus, Check, MoreHorizontal, RotateCcw } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

// ─── Layout Constants ─────────────────────────────────────────────────────────

const CARD_W = 320;
const CARD_H = 320;
const STRIP_H = 44;

// ─── Track Data ──────────────────────────────────────────────────────────────

interface Track {
  num: string;
  title: string;
  date: string;
}

const TRACKS: Track[] = [
  { num: '1', title: 'HIGHEST IN THE ROOM (REMIX)', date: 'Dec 7, 2025' },
  { num: '2', title: 'JACKBOYS', date: 'Dec 7, 2025' },
  { num: '3', title: 'GANG GANG', date: 'Dec 7, 2025' },
  { num: '4', title: 'HAD ENOUGH', date: 'Dec 7, 2025' },
  { num: '5', title: 'OUT WEST', date: 'Dec 7, 2025' },
  { num: '6', title: 'WHAT TO DO?', date: 'Dec 7, 2025' },
  { num: '7', title: 'GATTI', date: 'Dec 7, 2025' },
];

// ─── Page Curl Math Helper (Perpendicular Bisector) ──────────────────────────

const getFoldGeometry = (x: number, y: number) => {
  'worklet';
  const w = CARD_W;
  const h = CARD_H;

  if (x >= w - 1 && y <= 1) {
    const paper = Skia.Path.Make();
    paper.addRect(Skia.XYWHRect(0, 0, w, h));
    const flap = Skia.Path.Make();
    return {
      paper,
      flap,
      creaseStart: { x: w, y: 0 },
      creaseEnd: { x: w, y: 0 },
      hasFold: false,
    };
  }

  const a = x - w;
  const b = y;
  const ab2 = a * a + b * b;
  const c = ab2 / 2 + a * w;

  const d = (px: number, py: number) => {
    return a * px + b * py - c;
  };

  const reflect = (px: number, py: number) => {
    const dist = d(px, py);
    return {
      x: px - (2 * dist * a) / ab2,
      y: py - (2 * dist * b) / ab2,
    };
  };

  const intersections: { x: number; y: number; edge: number }[] = [];

  if (Math.abs(a) > 0.001) {
    const xTop = c / a;
    if (xTop >= -0.01 && xTop <= w + 0.01) {
      intersections.push({ x: Math.max(0, Math.min(w, xTop)), y: 0, edge: 0 });
    }
  }
  if (Math.abs(b) > 0.001) {
    const yRight = (c - a * w) / b;
    if (yRight >= -0.01 && yRight <= h + 0.01) {
      intersections.push({ x: w, y: Math.max(0, Math.min(h, yRight)), edge: 1 });
    }
  }
  if (Math.abs(a) > 0.001) {
    const xBottom = (c - b * h) / a;
    if (xBottom >= -0.01 && xBottom <= w + 0.01) {
      intersections.push({ x: Math.max(0, Math.min(w, xBottom)), y: h, edge: 2 });
    }
  }
  if (Math.abs(b) > 0.001) {
    const yLeft = c / b;
    if (yLeft >= -0.01 && yLeft <= h + 0.01) {
      intersections.push({ x: 0, y: Math.max(0, Math.min(h, yLeft)), edge: 3 });
    }
  }

  const uniqueIntersections: { x: number; y: number; edge: number }[] = [];
  for (let i = 0; i < intersections.length; i++) {
    const p = intersections[i];
    let duplicate = false;
    for (let j = 0; j < uniqueIntersections.length; j++) {
      const u = uniqueIntersections[j];
      const dist = Math.hypot(p.x - u.x, p.y - u.y);
      if (dist < 0.1) {
        duplicate = true;
        break;
      }
    }
    if (!duplicate) {
      uniqueIntersections.push(p);
    }
  }

  if (uniqueIntersections.length < 2) {
    const paper = Skia.Path.Make();
    paper.addRect(Skia.XYWHRect(0, 0, w, h));
    const flap = Skia.Path.Make();
    return {
      paper,
      flap,
      creaseStart: { x: w, y: 0 },
      creaseEnd: { x: w, y: 0 },
      hasFold: false,
    };
  }

  const p1 = uniqueIntersections[0];
  const p2 = uniqueIntersections[1];

  const corners = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];

  const unpeeledPoints: { x: number; y: number }[] = [];
  const foldedPoints: { x: number; y: number }[] = [];

  for (let edge = 0; edge < 4; edge++) {
    const startCorner = corners[edge];

    if (d(startCorner.x, startCorner.y) >= 0) {
      unpeeledPoints.push(startCorner);
    } else {
      foldedPoints.push(startCorner);
    }

    for (let i = 0; i < uniqueIntersections.length; i++) {
      const ipt = uniqueIntersections[i];
      if (ipt.edge === edge) {
        unpeeledPoints.push(ipt);
        foldedPoints.push(ipt);
      }
    }
  }

  const paper = Skia.Path.Make();
  if (unpeeledPoints.length > 2) {
    paper.moveTo(unpeeledPoints[0].x, unpeeledPoints[0].y);
    for (let i = 1; i < unpeeledPoints.length; i++) {
      paper.lineTo(unpeeledPoints[i].x, unpeeledPoints[i].y);
    }
    paper.close();
  } else {
    paper.addRect(Skia.XYWHRect(0, 0, w, h));
  }

  const flap = Skia.Path.Make();
  if (foldedPoints.length > 2) {
    const reflectedPoints = foldedPoints.map((pt) => {
      const isIntersection = Math.hypot(pt.x - p1.x, pt.y - p1.y) < 0.1 || Math.hypot(pt.x - p2.x, pt.y - p2.y) < 0.1;
      return isIntersection ? pt : reflect(pt.x, pt.y);
    });

    flap.moveTo(reflectedPoints[0].x, reflectedPoints[0].y);
    for (let i = 1; i < reflectedPoints.length; i++) {
      flap.lineTo(reflectedPoints[i].x, reflectedPoints[i].y);
    }
    flap.close();
  }

  return {
    paper,
    flap,
    creaseStart: p1,
    creaseEnd: p2,
    hasFold: true,
  };
};

// ─── Paper Tear Math Helper (Procedural Ragged Edge) ─────────────────────────

const getTearGeometry = (x: number, y: number) => {
  'worklet';
  const w = CARD_W;
  const h = CARD_H;

  if (x <= 1 && y <= 1) {
    const paper = Skia.Path.Make();
    paper.addRect(Skia.XYWHRect(0, 0, w, h));
    const flap = Skia.Path.Make();
    return {
      paper,
      flap,
      creaseStart: { x: 0, y: 0 },
      creaseEnd: { x: 0, y: 0 },
      hasTear: false,
      points: [],
      reflectedPoints: [],
    };
  }

  const N = 40;
  const points: { x: number; y: number }[] = [];
  const reflectedPoints: { x: number; y: number }[] = [];

  const tlen = Math.hypot(x, y);
  const tux = tlen > 0.001 ? x / tlen : 1;
  const tuy = tlen > 0.001 ? y / tlen : 0;

  // Perpendicular normal vector for paper wobble offset
  const pwnx = -tuy;
  const pwny = tux;

  for (let i = 0; i <= N; i++) {
    const ratio = i / N;
    const qx = x * ratio;
    const qy = y * ratio;

    const envelope = Math.sin(ratio * Math.PI);
    const wobbleAmp = 9 * envelope;

    // Sum of sines for a highly detailed, ragged pseudo-random noise fiber edge
    const noiseVal =
      Math.sin(i * 1.3) * 0.45 +
      Math.sin(i * 2.8) * 0.35 +
      Math.sin(i * 6.3) * 0.2;

    const px = qx + wobbleAmp * noiseVal * pwnx;
    const py = qy + wobbleAmp * noiseVal * pwny;
    points.push({ x: px, y: py });
  }

  // Fold line intersection along top edge: xT = 1.35 * x
  const xT = Math.max(0, Math.min(w, 1.35 * x));

  const reflect = (px: number, py: number) => {
    const la = -y;
    const lb = x - xT;
    const ldist2 = la * la + lb * lb;
    if (ldist2 < 0.01) return { x: px, y: py };

    const lc = la * xT;
    const dist = la * px + lb * py - lc;
    return {
      x: px - (2 * dist * la) / ldist2,
      y: py - (2 * dist * lb) / ldist2,
    };
  };

  for (let i = 0; i <= N; i++) {
    reflectedPoints.push(reflect(points[i].x, points[i].y));
  }

  // Paper path: keeps remaining card, subtracts torn portion
  const paper = Skia.Path.Make();
  paper.moveTo(xT, 0);
  paper.lineTo(w, 0);
  paper.lineTo(w, h);
  paper.lineTo(0, h);
  paper.lineTo(0, 0);
  for (let i = 1; i <= N; i++) {
    paper.lineTo(points[i].x, points[i].y);
  }
  paper.close();

  // Flap path: reflected torn piece
  const flap = Skia.Path.Make();
  flap.moveTo(xT, 0);
  flap.lineTo(x, y);
  for (let i = N - 1; i >= 0; i--) {
    flap.lineTo(reflectedPoints[i].x, reflectedPoints[i].y);
  }
  flap.close();

  return {
    paper,
    flap,
    creaseStart: { x: xT, y: 0 },
    creaseEnd: { x, y },
    hasTear: true,
    points,
    reflectedPoints,
  };
};

// ─── Component Export ────────────────────────────────────────────────────────

export const PlasticPeelDemo = React.memo(() => {
  const [variant, setVariant] = useState<'plastic' | 'paper' | 'tear'>('plastic');

  // Shared values: Plastic Wrap (1D)
  const dragX = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const startX = useSharedValue(0);

  // Shared values: Packing Paper Page Curl (2D TR)
  const dragX_2d = useSharedValue(CARD_W);
  const dragY_2d = useSharedValue(0);
  const isDragging_2d = useSharedValue(false);
  const startX_2d = useSharedValue(CARD_W);
  const startY_2d = useSharedValue(0);

  // Shared values: Paper Tear (2D TL)
  const dragX_tear = useSharedValue(0);
  const dragY_tear = useSharedValue(0);
  const isDragging_tear = useSharedValue(false);
  const startX_tear = useSharedValue(0);
  const startY_tear = useSharedValue(0);

  // Reveal Details State
  const [revealComplete, setRevealComplete] = useState(false);
  const [saved, setSaved] = useState(false);
  const revealProgress = useSharedValue(0);

  useEffect(() => {
    if (revealComplete) {
      const t = setTimeout(() => {
        revealProgress.value = withSpring(1, SPRINGS.smooth);
      }, 120);
      return () => clearTimeout(t);
    } else {
      revealProgress.value = 0;
    }
  }, [revealComplete, revealProgress]);

  // 1. Gesture — Plastic Wrap
  const gesturePlastic = Gesture.Pan()
    .onStart(() => {
      isDragging.value = true;
      startX.value = dragX.value;
    })
    .onUpdate((e) => {
      dragX.value = Math.max(0, Math.min(CARD_W, startX.value + e.translationX));
    })
    .onEnd((e) => {
      isDragging.value = false;
      const progress = dragX.value / CARD_W;

      if (progress >= 0.6 || e.velocityX > 400) {
        dragX.value = withTiming(CARD_W, { duration: 400, easing: Easing.out(Easing.quad) }, (completed) => {
          'worklet';
          if (completed) {
            runOnJS(setRevealComplete)(true);
          }
        });
      } else {
        dragX.value = withSpring(0, SPRINGS.smooth);
      }
    });

  // 2. Gesture — Packing Paper Curl
  const gesturePaper = Gesture.Pan()
    .onStart(() => {
      isDragging_2d.value = true;
      startX_2d.value = dragX_2d.value;
      startY_2d.value = dragY_2d.value;
    })
    .onUpdate((e) => {
      dragX_2d.value = Math.max(-CARD_W * 0.5, Math.min(CARD_W, startX_2d.value + e.translationX));
      dragY_2d.value = Math.max(0, Math.min(CARD_H * 1.5, startY_2d.value + e.translationY));
    })
    .onEnd((e) => {
      isDragging_2d.value = false;
      const x = dragX_2d.value;
      const y = dragY_2d.value;
      const dist = Math.hypot(x - CARD_W, y);
      const velocity = Math.hypot(e.velocityX, e.velocityY);

      if (dist > CARD_W * 0.45 || velocity > 500) {
        dragX_2d.value = withSpring(-CARD_W * 1.2, SPRINGS.smooth);
        dragY_2d.value = withSpring(CARD_H * 1.2, SPRINGS.smooth, (finished) => {
          'worklet';
          if (finished) {
            runOnJS(setRevealComplete)(true);
          }
        });
      } else {
        dragX_2d.value = withSpring(CARD_W, SPRINGS.smooth);
        dragY_2d.value = withSpring(0, SPRINGS.smooth);
      }
    });

  // 3. Gesture — Paper Tear
  const gestureTear = Gesture.Pan()
    .onStart(() => {
      isDragging_tear.value = true;
      startX_tear.value = dragX_tear.value;
      startY_tear.value = dragY_tear.value;
    })
    .onUpdate((e) => {
      dragX_tear.value = Math.max(0, Math.min(CARD_W, startX_tear.value + e.translationX));
      dragY_tear.value = Math.max(0, Math.min(CARD_H, startY_tear.value + e.translationY));
    })
    .onEnd((e) => {
      isDragging_tear.value = false;
      const x = dragX_tear.value;
      const y = dragY_tear.value;
      const dist = Math.hypot(x, y);
      const velocity = Math.hypot(e.velocityX, e.velocityY);

      if (dist > CARD_W * 0.45 || velocity > 500) {
        dragX_tear.value = withSpring(CARD_W * 1.2, SPRINGS.smooth);
        dragY_tear.value = withSpring(CARD_H * 1.2, SPRINGS.smooth, (finished) => {
          'worklet';
          if (finished) {
            runOnJS(setRevealComplete)(true);
          }
        });
      } else {
        dragX_tear.value = withSpring(0, SPRINGS.smooth);
        dragY_tear.value = withSpring(0, SPRINGS.smooth);
      }
    });

  const gesture =
    variant === 'plastic'
      ? gesturePlastic
      : variant === 'paper'
      ? gesturePaper
      : gestureTear;

  // ─── Skia Derived Values ───────────────────────────────────────────────────

  const cardClip = useDerivedValue(() => {
    const path = Skia.Path.Make();
    path.addRRect(Skia.RRectXY(Skia.XYWHRect(0, 0, CARD_W, CARD_H), 16, 16));
    return path;
  });

  // --- Plastic Paths ---
  const peelPath = useDerivedValue(() => {
    const x = dragX.value;
    const path = Skia.Path.Make();

    if (x >= CARD_W) return path;
    if (x <= 0) {
      path.addRRect(Skia.RRectXY(Skia.XYWHRect(0, 0, CARD_W, CARD_H), 16, 16));
      return path;
    }

    const progress = x / CARD_W;
    const lag = 45 * Math.sin(progress * Math.PI);

    const xTop = x - lag;
    const xBottom = x - lag;
    const xMid = x;

    path.moveTo(CARD_W, 0);
    path.lineTo(xTop, 0);

    path.cubicTo(xTop + lag * 0.2, CARD_H * 0.25, xMid - lag * 0.1, CARD_H * 0.25, xMid, CARD_H * 0.5);
    path.cubicTo(xMid - lag * 0.1, CARD_H * 0.75, xBottom + lag * 0.2, CARD_H * 0.75, xBottom, CARD_H);

    path.lineTo(CARD_W, CARD_H);
    path.lineTo(CARD_W, 0);
    path.close();

    return path;
  });

  const startVec = useDerivedValue(() => {
    const rx = dragX.value * 0.4;
    return { x: rx - 60, y: 0 };
  });

  const endVec = useDerivedValue(() => {
    const rx = dragX.value * 0.4;
    return { x: rx + 180, y: CARD_H };
  });

  const creasePath1 = useDerivedValue(() => {
    const x = dragX.value;
    const path = Skia.Path.Make();
    if (x <= 0 || x >= CARD_W) return path;

    const yMid = CARD_H * 0.5;
    path.moveTo(x, yMid);
    path.quadTo(x + (CARD_W - x) * 0.5, yMid - 32, CARD_W, CARD_H * 0.15);
    return path;
  });

  const creasePath2 = useDerivedValue(() => {
    const x = dragX.value;
    const path = Skia.Path.Make();
    if (x <= 0 || x >= CARD_W) return path;

    const yMid = CARD_H * 0.5;
    path.moveTo(x, yMid);
    path.quadTo(x + (CARD_W - x) * 0.5, yMid + 32, CARD_W, CARD_H * 0.85);
    return path;
  });

  const stripPath = useDerivedValue(() => {
    const x = dragX.value;
    const path = Skia.Path.Make();
    if (x >= CARD_W) return path;

    const yMid = CARD_H * 0.5;
    const stripH = 38;

    path.moveTo(x, yMid);
    path.quadTo(x + 24, yMid - stripH * 0.5, CARD_W, yMid - stripH * 0.5);
    path.lineTo(CARD_W, yMid + stripH * 0.5);
    path.quadTo(x + 24, yMid + stripH * 0.5, x, yMid);
    path.close();
    return path;
  });

  // --- Packing Paper Page Curl Paths ---
  const paperGeometry = useDerivedValue(() => {
    return getFoldGeometry(dragX_2d.value, dragY_2d.value);
  });

  const paperGeometryPath = useDerivedValue(() => {
    return paperGeometry.value.paper;
  });

  const flapGeometryPath = useDerivedValue(() => {
    return paperGeometry.value.flap;
  });

  const creaseLinePath = useDerivedValue(() => {
    const path = Skia.Path.Make();
    const p1 = paperGeometry.value.creaseStart;
    const p2 = paperGeometry.value.creaseEnd;
    if (paperGeometry.value.hasFold) {
      path.moveTo(p1.x, p1.y);
      path.lineTo(p2.x, p2.y);
    }
    return path;
  });

  const shadowStart = useDerivedValue(() => {
    const p1 = paperGeometry.value.creaseStart;
    const p2 = paperGeometry.value.creaseEnd;
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    };
  });

  const shadowEnd = useDerivedValue(() => {
    const p1 = paperGeometry.value.creaseStart;
    const p2 = paperGeometry.value.creaseEnd;
    const cx = (p1.x + p2.x) / 2;
    const cy = (p1.y + p2.y) / 2;

    const ax = dragX_2d.value - CARD_W;
    const ay = dragY_2d.value;
    const len = Math.hypot(ax, ay);

    const ux = len > 0.001 ? ax / len : 0;
    const uy = len > 0.001 ? ay / len : 0;

    return {
      x: cx - 24 * ux,
      y: cy - 24 * uy,
    };
  });

  const flapGradStart = useDerivedValue(() => {
    const p1 = paperGeometry.value.creaseStart;
    const p2 = paperGeometry.value.creaseEnd;
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    };
  });

  const flapGradEnd = useDerivedValue(() => {
    return {
      x: dragX_2d.value,
      y: dragY_2d.value,
    };
  });

  // --- Paper Tear Paths & Lighting ---
  const tearGeometry = useDerivedValue(() => {
    return getTearGeometry(dragX_tear.value, dragY_tear.value);
  });

  const tearGeometryPath = useDerivedValue(() => {
    return tearGeometry.value.paper;
  });

  const tearFlapGeometryPath = useDerivedValue(() => {
    return tearGeometry.value.flap;
  });

  const tearCreaseLinePath = useDerivedValue(() => {
    const path = Skia.Path.Make();
    const p1 = tearGeometry.value.creaseStart;
    const p2 = tearGeometry.value.creaseEnd;
    if (tearGeometry.value.hasTear) {
      path.moveTo(p1.x, p1.y);
      path.lineTo(p2.x, p2.y);
    }
    return path;
  });

  const tearShadowStart = useDerivedValue(() => {
    const p1 = tearGeometry.value.creaseStart;
    const p2 = tearGeometry.value.creaseEnd;
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    };
  });

  const tearShadowEnd = useDerivedValue(() => {
    const p1 = tearGeometry.value.creaseStart;
    const p2 = tearGeometry.value.creaseEnd;
    const cx = (p1.x + p2.x) / 2;
    const cy = (p1.y + p2.y) / 2;

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);

    // Perpendicular vector pointing towards top-left (revealed side)
    const ux = len > 0.001 ? -dy / len : 0;
    const uy = len > 0.001 ? dx / len : 0;

    return {
      x: cx + 18 * ux,
      y: cy + 18 * uy,
    };
  });

  const tearFibersPath = useDerivedValue(() => {
    const path = Skia.Path.Make();
    const pts = tearGeometry.value.points;
    if (pts.length > 0) {
      path.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        path.lineTo(pts[i].x, pts[i].y);
      }
    }
    return path;
  });

  const flapFibersPath = useDerivedValue(() => {
    const path = Skia.Path.Make();
    const pts = tearGeometry.value.reflectedPoints;
    if (pts.length > 0) {
      path.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        path.lineTo(pts[i].x, pts[i].y);
      }
    }
    return path;
  });

  const tearFlapGradStart = useDerivedValue(() => {
    const p1 = tearGeometry.value.creaseStart;
    const p2 = tearGeometry.value.creaseEnd;
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    };
  });

  const tearFlapGradEnd = useDerivedValue(() => {
    return {
      x: dragX_tear.value,
      y: dragY_tear.value,
    };
  });

  // ─── Style Bindings ────────────────────────────────────────────────────────

  const handleStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: dragX.value - 22 },
        { scale: withSpring(isDragging.value ? 1.15 : 1, SPRINGS.snappy) },
      ],
      opacity: interpolate(dragX.value, [CARD_W - 20, CARD_W], [1, 0]),
    };
  });

  const stripTextStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: dragX.value }],
      width: Math.max(0, CARD_W - dragX.value),
      opacity: interpolate(dragX.value, [CARD_W - 40, CARD_W], [1, 0]),
    };
  });

  const stripTextContentStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: -dragX.value }],
    };
  });

  const cornerHintStyle = useAnimatedStyle(() => {
    const dist = Math.hypot(dragX_2d.value - CARD_W, dragY_2d.value);
    return {
      opacity: interpolate(dist, [0, 20], [1, 0], Extrapolation.CLAMP),
    };
  });

  const tearCornerHintStyle = useAnimatedStyle(() => {
    const dist = Math.hypot(dragX_tear.value, dragY_tear.value);
    return {
      opacity: interpolate(dist, [0, 20], [1, 0], Extrapolation.CLAMP),
    };
  });

  const revealStyle = useAnimatedStyle(() => {
    return {
      opacity: revealProgress.value,
      transform: [{ translateY: interpolate(revealProgress.value, [0, 1], [36, 0]) }],
    };
  });

  const albumScaleStyle = useAnimatedStyle(() => {
    if (variant === 'plastic') {
      return {
        transform: [{ scale: interpolate(dragX.value, [0, CARD_W], [0.97, 1], Extrapolation.CLAMP) }],
      };
    } else if (variant === 'paper') {
      const dist = Math.hypot(dragX_2d.value - CARD_W, dragY_2d.value);
      return {
        transform: [{ scale: interpolate(dist, [0, CARD_W], [0.97, 1], Extrapolation.CLAMP) }],
      };
    } else {
      const dist = Math.hypot(dragX_tear.value, dragY_tear.value);
      return {
        transform: [{ scale: interpolate(dist, [0, CARD_W], [0.97, 1], Extrapolation.CLAMP) }],
      };
    }
  });

  const handleReset = () => {
    revealProgress.value = 0;
    setRevealComplete(false);
    if (variant === 'plastic') {
      dragX.value = withSpring(0, SPRINGS.smooth);
    } else if (variant === 'paper') {
      dragX_2d.value = withSpring(CARD_W, SPRINGS.smooth);
      dragY_2d.value = withSpring(0, SPRINGS.smooth);
    } else {
      dragX_tear.value = withSpring(0, SPRINGS.smooth);
      dragY_tear.value = withSpring(0, SPRINGS.smooth);
    }
  };

  const handleSwitchVariant = (v: 'plastic' | 'paper' | 'tear') => {
    setVariant(v);
    setRevealComplete(false);
    revealProgress.value = 0;
    dragX.value = withSpring(0, SPRINGS.smooth);
    dragX_2d.value = withSpring(CARD_W, SPRINGS.smooth);
    dragY_2d.value = withSpring(0, SPRINGS.smooth);
    dragX_tear.value = withSpring(0, SPRINGS.smooth);
    dragY_tear.value = withSpring(0, SPRINGS.smooth);
  };

  return (
    <ScrollView style={st.root} contentContainerStyle={st.scrollContainer} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={st.header}>
        <Text style={st.headerText}>Now Playing</Text>
        {revealComplete && (
          <Pressable onPress={handleReset} style={st.resetBtn}>
            <RotateCcw size={16} color="#8e8e93" />
            <Text style={st.resetText}>Wrap Album</Text>
          </Pressable>
        )}
      </View>

      {/* 3-Tab Segment Selector */}
      <View style={st.variantSelector}>
        <Pressable
          onPress={() => handleSwitchVariant('plastic')}
          style={[st.variantTab, variant === 'plastic' && st.variantTabActive]}
        >
          <Text style={[st.variantText, variant === 'plastic' && st.variantTextActive]}>
            Plastic
          </Text>
        </Pressable>
        <Pressable
          onPress={() => handleSwitchVariant('paper')}
          style={[st.variantTab, variant === 'paper' && st.variantTabActive]}
        >
          <Text style={[st.variantText, variant === 'paper' && st.variantTextActive]}>
            Paper Curl
          </Text>
        </Pressable>
        <Pressable
          onPress={() => handleSwitchVariant('tear')}
          style={[st.variantTab, variant === 'tear' && st.variantTabActive]}
        >
          <Text style={[st.variantText, variant === 'tear' && st.variantTextActive]}>
            Paper Tear
          </Text>
        </Pressable>
      </View>

      {/* Album Stage */}
      <View style={st.cardShadow}>
        <Animated.View style={[st.cardContainer, albumScaleStyle]}>
          {/* Base Album Cover */}
          <Image
            source={require('@/assets/images/jackboys-album.png')}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />

          {/* Skeuomorphic Protective Layers */}
          {!revealComplete && (
            <GestureDetector gesture={gesture}>
              <View style={StyleSheet.absoluteFill}>
                {variant === 'plastic' && (
                  /* Skia Render Layer - Plastic Wrap */
                  <Canvas style={StyleSheet.absoluteFill}>
                    <Group clip={cardClip}>
                      {/* Glossy overlay */}
                      <Path path={peelPath} color="rgba(255, 255, 255, 0.04)" style="fill" />

                      {/* Reflections */}
                      <Path path={peelPath} style="fill">
                        <LinearGradient
                          start={startVec}
                          end={endVec}
                          colors={[
                            'rgba(255, 255, 255, 0.00)',
                            'rgba(255, 255, 255, 0.32)',
                            'rgba(255, 255, 255, 0.04)',
                            'rgba(255, 255, 255, 0.38)',
                            'rgba(255, 255, 255, 0.00)',
                          ]}
                          positions={[0, 0.22, 0.5, 0.78, 1]}
                        />
                      </Path>

                      {/* Creases */}
                      <Path path={creasePath1} color="rgba(255, 255, 255, 0.12)" style="stroke" strokeWidth={1.5} />
                      <Path path={creasePath2} color="rgba(255, 255, 255, 0.12)" style="stroke" strokeWidth={1.5} />

                      {/* Metallic Strip */}
                      <Path path={stripPath} color="rgba(255, 255, 255, 0.22)" style="fill" />
                    </Group>
                  </Canvas>
                )}

                {variant === 'paper' && (
                  /* Skia Render Layer - Packing Paper Page Curl */
                  <Canvas style={StyleSheet.absoluteFill}>
                    <Group clip={cardClip}>
                      {/* 1. Shadow cast onto revealed artwork */}
                      <Path path={creaseLinePath} style="stroke" strokeWidth={24} strokeCap="round">
                        <LinearGradient
                          start={shadowStart}
                          end={shadowEnd}
                          colors={['rgba(0, 0, 0, 0.45)', 'rgba(0, 0, 0, 0)']}
                        />
                      </Path>

                      {/* 2. Unpeeled Paper Layer with GPU Kraft Shading */}
                      <Path path={paperGeometryPath} style="fill">
                        <Blend mode="multiply">
                          <LinearGradient
                            start={{ x: 0, y: 0 }}
                            end={{ x: CARD_W, y: CARD_H }}
                            colors={['#e8cbb0', '#cfa782']}
                          />
                          <FractalNoise freqX={0.12} freqY={0.12} octaves={4} />
                        </Blend>
                      </Path>

                      {/* 3. The Flap Layer */}
                      <Path path={flapGeometryPath} style="fill">
                        <Blend mode="multiply">
                          <LinearGradient
                            start={flapGradStart}
                            end={flapGradEnd}
                            colors={['#9c7753', '#e0be9b']}
                          />
                          <FractalNoise freqX={0.12} freqY={0.12} octaves={4} />
                        </Blend>
                      </Path>

                      {/* 4. Specular Highlight along fold line */}
                      <Path path={creaseLinePath} color="rgba(255, 255, 255, 0.35)" style="stroke" strokeWidth={2} />
                    </Group>
                  </Canvas>
                )}

                {variant === 'tear' && (
                  /* Skia Render Layer - Procedural Paper Tear */
                  <Canvas style={StyleSheet.absoluteFill}>
                    <Group clip={cardClip}>
                      {/* 1. Inner Tear Shadow */}
                      <Path path={tearCreaseLinePath} style="stroke" strokeWidth={24} strokeCap="round">
                        <LinearGradient
                          start={tearShadowStart}
                          end={tearShadowEnd}
                          colors={['rgba(0, 0, 0, 0.45)', 'rgba(0, 0, 0, 0)']}
                        />
                      </Path>

                      {/* 2. Remaining Packing Paper */}
                      <Path path={tearGeometryPath} style="fill">
                        <Blend mode="multiply">
                          <LinearGradient
                            start={{ x: 0, y: 0 }}
                            end={{ x: CARD_W, y: CARD_H }}
                            colors={['#e8cbb0', '#cfa782']}
                          />
                          <FractalNoise freqX={0.12} freqY={0.12} octaves={4} />
                        </Blend>
                      </Path>

                      {/* 3. Unpeeled Ragged Torn Fibers */}
                      <Path path={tearFibersPath} color="rgba(255, 255, 255, 0.45)" style="stroke" strokeWidth={1.5} />

                      {/* 4. The Flap Layer */}
                      <Path path={tearFlapGeometryPath} style="fill">
                        <Blend mode="multiply">
                          <LinearGradient
                            start={tearFlapGradStart}
                            end={tearFlapGradEnd}
                            colors={['#9c7753', '#e0be9b']}
                          />
                          <FractalNoise freqX={0.12} freqY={0.12} octaves={4} />
                        </Blend>
                      </Path>

                      {/* 5. Flap Ragged Torn Fibers */}
                      <Path path={flapFibersPath} color="rgba(255, 255, 255, 0.55)" style="stroke" strokeWidth={1.5} />

                      {/* 6. Specular Highlight along crease line */}
                      <Path path={tearCreaseLinePath} color="rgba(255, 255, 255, 0.35)" style="stroke" strokeWidth={2} />
                    </Group>
                  </Canvas>
                )}

                {/* Overlay components for Plastic Wrap */}
                {variant === 'plastic' && (
                  <>
                    <Animated.View style={[st.tearStripTextContainer, stripTextStyle]} pointerEvents="none">
                      <Animated.View style={[st.tearStripTextContent, stripTextContentStyle]}>
                        <Text style={st.tearStripText}>Peel to open</Text>
                      </Animated.View>
                    </Animated.View>

                    <Animated.View style={[st.handle, handleStyle]} pointerEvents="none">
                      <Text style={st.handleArrow}>➔</Text>
                    </Animated.View>
                  </>
                )}

                {/* Grab corner hint for Packing Paper (Top Right) */}
                {variant === 'paper' && (
                  <Animated.View style={[st.cornerGrabHint, cornerHintStyle]} pointerEvents="none">
                    <Text style={st.cornerHintText}>DRAG CORNER</Text>
                  </Animated.View>
                )}

                {/* Grab corner hint for Paper Tear (Top Left) */}
                {variant === 'tear' && (
                  <Animated.View style={[st.cornerGrabHintLeft, tearCornerHintStyle]} pointerEvents="none">
                    <Text style={st.cornerHintText}>TEAR HERE</Text>
                  </Animated.View>
                )}
              </View>
            </GestureDetector>
          )}
        </Animated.View>
      </View>

      {/* Revealed Track metadata & List */}
      <Animated.View style={[st.revealArea, revealStyle]}>
        <View style={st.metaContainer}>
          <View style={st.metaLeft}>
            <Text style={st.title}>JACKBOYS</Text>
            <Text style={st.subtitle}>cactus.rylan · 7 tracks · 21m 18s</Text>
          </View>
          <View style={st.playCircle}>
            <Play size={24} color="#000" fill="#000" style={st.playIcon} />
          </View>
        </View>

        {/* Action Button */}
        <Pressable onPress={() => setSaved(!saved)} style={[st.saveBtn, saved && st.saveBtnActive]}>
          {saved ? (
            <>
              <Check size={16} color="#fff" />
              <Text style={st.saveText}>Saved to library</Text>
            </>
          ) : (
            <>
              <Plus size={16} color="#fff" />
              <Text style={st.saveText}>Save to library</Text>
            </>
          )}
        </Pressable>

        {/* Track List */}
        <View style={st.tracklist}>
          {TRACKS.map((t) => (
            <View key={t.num} style={st.trackItem}>
              <Text style={st.trackNum}>{t.num}</Text>
              <View style={st.trackText}>
                <Text style={st.trackTitle}>{t.title}</Text>
                <Text style={st.trackDate}>{t.date}</Text>
              </View>
              <Pressable style={st.trackMenu}>
                <MoreHorizontal size={20} color="#8e8e93" />
              </Pressable>
            </View>
          ))}
        </View>
      </Animated.View>
    </ScrollView>
  );
});

PlasticPeelDemo.displayName = 'PlasticPeelDemo';
export default PlasticPeelDemo;

// ─── Styles ───────────────────────────────────────────────────────────────────

const st = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContainer: {
    alignItems: 'center',
    paddingTop: 54,
    paddingBottom: 48,
    paddingHorizontal: 24,
  },
  header: {
    width: CARD_W,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerText: {
    color: '#8e8e93',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#1c1c1e',
  },
  resetText: {
    color: '#8e8e93',
    fontSize: 11,
    fontWeight: '600',
  },
  variantSelector: {
    flexDirection: 'row',
    backgroundColor: '#1c1c1e',
    borderRadius: 10,
    padding: 2,
    marginBottom: 24,
    width: CARD_W,
  },
  variantTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  variantTabActive: {
    backgroundColor: '#2c2c2e',
  },
  variantText: {
    color: '#8e8e93',
    fontSize: 13,
    fontWeight: '600',
  },
  variantTextActive: {
    color: '#fff',
  },
  cardShadow: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.55,
    shadowRadius: 24,
    elevation: 8,
    backgroundColor: '#18181b',
    marginBottom: 28,
  },
  cardContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  tearStripTextContainer: {
    position: 'absolute',
    top: CARD_H * 0.5 - STRIP_H * 0.5,
    height: STRIP_H,
    overflow: 'hidden',
  },
  tearStripTextContent: {
    width: CARD_W,
    height: STRIP_H,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tearStripText: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  handle: {
    position: 'absolute',
    left: 0,
    top: CARD_H * 0.5 - 22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eb2f2f',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  handleArrow: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cornerGrabHint: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cornerGrabHintLeft: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cornerHintText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  revealArea: {
    width: CARD_W,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metaLeft: {
    flex: 1,
    marginRight: 16,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#8e8e93',
    fontSize: 14,
    marginTop: 4,
  },
  playCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    marginLeft: 3,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1c1c1e',
    marginBottom: 28,
  },
  saveBtnActive: {
    backgroundColor: '#2563eb',
  },
  saveText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  tracklist: {
    width: '100%',
    gap: 16,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  trackNum: {
    color: '#8e8e93',
    fontSize: 14,
    fontWeight: '600',
    width: 24,
  },
  trackText: {
    flex: 1,
  },
  trackTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  trackDate: {
    color: '#8e8e93',
    fontSize: 12,
    marginTop: 2,
  },
  trackMenu: {
    padding: 4,
  },
});
