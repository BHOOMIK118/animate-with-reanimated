/**
 * BookPageCurlAnimation — Cylindrical Physics-Driven Page Turn
 *
 * A highly realistic interactive book page curl animation implementing:
 * 1. Rigid Sheet Constraint: Clamps the dragged touch coordinate using vector distance
 *    solvers relative to the bottom-left spine corner and the top-right corner anchor to prevent stretching.
 * 2. Soft Cylindrical Roll: Replaces the sharp crease line with a dynamic "roll width" gap,
 *    separating the unpeeled page (Layer 2) and flap (Layer 3) paths across a smooth cylinder curve.
 * 3. 3D Volume Shading: Blends three lighting signatures: a soft drop shadow on the next page,
 *    an inner fold shadow under the flap, and a bright specular highlight on the peak of the curl.
 * 4. Perspective Horizontal Compression Matrix: Compresses coordinates on the GPU inside the
 *    reflection group to simulate paper wrapping around a 3D cylindrical surface.
 */

import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Canvas, Path, Skia, LinearGradient, Group, Rect, RoundedRect, Circle, Text as SkiaText, useFont } from '@shopify/react-native-skia';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

// ─── Dimensions & Constants ──────────────────────────────────────────────────

const PAGE_W = 320;
const PAGE_H = 460;

// ─── Mock Page Data ──────────────────────────────────────────────────────────

interface BookPage {
  title: string;
  chapter: string;
  color: string;
  text: string;
}

const BOOK_PAGES: BookPage[] = [
  {
    title: 'The Great Journey',
    chapter: 'CHAPTER 1',
    color: '#1e1b4b',
    text: 'The digital frontier lay before us, vast and silent. Every line of code was a pathway into the unknown.',
  },
  {
    title: 'Perpendicular Crease',
    chapter: 'CHAPTER 2',
    color: '#064e3b',
    text: 'A simple line segment splits the plane. The bisector defines the boundary between what remains and what folds.',
  },
  {
    title: 'GPU Reflections',
    chapter: 'CHAPTER 3',
    color: '#701a75',
    text: 'By mapping coordinates across the crease line, we mirror pixels dynamically on the graphics card.',
  },
  {
    title: 'Three Layer System',
    chapter: 'CHAPTER 4',
    color: '#7c2d12',
    text: 'The background page waits. The current page clings to the spine. The flap flies elastically on top.',
  },
  {
    title: 'Specular Highlights',
    chapter: 'CHAPTER 5',
    color: '#0f172a',
    text: 'A thin, bright stroke along the crease edge catches the light, creating the illusion of 3D volume.',
  },
  {
    title: 'Tactile Physics',
    chapter: 'CHAPTER 6',
    color: '#14532d',
    text: 'Spring constants determine the drag resistance. Real-world paper behaves with structural rigidity.',
  },
  {
    title: 'Fluid Frame Rates',
    chapter: 'CHAPTER 7',
    color: '#581c87',
    text: 'Executing calculations entirely on the UI thread avoids bridge latency and ensures 60 FPS.',
  },
  {
    title: 'Coarse Paper Grain',
    chapter: 'CHAPTER 8',
    color: '#4c1d95',
    text: 'Fractal noise is multiplied over the base gradient, simulating the textured fibers of heavy kraft paper.',
  },
  {
    title: 'The Reader State',
    chapter: 'CHAPTER 9',
    color: '#1e293b',
    text: 'As the page index advances, the book state updates seamlessly to prepare the next sheet for turning.',
  },
  {
    title: 'The End of Book',
    chapter: 'CHAPTER 10',
    color: '#311042',
    text: 'You have completed the manuscript. The page-turn algorithm continues to loop infinitely.',
  },
];

// ─── Skia Page Component ─────────────────────────────────────────────────────

interface SkiaPageProps {
  title: string;
  chapter: string;
  text: string;
  pageNumber: number;
  color: string;
  font: any;
  smallFont: any;
}

