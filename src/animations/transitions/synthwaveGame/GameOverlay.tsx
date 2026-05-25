import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';

type GamePhase = 'idle' | 'playing' | 'paused' | 'dead';

interface GameOverlayProps {
  phase: GamePhase;
  score: number;
  lives: number;
  highScore: number;
  maxLives: number;
  difficultyMode: 'easy' | 'medium' | 'hard';
  setDifficultyMode: (mode: 'easy' | 'medium' | 'hard') => void;
  handleStart: () => void;
  handlePause: () => void;
  setPhase: (phase: GamePhase) => void;
}

export const GameOverlay = React.memo(({
  phase,
  score,
  lives,
  highScore,
  maxLives,
  difficultyMode,
  setDifficultyMode,
  handleStart,
  handlePause,
  setPhase,
}: GameOverlayProps) => {
  const hearts = Array.from({ length: maxLives }, (_, i) => i < lives);

  return (
    <>
      {/* ── HUD Overlay ─────────────────────────────────────────── */}
      {(phase === 'playing' || phase === 'paused') && (
        <View style={st.hud} pointerEvents="box-none">
          <View style={st.hudLeft}>
            <Text style={st.scoreLabel}>SCORE</Text>
            <Text style={st.scoreValue}>{String(score).padStart(6, '0')}</Text>
          </View>
          <View style={st.hudCenter}>
            {hearts.map((alive, i) => (
              <Text key={i} style={[st.heart, !alive && st.heartDead]}>♥</Text>
            ))}
          </View>
          <Pressable style={st.pauseBtn} onPress={handlePause}>
            <Text style={st.pauseText}>{phase === 'paused' ? '▶' : '⏸'}</Text>
          </Pressable>
        </View>
      )}

      {/* ── Pause Overlay ───────────────────────────────────────── */}
      {phase === 'paused' && (
        <View style={st.overlay}>
          <Text style={st.overlayTitle}>PAUSED</Text>
          <Pressable style={st.actionBtn} onPress={handlePause}>
            <Text style={st.actionText}>RESUME</Text>
          </Pressable>
          <Pressable style={[st.actionBtn, st.actionBtnSecondary]} onPress={handleStart}>
            <Text style={st.actionText}>RESTART</Text>
          </Pressable>
        </View>
      )}

      {/* ── Idle Menu Screen ────────────────────────────────────── */}
      {phase === 'idle' && (
        <View style={st.overlay}>
          <Text style={st.gameTitle}>VOIDWAVE</Text>
          <Text style={st.gameSub}>TILT TO NAVIGATE · SURVIVE THE GRID</Text>
          {highScore > 0 && (
            <Text style={st.highScoreText}>BEST: {String(highScore).padStart(6, '0')}</Text>
          )}

          {/* Difficulty Selector */}
          <View style={st.difficultyContainer}>
            {(['easy', 'medium', 'hard'] as const).map((mode) => {
              const active = difficultyMode === mode;
              return (
                <Pressable
                  key={mode}
                  style={[st.difficultyBtn, active && st.difficultyBtnActive]}
                  onPress={() => setDifficultyMode(mode)}
                >
                  <Text style={[st.difficultyText, active && st.difficultyTextActive]}>
                    {mode.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable style={st.actionBtn} onPress={handleStart}>
            <Text style={st.actionText}>LAUNCH</Text>
          </Pressable>
          <View style={st.legend}>
            <Text style={st.legendRow}>⬡ <Text style={{ color: '#00ffcc' }}>TEAL</Text> orb = shield pickup</Text>
            <Text style={st.legendRow}>⬡ Colored blocks = obstacles</Text>
            <Text style={st.legendRow}>⬡ 3 lives per run</Text>
          </View>
        </View>
      )}

      {/* ── Game Over Screen ────────────────────────────────────── */}
      {phase === 'dead' && (
        <View style={st.overlay}>
          <Text style={st.gameOver}>GAME OVER</Text>
          <Text style={st.finalScore}>SCORE: {String(score).padStart(6, '0')}</Text>
          <Text style={st.highScoreText}>BEST: {String(highScore).padStart(6, '0')}</Text>
          <Pressable style={st.actionBtn} onPress={handleStart}>
            <Text style={st.actionText}>TRY AGAIN</Text>
          </Pressable>
          <Pressable style={[st.actionBtn, st.actionBtnSecondary]} onPress={() => setPhase('idle')}>
            <Text style={st.actionText}>MENU</Text>
          </Pressable>
        </View>
      )}
    </>
  );
});

const st = StyleSheet.create({
  hud: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hudLeft: { gap: 2 },
  scoreLabel: { color: '#7c3aed', fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  scoreValue: { color: '#ff00ff', fontSize: 22, fontWeight: '900', fontFamily: 'SpaceMono-Regular', letterSpacing: 1 },
  hudCenter: { flexDirection: 'row', gap: 4 },
  heart: { fontSize: 18, color: '#ff2d78' },
  heartDead: { color: '#3b0033', opacity: 0.4 },
  pauseBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(124, 58, 237, 0.35)',
    borderWidth: 1, borderColor: '#7c3aed',
    alignItems: 'center', justifyContent: 'center',
  },
  pauseText: { color: '#e0d0ff', fontSize: 14 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13, 0, 26, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  overlayTitle: {
    color: '#a855f7',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 8,
  },
  gameTitle: {
    color: '#ff00ff',
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 8,
    textShadowColor: '#ff00ff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  gameSub: { color: '#a855f7', fontSize: 11, letterSpacing: 2, fontWeight: '700', textAlign: 'center', paddingHorizontal: 30 },
  highScoreText: { color: '#00ffcc', fontSize: 13, fontWeight: '800', letterSpacing: 2 },
  gameOver: {
    color: '#ff2d78',
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 6,
    textShadowColor: '#ff2d78',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  finalScore: { color: '#ff00ff', fontSize: 22, fontWeight: '900', letterSpacing: 3 },
  actionBtn: {
    backgroundColor: '#7c3aed',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#a855f7',
    minWidth: 160,
    alignItems: 'center',
  },
  actionBtnSecondary: { backgroundColor: 'rgba(124, 58, 237, 0.2)' },
  actionText: { color: '#ffffff', fontSize: 14, fontWeight: '900', letterSpacing: 3 },
  legend: { gap: 6, marginTop: 8, alignItems: 'flex-start' },
  legendRow: { color: '#64748b', fontSize: 11, letterSpacing: 0.5 },
  difficultyContainer: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 12,
  },
  difficultyBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#7c3aed',
    backgroundColor: 'rgba(13, 0, 26, 0.6)',
    minWidth: 85,
    alignItems: 'center',
  },
  difficultyBtnActive: {
    backgroundColor: '#ff00ff',
    borderColor: '#ff00ff',
  },
  difficultyText: {
    color: '#a855f7',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  difficultyTextActive: {
    color: '#ffffff',
  },
});

export default GameOverlay;
