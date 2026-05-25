/**
 * SynthwaveSpaceGame — Gyroscope-Controlled Spaceship Game
 *
 * Full game loop using Skia Canvas + Reanimated useFrameCallback.
 * Navigation: phone accelerometer (tilt to move).
 * Background: procedural synthwave perspective grid + stars + sun.
 * Gameplay: dodge obstacles, collect shields, survive as long as possible.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { Canvas, Skia, Path } from '@shopify/react-native-skia';
import { useSharedValue, useFrameCallback, runOnJS, useDerivedValue } from 'react-native-reanimated';
import { Accelerometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

// Import subcomponents
import SkyBackground from './synthwaveGame/SkyBackground';
import GroundGrid from './synthwaveGame/GroundGrid';
import ObstaclesLayer from './synthwaveGame/ObstaclesLayer';
import Spaceship from './synthwaveGame/Spaceship';
import GameOverlay from './synthwaveGame/GameOverlay';

// ─── Screen & Game Constants ─────────────────────────────────────────────────

const { width: SW, height: SH } = Dimensions.get('window');

const SHIP_W = 28;
const SHIP_H = 38;
const MAX_LIVES = 3;
const OBSTACLE_SPEED_BASE = 3.5;
const OBSTACLE_SPAWN_INTERVAL = 45; // frames
const SHIELD_DURATION = 300; // frames
const GRID_LINES_V = 12;
const HORIZON_Y = SH * 0.42;
const GRID_LINES_H = 16;

type GamePhase = 'idle' | 'playing' | 'paused' | 'dead';

interface Obstacle {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  color: string;
  isShield: boolean;
  isBlaster?: boolean;
  dead?: boolean;
}

interface Bullet {
  id: number;
  x: number;
  y: number;
  speed: number;
  dead?: boolean;
}

const OBSTACLE_COLORS = ['#ff2d78', '#c026d3', '#7c3aed', '#0ea5e9', '#f59e0b'];

const buildShipPath = (cx: number, cy: number) => {
  'worklet';
  const p = Skia.Path.Make();
  p.moveTo(cx, cy - SHIP_H / 2);
  p.lineTo(cx - SHIP_W / 2, cy + SHIP_H / 2);
  p.lineTo(cx - SHIP_W / 6, cy + SHIP_H / 4);
  p.lineTo(cx, cy + SHIP_H / 3);
  p.lineTo(cx + SHIP_W / 6, cy + SHIP_H / 4);
  p.lineTo(cx + SHIP_W / 2, cy + SHIP_H / 2);
  p.close();
  return p;
};

export const SynthwaveSpaceGame = () => {
  // ── Game Phase & Score (JS thread state, only updated on events) ──────────
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [highScore, setHighScore] = useState(0);
  const [difficultyMode, setDifficultyMode] = useState<'easy' | 'medium' | 'hard'>('medium');

  // ── Shared values: read/written exclusively on UI thread ──────────────────
  const phaseSV = useSharedValue<GamePhase>('idle');
  const shipX = useSharedValue(SW / 2);
  const shipY = useSharedValue(SH * 0.72);
  const shieldFrames = useSharedValue(0);
  const blasterFrames = useSharedValue(0);
  const frameCount = useSharedValue(0);
  const difficultyLevel = useSharedValue(1);
  const accelX = useSharedValue(0);
  const obstaclesSV = useSharedValue<Obstacle[]>([]);
  const obstacleCounter = useSharedValue(0);
  const scoreSV = useSharedValue(0);
  const livesSV = useSharedValue(MAX_LIVES);
  const gridOffset = useSharedValue(0);
  const bulletsSV = useSharedValue<Bullet[]>([]);
  const bulletCounter = useSharedValue(0);
  const isShooting = useSharedValue(false);
  const lastShotFrame = useSharedValue(0);

  // ── Difficulty configuration values (UI thread accessible) ────────────────
  const obstacleSpeedBase = useSharedValue(3.5);
  const obstacleSpawnInterval = useSharedValue(45);
  const shieldSpawnChance = useSharedValue(0.08);

  // ── JS-thread callbacks (called via runOnJS) ──────────────────────────────

  const handleGameOver = useCallback((finalScore: number) => {
    setPhase('dead');
    setHighScore((h) => Math.max(h, finalScore));
  }, []);

  const handleLifeLost = useCallback((remainingLives: number) => {
    setLives(remainingLives);
    if (remainingLives > 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, []);

  const handleShieldCollected = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const handleBlasterCollected = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const handleShoot = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleObstacleDestroyed = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, []);

  // ── Accelerometer subscription ────────────────────────────────────────────

  useEffect(() => {
    Accelerometer.setUpdateInterval(16);
    const sub = Accelerometer.addListener(({ x }) => {
      // x is in [-1, 1], positive = tilt right
      accelX.value = x;
    });
    return () => sub.remove();
  }, []);

  // ── Game loop (UI thread frame callback) ──────────────────────────────────

  useFrameCallback((info) => {
    'worklet';
    if (phaseSV.value !== 'playing') return;

    const fc = frameCount.value + 1;
    frameCount.value = fc;

    // Difficulty ramps every 300 frames
    difficultyLevel.value = 1 + Math.floor(fc / 300) * 0.5;

    // Scroll perspective grid lines downwards to simulate forward motion
    const baseGridSpeed = 0.02;
    const currentGridSpeed = baseGridSpeed * difficultyLevel.value;
    let nextOffset = gridOffset.value + currentGridSpeed;
    if (nextOffset >= 1.0) {
      nextOffset -= 1.0;
    }
    gridOffset.value = nextOffset;

    // Move ship based on accelerometer tilt
    const tiltDelta = accelX.value * -14;
    const nx = Math.max(SHIP_W / 2 + 4, Math.min(SW - SHIP_W / 2 - 4, shipX.value + tiltDelta));
    shipX.value = nx;

    // Tick score and update React HUD score state occasionally
    const nextScore = scoreSV.value + 1;
    scoreSV.value = nextScore;
    if (fc % 10 === 0) {
      runOnJS(setScore)(nextScore);
    }

    // Auto-fire bullets while holding down and powered up
    if (isShooting.value && phaseSV.value === 'playing' && blasterFrames.value > 0) {
      if (fc - lastShotFrame.value > 8) { // fire every 8 frames (~130ms)
        lastShotFrame.value = fc;
        runOnJS(handleShoot)();
        const newBullet: Bullet = {
          id: bulletCounter.value,
          x: shipX.value,
          y: shipY.value - SHIP_H / 2,
          speed: 18,
        };
        bulletCounter.value += 1;
        bulletsSV.value = [...bulletsSV.value, newBullet];
      }
    }

    // Spawn obstacles entirely on the UI thread
    const spawnInterval = Math.max(18, obstacleSpawnInterval.value - difficultyLevel.value * 6);
    if (fc % Math.floor(spawnInterval) === 0) {
      let isShield = false;
      let isBlaster = false;
      if (Math.random() < shieldSpawnChance.value) {
        if (Math.random() < 0.5) {
          isShield = true;
        } else {
          isBlaster = true;
        }
      }

      const w = (isShield || isBlaster) ? 22 : 30 + Math.random() * 60;
      const h = (isShield || isBlaster) ? 22 : 18 + Math.random() * 40;
      const margin = 20;
      const x = margin + Math.random() * (SW - w - margin * 2);
      const speed = obstacleSpeedBase.value + difficultyLevel.value * 0.6 + Math.random() * 1.5;
      const color = isShield
        ? '#00ffcc'
        : isBlaster
        ? '#ff00ff'
        : OBSTACLE_COLORS[Math.floor(Math.random() * OBSTACLE_COLORS.length)];

      const newObs: Obstacle = {
        id: obstacleCounter.value,
        x, y: -h - 10,
        w, h,
        speed,
        color,
        isShield,
        isBlaster,
      };
      obstacleCounter.value = obstacleCounter.value + 1;
      obstaclesSV.value = [...obstaclesSV.value, newObs];
    }

    // Tick shield and blaster duration / hit invincibility
    if (shieldFrames.value > 0) {
      shieldFrames.value = shieldFrames.value - 1;
    }
    if (blasterFrames.value > 0) {
      blasterFrames.value = blasterFrames.value - 1;
    }

    // Process bullets and bullet-obstacle collisions
    const currentBullets = bulletsSV.value.map(b => ({ ...b }));
    const currentObs = obstaclesSV.value.map(o => ({ ...o }));

    for (let i = 0; i < currentBullets.length; i++) {
      const b = currentBullets[i];
      b.y -= b.speed;
      if (b.y < -50) b.dead = true;
      if (b.dead) continue;

      for (let j = 0; j < currentObs.length; j++) {
        const o = currentObs[j];
        if (o.dead || o.isShield || o.isBlaster) continue;

        const overlapX = b.x > o.x - 4 && b.x < o.x + o.w + 4;
        const overlapY = b.y > o.y - 15 && b.y < o.y + o.h + 15;

        if (overlapX && overlapY) {
          b.dead = true;
          o.dead = true;
          runOnJS(handleObstacleDestroyed)();
          const nextScore = scoreSV.value + 5;
          scoreSV.value = nextScore;
          runOnJS(setScore)(nextScore);
          break;
        }
      }
    }
    bulletsSV.value = currentBullets.filter(b => !b.dead);

    const sx = shipX.value;
    const sy = shipY.value;

    const alive: Obstacle[] = [];
    let hitDetected = false;

    for (let i = 0; i < currentObs.length; i++) {
      const o = currentObs[i];
      if (o.dead) continue;
      
      o.y += o.speed;

      if (o.y > SH + 60) continue; // cull offscreen

      // AABB collision check
      const overlapX = sx > o.x - SHIP_W / 2 && sx < o.x + o.w + SHIP_W / 2;
      const overlapY = sy > o.y - SHIP_H / 2 && sy < o.y + o.h + SHIP_H / 2;

      if (overlapX && overlapY) {
        if (o.isShield) {
          shieldFrames.value = SHIELD_DURATION;
          runOnJS(handleShieldCollected)();
          continue; // consume shield
        } else if (o.isBlaster) {
          blasterFrames.value = SHIELD_DURATION;
          runOnJS(handleBlasterCollected)();
          continue; // consume blaster
        } else if (shieldFrames.value <= 0) {
          hitDetected = true;
          shieldFrames.value = 90; // brief invincibility frames
          continue; // destroy obstacle
        }
      }
      alive.push(o);
    }
    obstaclesSV.value = alive;

    if (hitDetected) {
      const nextLives = Math.max(0, livesSV.value - 1);
      livesSV.value = nextLives;
      runOnJS(handleLifeLost)(nextLives);
      if (nextLives <= 0) {
        phaseSV.value = 'dead';
        runOnJS(handleGameOver)(scoreSV.value);
      }
    }
  });

  // ── Derived paths & positions (avoids reading value during render) ────────

  const shipXVal = useDerivedValue(() => shipX.value);
  const shipYVal = useDerivedValue(() => shipY.value);

  const shipPath = useDerivedValue(() => buildShipPath(shipX.value, shipY.value));
  const shipColor = useDerivedValue(() => (shieldFrames.value > 0 ? '#00ffcc' : '#e0e0ff'));
  const shipStrokeColor = useDerivedValue(() => (shieldFrames.value > 0 ? '#00ffcc' : '#7c3aed'));
  const shieldAuraColor = useDerivedValue(() => (shieldFrames.value > 30 || (shieldFrames.value > 0 && Math.floor(shieldFrames.value / 4) % 2 === 0) ? 'rgba(0, 255, 204, 0.22)' : 'rgba(0,0,0,0)'));
  const shieldAuraRadius = useDerivedValue(() => (shieldFrames.value > 0 ? SHIP_W + 10 : 0));
  const engineGlowCx = useDerivedValue(() => shipX.value);
  const engineGlowCy = useDerivedValue(() => shipY.value + SHIP_H / 2 + 4);
  const cockpitCx = useDerivedValue(() => shipX.value);
  const cockpitCy = useDerivedValue(() => shipY.value - 4);

  // Generate dynamic obstacles path
  const obstaclesPath = useDerivedValue(() => {
    const p = Skia.Path.Make();
    const current = obstaclesSV.value;
    for (let i = 0; i < current.length; i++) {
      const o = current[i];
      if (!o.isShield && !o.dead) {
        p.addRect({ x: o.x, y: o.y, width: o.w, height: o.h });
      }
    }
    return p;
  });

  // Generate dynamic bullets path
  const bulletsPath = useDerivedValue(() => {
    const p = Skia.Path.Make();
    const current = bulletsSV.value;
    for (let i = 0; i < current.length; i++) {
      const b = current[i];
      p.moveTo(b.x, b.y);
      p.lineTo(b.x, b.y + 15);
    }
    return p;
  });

  // Generate dynamic shield pickups path
  const shieldPickupsPath = useDerivedValue(() => {
    const p = Skia.Path.Make();
    const current = obstaclesSV.value;
    for (let i = 0; i < current.length; i++) {
      const o = current[i];
      if (o.isShield) {
        p.addCircle(o.x + o.w / 2, o.y + o.h / 2, 11);
      }
    }
    return p;
  });

  // Generate dynamic blaster pickups path
  const blasterPickupsPath = useDerivedValue(() => {
    const p = Skia.Path.Make();
    const current = obstaclesSV.value;
    for (let i = 0; i < current.length; i++) {
      const o = current[i];
      if (o.isBlaster) {
        p.addCircle(o.x + o.w / 2, o.y + o.h / 2, 11);
      }
    }
    return p;
  });

  // Dynamically moving horizontal lines path
  const gridPath = useDerivedValue(() => {
    const p = Skia.Path.Make();

    // 1. Draw vertical perspective lines (static)
    for (let i = 0; i <= GRID_LINES_V; i++) {
      const t = i / GRID_LINES_V;
      const topX = SW * t;
      const botX = SW * t;
      p.moveTo(SW / 2 + (topX - SW / 2) * 0.05, HORIZON_Y);
      p.lineTo(botX, SH + 10);
    }

    // 2. Draw horizontal scrolling lines (perspective warped)
    const offset = gridOffset.value;
    for (let i = 0; i < GRID_LINES_H; i++) {
      const lineProgress = (i + offset) / GRID_LINES_H;
      if (lineProgress > 1) continue;
      const t = lineProgress ** 2.2; // Perspective warping
      const y = HORIZON_Y + t * (SH - HORIZON_Y + 10);
      p.moveTo(0, y);
      p.lineTo(SW, y);
    }

    return p;
  });

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Apply parameters based on difficulty mode
    if (difficultyMode === 'easy') {
      obstacleSpeedBase.value = 2.5;
      obstacleSpawnInterval.value = 60;
      shieldSpawnChance.value = 0.12;
    } else if (difficultyMode === 'medium') {
      obstacleSpeedBase.value = 3.5;
      obstacleSpawnInterval.value = 45;
      shieldSpawnChance.value = 0.08;
    } else {
      obstacleSpeedBase.value = 5.0;
      obstacleSpawnInterval.value = 30;
      shieldSpawnChance.value = 0.05;
    }

    bulletsSV.value = [];
    obstaclesSV.value = [];
    frameCount.value = 0;
    difficultyLevel.value = 1;
    shieldFrames.value = 0;
    blasterFrames.value = 0;
    isShooting.value = false;
    shipX.value = SW / 2;
    scoreSV.value = 0;
    livesSV.value = MAX_LIVES;
    setScore(0);
    setLives(MAX_LIVES);
    phaseSV.value = 'playing';
    setPhase('playing');
  };

  const handlePause = () => {
    if (phase === 'playing') {
      phaseSV.value = 'paused';
      setPhase('paused');
    } else if (phase === 'paused') {
      phaseSV.value = 'playing';
      setPhase('playing');
    }
  };

  const shootGesture = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      if (phaseSV.value === 'playing') {
        isShooting.value = true;
      }
    })
    .onFinalize(() => {
      'worklet';
      isShooting.value = false;
    });

  return (
    <View style={st.root}>
      <GestureDetector gesture={shootGesture}>
        {/* ─── Skia Game Canvas ──────────────────────────────────────────────── */}
        <Canvas style={StyleSheet.absoluteFill}>
          {/* Sky BG, stars and sun */}
          <SkyBackground />

          {/* Ground & Scrolling Grid */}
          <GroundGrid gridPath={gridPath} />

          {/* Obstacles (Solid & Glow Stroke) */}
          <ObstaclesLayer
            obstaclesPath={obstaclesPath}
            shieldPickupsPath={shieldPickupsPath}
          />

          {/* Blaster Pickups */}
          <Path path={blasterPickupsPath} color="#ff00ff" />
          <Path path={blasterPickupsPath} color="#ffffff" strokeWidth={1.5} style="stroke" opacity={0.7} />

          {/* Bullets */}
          <Path path={bulletsPath} color="#00ffff" style="stroke" strokeWidth={4} />

          {/* Spaceship */}
          <Spaceship
            shipXVal={shipXVal}
            shipYVal={shipYVal}
            shipPath={shipPath}
            shipColor={shipColor}
            shipStrokeColor={shipStrokeColor}
            shieldAuraColor={shieldAuraColor}
            shieldAuraRadius={shieldAuraRadius}
            engineGlowCx={engineGlowCx}
            engineGlowCy={engineGlowCy}
            cockpitCx={cockpitCx}
            cockpitCy={cockpitCy}
          />
        </Canvas>
      </GestureDetector>

      {/* ── Menu & Overlay Screens ────────────────────────────────────────── */}
      <GameOverlay
        phase={phase}
        score={score}
        lives={lives}
        highScore={highScore}
        maxLives={MAX_LIVES}
        difficultyMode={difficultyMode}
        setDifficultyMode={(mode) => {
          Haptics.selectionAsync();
          setDifficultyMode(mode);
        }}
        handleStart={handleStart}
        handlePause={handlePause}
        setPhase={setPhase}
      />
    </View>
  );
};

const st = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0d001a',
  },
});

export default SynthwaveSpaceGame;