const SkiaPage: React.FC<SkiaPageProps> = ({ title, chapter, text, pageNumber, color, font, smallFont }) => {
  return (
    <Group>
      {/* Page Background */}
      <Rect x={0} y={0} width={PAGE_W} height={PAGE_H} color={color} />

      {/* Decorative inner margins */}
      <Rect
        x={12}
        y={12}
        width={PAGE_W - 24}
        height={PAGE_H - 24}
        color="rgba(255, 255, 255, 0.06)"
        style="stroke"
        strokeWidth={1}
      />

      {/* Spine Bind Shading */}
      <Rect x={0} y={0} width={14} height={PAGE_H} color="rgba(0, 0, 0, 0.3)" />
      <Rect x={0} y={0} width={4} height={PAGE_H} color="rgba(0, 0, 0, 0.15)" />

      {/* Chapter Label */}
      {smallFont && (
        <SkiaText
          x={28}
          y={48}
          text={chapter}
          font={smallFont}
          color="rgba(255, 255, 255, 0.45)"
        />
      )}

      {/* Page Title */}
      {font && (
        <SkiaText
          x={28}
          y={80}
          text={title}
          font={font}
          color="#ffffff"
        />
      )}

      {/* Divider */}
      <Rect x={28} y={98} width={PAGE_W - 56} height={1.5} color="rgba(255, 255, 255, 0.15)" />

      {/* Abstract Content illustration wireframe */}
      <Group opacity={0.12}>
        <RoundedRect x={28} y={120} width={PAGE_W - 56} height={150} r={8} color="#ffffff" />
        <Circle cx={PAGE_W / 2} cy={195} r={36} color="#ffffff" style="stroke" strokeWidth={2.5} />
        <Circle cx={PAGE_W / 2} cy={195} r={12} color="#ffffff" />
      </Group>

      {/* Placeholder Text Lines (Rounded bars) */}
      <Group opacity={0.55}>
        <RoundedRect x={28} y={296} width={PAGE_W - 56} height={7} r={3.5} color="#ffffff" />
        <RoundedRect x={28} y={316} width={PAGE_W - 90} height={7} r={3.5} color="#ffffff" />
        <RoundedRect x={28} y={336} width={PAGE_W - 56} height={7} r={3.5} color="#ffffff" />
        <RoundedRect x={28} y={356} width={PAGE_W - 140} height={7} r={3.5} color="#ffffff" />
      </Group>

      {/* Real Text Snippet */}
      {smallFont && (
        <SkiaText
          x={28}
          y={396}
          text={text.length > 36 ? text.substring(0, 36) + '...' : text}
          font={smallFont}
          color="rgba(255, 255, 255, 0.7)"
        />
      )}

      {/* Footer Page Number */}
      {smallFont && (
        <SkiaText
          x={PAGE_W - 44}
          y={PAGE_H - 24}
          text={`${pageNumber}`}
          font={smallFont}
          color="#ffffff"
          opacity={0.8}
        />
      )}
    </Group>
  );
};

// ─── Crease Geometry Generator Worklet ───────────────────────────────────────

const getPageGeometry = (x: number, y: number, w: number, h: number) => {
  'worklet';

  // If not dragged (corner is at rest), return the entire page unpeeled with no roll
  if (x >= w - 1 && y >= h - 1) {
    const paper = Skia.Path.Make();
    paper.addRect(Skia.XYWHRect(0, 0, w, h));
    const flap = Skia.Path.Make();
    const roll = Skia.Path.Make();
    return {
      paper,
      flap,
      roll,
      creaseStart: { x: w, y: h },
      creaseEnd: { x: w, y: h },
      creaseStartFlap: { x: w, y: h },
      creaseEndFlap: { x: w, y: h },
      midpointUnpeeled: { x: w, y: h },
      midpointFlap: { x: w, y: h },
      hasFold: false,
    };
  }

  // Base crease perpendicular bisector equations
  const a = w - x;
  const b = h - y;
  const ab2 = a * a + b * b;
  const len = Math.hypot(a, b);
  if (len < 0.1) {
    const paper = Skia.Path.Make();
    paper.addRect(Skia.XYWHRect(0, 0, w, h));
    const flap = Skia.Path.Make();
    const roll = Skia.Path.Make();
    return {
      paper,
      flap,
      roll,
      creaseStart: { x: w, y: h },
      creaseEnd: { x: w, y: h },
      creaseStartFlap: { x: w, y: h },
      creaseEndFlap: { x: w, y: h },
      midpointUnpeeled: { x: w, y: h },
      midpointFlap: { x: w, y: h },
      hasFold: false,
    };
  }

  // Crease line passes through midpoint mx, my
  const mx = (w + x) / 2;
  const my = (h + y) / 2;
  const c = a * mx + b * my;

  // Dynamic roll width (cylinder size) scales based on horizontal peel progression
  const progress = Math.max(0, Math.min(1, (w - x) / (2 * w)));
  const rollWidth = 24 * Math.sin(progress * Math.PI);
  const offset = rollWidth / 2;

  // Shift crease backwards (towards spine) for unpeeled page
  const cUnpeeled = c - offset * len;
  // Shift crease forwards (towards finger) for flap boundary
  const cFlap = c + offset * len;

  const getIntersections = (threshold: number) => {
    const pts: { x: number; y: number; edge: number }[] = [];
    // Edge 0: Top Edge (Y = 0)
    if (Math.abs(a) > 0.001) {
      const xTop = threshold / a;
      if (xTop >= -0.01 && xTop <= w + 0.01) {
        pts.push({ x: Math.max(0, Math.min(w, xTop)), y: 0, edge: 0 });
      }
    }
    // Edge 1: Right Edge (X = w)
    if (Math.abs(b) > 0.001) {
      const yRight = (threshold - a * w) / b;
      if (yRight >= -0.01 && yRight <= h + 0.01) {
        pts.push({ x: w, y: Math.max(0, Math.min(h, yRight)), edge: 1 });
      }
    }
    // Edge 2: Bottom Edge (Y = h)
    if (Math.abs(a) > 0.001) {
      const xBottom = (threshold - b * h) / a;
      if (xBottom >= -0.01 && xBottom <= w + 0.01) {
        pts.push({ x: Math.max(0, Math.min(w, xBottom)), y: h, edge: 2 });
      }
    }
    // Edge 3: Left Edge (X = 0)
    if (Math.abs(b) > 0.001) {
      const yLeft = threshold / b;
      if (yLeft >= -0.01 && yLeft <= h + 0.01) {
        pts.push({ x: 0, y: Math.max(0, Math.min(h, yLeft)), edge: 3 });
      }
    }

    // Deduplicate intersection coordinates
    const unique: { x: number; y: number; edge: number }[] = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      let dup = false;
      for (let j = 0; j < unique.length; j++) {
        const u = unique[j];
        if (Math.hypot(p.x - u.x, p.y - u.y) < 0.1) {
          dup = true;
          break;
        }
      }
      if (!dup) unique.push(p);
    }
    return unique;
  };

  const ptsUnpeeled = getIntersections(cUnpeeled);
  const ptsFlap = getIntersections(cFlap);

  // If boundary conditions fail to intersect correctly, fall back to flat page
  if (ptsUnpeeled.length < 2 || ptsFlap.length < 2) {
    const paper = Skia.Path.Make();
    paper.addRect(Skia.XYWHRect(0, 0, w, h));
    const flap = Skia.Path.Make();
    const roll = Skia.Path.Make();
    return {
      paper,
      flap,
      roll,
      creaseStart: { x: w, y: h },
      creaseEnd: { x: w, y: h },
      creaseStartFlap: { x: w, y: h },
      creaseEndFlap: { x: w, y: h },
      midpointUnpeeled: { x: w, y: h },
      midpointFlap: { x: w, y: h },
      hasFold: false,
    };
  }

  // Construct Unpeeled Polygon (Layer 2)
  const dUnpeeled = (px: number, py: number) => a * px + b * py - cUnpeeled;
  const corners = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];

  const unpeeledPoints: { x: number; y: number }[] = [];
  for (let edge = 0; edge < 4; edge++) {
    const startCorner = corners[edge];
    if (dUnpeeled(startCorner.x, startCorner.y) <= 0) {
      unpeeledPoints.push(startCorner);
    }
    for (let i = 0; i < ptsUnpeeled.length; i++) {
      const ipt = ptsUnpeeled[i];
      if (ipt.edge === edge) {
        unpeeledPoints.push(ipt);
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

  // Construct Flap Polygon (Layer 3)
  const dFlap = (px: number, py: number) => a * px + b * py - cFlap;
  const foldedPoints: { x: number; y: number }[] = [];
  for (let edge = 0; edge < 4; edge++) {
    const startCorner = corners[edge];
    if (dFlap(startCorner.x, startCorner.y) > 0) {
      foldedPoints.push(startCorner);
    }
    for (let i = 0; i < ptsFlap.length; i++) {
      const ipt = ptsFlap[i];
      if (ipt.edge === edge) {
        foldedPoints.push(ipt);
      }
    }
  }

  const reflect = (px: number, py: number) => {
    const dist = a * px + b * py - c;
    return {
      x: px - (2 * dist * a) / ab2,
      y: py - (2 * dist * b) / ab2,
    };
  };

  const flap = Skia.Path.Make();
  if (foldedPoints.length > 2) {
    const reflectedPoints = foldedPoints.map((pt) => {
      const isIntersection =
        Math.hypot(pt.x - ptsFlap[0].x, pt.y - ptsFlap[0].y) < 0.1 ||
        Math.hypot(pt.x - ptsFlap[1].x, pt.y - ptsFlap[1].y) < 0.1;
      return isIntersection ? pt : reflect(pt.x, pt.y);
    });

    flap.moveTo(reflectedPoints[0].x, reflectedPoints[0].y);
    for (let i = 1; i < reflectedPoints.length; i++) {
      flap.lineTo(reflectedPoints[i].x, reflectedPoints[i].y);
    }
    flap.close();
  }

  // Construct Cylindrical Roll Quad (Bridging unpeeled crease to flap crease)
  const roll = Skia.Path.Make();
  roll.moveTo(ptsUnpeeled[0].x, ptsUnpeeled[0].y);
  roll.lineTo(ptsUnpeeled[1].x, ptsUnpeeled[1].y);
  roll.lineTo(ptsFlap[1].x, ptsFlap[1].y);
  roll.lineTo(ptsFlap[0].x, ptsFlap[0].y);
  roll.close();

  const midpointUnpeeled = {
    x: (ptsUnpeeled[0].x + ptsUnpeeled[1].x) / 2,
    y: (ptsUnpeeled[0].y + ptsUnpeeled[1].y) / 2,
  };

  const midpointFlap = {
    x: (ptsFlap[0].x + ptsFlap[1].x) / 2,
    y: (ptsFlap[0].y + ptsFlap[1].y) / 2,
  };

  return {
    paper,
    flap,
    roll,
    creaseStart: ptsUnpeeled[0],
    creaseEnd: ptsUnpeeled[1],
    creaseStartFlap: ptsFlap[0],
    creaseEndFlap: ptsFlap[1],
    midpointUnpeeled,
    midpointFlap,
    hasFold: true,
  };
};

// ─── Main Component ──────────────────────────────────────────────────────────

export const BookPageCurlAnimation: React.FC = () => {
  const [pageIndex, setPageIndex] = useState(0);

  // Load custom typography
  const font = useFont(require('../../../assets/fonts/SpaceMono-Regular.ttf'), 20);
  const smallFont = useFont(require('../../../assets/fonts/SpaceMono-Regular.ttf'), 12);

  // Reanimated Shared Values
  const dragX = useSharedValue(PAGE_W);
  const dragY = useSharedValue(PAGE_H);
  const isDragging = useSharedValue(false);

  const startX = useSharedValue(PAGE_W);
  const startY = useSharedValue(PAGE_H);

  const handlePageTurnComplete = () => {
    setPageIndex((prev) => Math.min(BOOK_PAGES.length - 2, prev + 1));
    dragX.value = PAGE_W;
    dragY.value = PAGE_H;
  };

  // ─── Gesture Setup with Rigid Constraint Solver ───────────────────────────

  const gesture = Gesture.Pan()
    .onStart(() => {
      'worklet';
      isDragging.value = true;
      startX.value = dragX.value;
      startY.value = dragY.value;
    })
    .onUpdate((e) => {
      'worklet';
      const tx = startX.value + e.translationX;
      const ty = startY.value + e.translationY;

      let cx = tx;
      let cy = ty;

      // 1. Rigid Constraint: Distance from spine base (0, PAGE_H) cannot exceed PAGE_W
      const dxSpine = cx - 0;
      const dySpine = cy - PAGE_H;
      const distSpine = Math.hypot(dxSpine, dySpine);
      if (distSpine > PAGE_W) {
        cx = (dxSpine / distSpine) * PAGE_W;
        cy = PAGE_H + (dySpine / distSpine) * PAGE_W;
      }

      // 2. Rigid Constraint: Distance from top-right corner (PAGE_W, 0) cannot exceed page diagonal
      const maxDiag = Math.hypot(PAGE_W, PAGE_H);
      const dxTR = cx - PAGE_W;
      const dyTR = cy - 0;
      const distTR = Math.hypot(dxTR, dyTR);
      if (distTR > maxDiag) {
        cx = PAGE_W + (dxTR / distTR) * maxDiag;
        cy = (dyTR / distTR) * maxDiag;
      }

      // 3. Prevent reverse curls or extreme out-of-screen layout clipping
      cx = Math.max(-PAGE_W * 0.15, Math.min(PAGE_W, cx));
      cy = Math.max(PAGE_H * 0.1, Math.min(PAGE_H * 1.5, cy));

      dragX.value = cx;
      dragY.value = cy;
    })
    .onEnd((e) => {
      'worklet';
      isDragging.value = false;
      const x = dragX.value;
      const velocity = e.velocityX;

      if (x < PAGE_W * 0.45 || velocity < -450) {
        // Complete the page turn
        dragX.value = withSpring(-PAGE_W * 1.15, SPRINGS.smooth);
        dragY.value = withSpring(PAGE_H, SPRINGS.smooth, (finished) => {
          'worklet';
          if (finished) {
            runOnJS(handlePageTurnComplete)();
          }
        });
      } else {
        // Cancel the curl and snap back
        dragX.value = withSpring(PAGE_W, SPRINGS.smooth);
        dragY.value = withSpring(PAGE_H, SPRINGS.smooth);
      }
    });

  const handlePrevPage = () => {
    if (pageIndex > 0) {
      setPageIndex((prev) => prev - 1);
      dragX.value = PAGE_W;
      dragY.value = PAGE_H;
    }
  };

  const handleReset = () => {
    setPageIndex(0);
    dragX.value = PAGE_W;
    dragY.value = PAGE_H;
  };

  // ─── Skia Geometry Derived Values ──────────────────────────────────────────

  const pageGeometry = useDerivedValue(() => {
    return getPageGeometry(dragX.value, dragY.value, PAGE_W, PAGE_H);
  });

  const paperGeometryPath = useDerivedValue(() => {
    return pageGeometry.value.paper;
  });

  const flapGeometryPath = useDerivedValue(() => {
    return pageGeometry.value.flap;
  });

  const rollPath = useDerivedValue(() => {
    return pageGeometry.value.roll;
  });

  const creaseLinePathUnpeeled = useDerivedValue(() => {
    const path = Skia.Path.Make();
    const p1 = pageGeometry.value.creaseStart;
    const p2 = pageGeometry.value.creaseEnd;
    if (pageGeometry.value.hasFold) {
      path.moveTo(p1.x, p1.y);
      path.lineTo(p2.x, p2.y);
    }
    return path;
  });

  const creaseLinePathFlap = useDerivedValue(() => {
    const path = Skia.Path.Make();
    const p1 = pageGeometry.value.creaseStartFlap;
    const p2 = pageGeometry.value.creaseEndFlap;
    if (pageGeometry.value.hasFold) {
      path.moveTo(p1.x, p1.y);
      path.lineTo(p2.x, p2.y);
    }
    return path;
  });

  // Roll Lighting Vectors
  const rollGradStart = useDerivedValue(() => {
    return pageGeometry.value.midpointUnpeeled;
  });

  const rollGradEnd = useDerivedValue(() => {
    return pageGeometry.value.midpointFlap;
  });

  // Layer 1 Drop Shadow vectors (starting at flap crease, extending bottom-right)
  const shadowStart = useDerivedValue(() => {
    return pageGeometry.value.midpointFlap;
  });

  const shadowEnd = useDerivedValue(() => {
    const mx = pageGeometry.value.midpointFlap.x;
    const my = pageGeometry.value.midpointFlap.y;

    const dx = PAGE_W - dragX.value;
    const dy = PAGE_H - dragY.value;
    const len = Math.hypot(dx, dy);

    const ux = len > 0.001 ? dx / len : 0;
    const uy = len > 0.001 ? dy / len : 0;

    return {
      x: mx + 32 * ux,
      y: my + 32 * uy,
    };
  });

  // Flap gradient lighting vectors
  const flapGradStart = useDerivedValue(() => {
    return pageGeometry.value.midpointFlap;
  });

  const flapGradEnd = useDerivedValue(() => {
    return {
      x: dragX.value,
      y: dragY.value,
    };
  });

  // 2D Reflection Matrix with Horizontal Compression (f = 1.72) to simulate wrapping
  const reflectionMatrix = useDerivedValue(() => {
    const w = PAGE_W;
    const h = PAGE_H;
    const x = dragX.value;
    const y = dragY.value;

    if (x >= w - 1 && y >= h - 1) {
      return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    }

    const a = w - x;
    const b = h - y;
    const ab2 = a * a + b * b;
    if (ab2 < 0.01) return [1, 0, 0, 0, 1, 0, 0, 0, 1];

    const c = ab2 / 2 + a * x + b * y;

    // Use 1.72 instead of 2.0 to horizontally compress texture close to crease line
    const f = 1.72;

    const m00 = 1 - (f * a * a) / ab2;
    const m01 = -(f * a * b) / ab2;
    const m02 = (f * a * c) / ab2;

    const m10 = -(f * a * b) / ab2;
    const m11 = 1 - (f * b * b) / ab2;
    const m12 = (f * b * c) / ab2;

    return [
      m00, m01, m02,
      m10, m11, m12,
      0,   0,   1
    ];
  });

  const cornerHintStyle = useAnimatedStyle(() => {
    const dist = Math.hypot(dragX.value - PAGE_W, dragY.value - PAGE_H);
    return {
      opacity: Math.max(0, 1 - dist / 30),
    };
  });

  return (
    <View style={st.root}>
      {/* Header controls */}
      <View style={st.header}>
        <View style={st.headerTitleRow}>
          <Text style={st.headerTitle}>Premium E-Reader</Text>
          <Text style={st.pageIndicator}>
            PAGE {pageIndex + 1} OF {BOOK_PAGES.length}
          </Text>
        </View>
        <View style={st.controls}>
          <Pressable
            onPress={handlePrevPage}
            disabled={pageIndex === 0}
            style={[st.controlBtn, pageIndex === 0 && st.controlBtnDisabled]}
          >
            <ChevronLeft size={16} color={pageIndex === 0 ? '#4b5563' : '#fff'} />
            <Text style={[st.controlText, pageIndex === 0 && st.controlTextDisabled]}>Prev</Text>
          </Pressable>
          <Pressable onPress={handleReset} style={st.controlBtn}>
            <RotateCcw size={14} color="#fff" />
            <Text style={st.controlText}>Reset</Text>
          </Pressable>
        </View>
      </View>

      {/* Book Mockup Stage */}
      <View style={st.stage}>
        <View style={st.bookFrame}>
          <GestureDetector gesture={gesture}>
            <View style={st.pageContainer}>
              <Canvas style={StyleSheet.absoluteFill}>
                {/* LAYER 1 (Bottom): The Next Page */}
                <SkiaPage
                  title={BOOK_PAGES[pageIndex + 1].title}
                  chapter={BOOK_PAGES[pageIndex + 1].chapter}
                  text={BOOK_PAGES[pageIndex + 1].text}
                  pageNumber={pageIndex + 2}
                  color={BOOK_PAGES[pageIndex + 1].color}
                  font={font}
                  smallFont={smallFont}
                />

                {/* Soft Drop Shadow Cast on Next Page */}
                <Path path={creaseLinePathFlap} style="stroke" strokeWidth={32} strokeCap="round">
                  <LinearGradient
                    start={shadowStart}
                    end={shadowEnd}
                    colors={['rgba(0, 0, 0, 0.45)', 'rgba(0, 0, 0, 0)']}
                  />
                </Path>

                {/* LAYER 2 (Middle): Current Page (Clipped to Unpeeled Part) */}
                <Group clip={paperGeometryPath}>
                  <SkiaPage
                    title={BOOK_PAGES[pageIndex].title}
                    chapter={BOOK_PAGES[pageIndex].chapter}
                    text={BOOK_PAGES[pageIndex].text}
                    pageNumber={pageIndex + 1}
                    color={BOOK_PAGES[pageIndex].color}
                    font={font}
                    smallFont={smallFont}
                  />
                </Group>

                {/* LAYER 3 (Top): Reflected Flap (Clipped to Folded Boundary) */}
                <Group matrix={reflectionMatrix} clip={flapGeometryPath}>
                  <SkiaPage
                    title={BOOK_PAGES[pageIndex].title}
                    chapter={BOOK_PAGES[pageIndex].chapter}
                    text={BOOK_PAGES[pageIndex].text}
                    pageNumber={pageIndex + 1}
                    color={BOOK_PAGES[pageIndex].color}
                    font={font}
                    smallFont={smallFont}
                  />
                </Group>

                {/* The Dynamic Cylindrical Roll Mesh */}
                {/* First draw it filled with current page color */}
                <Path path={rollPath} style="fill" color={BOOK_PAGES[pageIndex].color} />
                {/* Overlay with 3D cylindrical lighting signature */}
                <Path path={rollPath} style="fill">
                  <LinearGradient
                    start={rollGradStart}
                    end={rollGradEnd}
                    colors={['rgba(0, 0, 0, 0.45)', 'rgba(255, 255, 255, 0.35)', 'rgba(0, 0, 0, 0.75)']}
                    positions={[0, 0.45, 1]}
                  />
                </Path>

                {/* Specular Highlight along curl peak */}
                <Path path={creaseLinePathUnpeeled} color="rgba(255, 255, 255, 0.35)" style="stroke" strokeWidth={1.5} />
              </Canvas>

              {/* Grab Hint Indicator */}
              <Animated.View style={[st.cornerGrabHint, cornerHintStyle]} pointerEvents="none">
                <Text style={st.hintText}>PEEL TO TURN</Text>
                <ChevronRight size={12} color="rgba(255, 255, 255, 0.6)" />
              </Animated.View>
            </View>
          </GestureDetector>
        </View>
      </View>

      {/* Explanatory Footer Card */}
      <View style={st.footerCard}>
        <Text style={st.footerTitle}>Cylindrical Roll Mathematics</Text>
        <Text style={st.footerBody}>
          This refactored model constrains coordinates along rigid circular arcs using bottom-left and top-right anchors. Crease thresholds are dynamically split by a variable roll width to construct a curved bridge, while a scaled reflection matrix performs horizontal coordinate compression to simulate 3D cylindrical volume wrapping.
        </Text>
      </View>
    </View>
  );
};

const st = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0c0a0f',
    alignItems: 'center',
    paddingTop: 54,
    paddingHorizontal: 20,
  },
  header: {
    width: PAGE_W,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitleRow: {
    flexDirection: 'column',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  pageIndicator: {
    color: '#8e8e93',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    gap: 8,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1e1b4b',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#312e81',
  },
  controlBtnDisabled: {
    backgroundColor: '#111827',
    borderColor: '#1f2937',
  },
  controlText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  controlTextDisabled: {
    color: '#4b5563',
  },
  stage: {
    width: PAGE_W,
    height: PAGE_H,
    marginBottom: 24,
  },
  bookFrame: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    backgroundColor: '#111',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.65,
    shadowRadius: 28,
    elevation: 10,
    overflow: 'hidden',
  },
  pageContainer: {
    flex: 1,
    position: 'relative',
  },
  cornerGrabHint: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  hintText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  footerCard: {
    width: PAGE_W,
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  footerTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  footerBody: {
    color: '#9ca3af',
    fontSize: 11,
    lineHeight: 16,
  },
});

export default BookPageCurlAnimation;
