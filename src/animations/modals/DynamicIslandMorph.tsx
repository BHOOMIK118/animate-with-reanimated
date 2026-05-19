import React, { useState } from 'react';
import { View, StyleSheet, Text, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
  SharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import {
  Phone,
  PhoneOff,
  MessageCircle,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Check,
  Headphones,
  Radio,
  Timer,
  RotateCcw,
  Volume2
} from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

type IslandType = 'music' | 'message' | 'timer' | 'call';

const ISLAND_SIZES = {
  music: {
    collapsed: { width: 170, height: 38, borderRadius: 19 },
    expanded: { width: 340, height: 185, borderRadius: 28 },
  },
  message: {
    collapsed: { width: 155, height: 38, borderRadius: 19 },
    expanded: { width: 330, height: 95, borderRadius: 24 },
  },
  timer: {
    collapsed: { width: 140, height: 38, borderRadius: 19 },
    expanded: { width: 280, height: 90, borderRadius: 22 },
  },
  call: {
    collapsed: { width: 150, height: 38, borderRadius: 19 },
    expanded: { width: 325, height: 90, borderRadius: 24 },
  },
} as const;

export default function DynamicIslandMorph() {
  const [activeType, setActiveType] = useState<IslandType>('music');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  // Music State
  const [isPlaying, setIsPlaying] = useState(false);
  const wave1 = useSharedValue(6);
  const wave2 = useSharedValue(12);
  const wave3 = useSharedValue(8);

  React.useEffect(() => {
    if (isPlaying) {
      wave1.value = withRepeat(withTiming(14, { duration: 420 }), -1, true);
      wave2.value = withRepeat(withTiming(14, { duration: 320 }), -1, true);
      wave3.value = withRepeat(withTiming(14, { duration: 520 }), -1, true);
    } else {
      wave1.value = withSpring(6);
      wave2.value = withSpring(12);
      wave3.value = withSpring(8);
    }
  }, [isPlaying]);

  const wave1Style = useAnimatedStyle(() => ({ height: wave1.value }));
  const wave2Style = useAnimatedStyle(() => ({ height: wave2.value }));
  const wave3Style = useAnimatedStyle(() => ({ height: wave3.value }));

  // Message State
  const [replyText, setReplyText] = useState('Reply');
  const [replySent, setReplySent] = useState(false);

  const handleReply = () => {
    if (replySent) return;
    setReplySent(true);
    setReplyText('Sent! ✓');

    // Smoothly collapse after a brief delay
    setTimeout(() => {
      progress.value = withSpring(0, SPRINGS.smooth);
      setIsExpanded(false);
      setTimeout(() => {
        setReplySent(false);
        setReplyText('Reply');
      }, 500);
    }, 850);
  };

  // Timer State
  const [timerActive, setTimerActive] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState(299); // 4:59

  React.useEffect(() => {
    if (!timerActive) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 299));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerActive]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Call State
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [callDuration, setCallDuration] = useState(160); // 2:40

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleHangup = () => {
    progress.value = withSpring(0, SPRINGS.smooth);
    setIsExpanded(false);
    setTimeout(() => {
      setCallDuration(160);
    }, 500);
  };

  const progress = useSharedValue(0);
  const targetWidth = useSharedValue<number>(ISLAND_SIZES.music.expanded.width);
  const targetHeight = useSharedValue<number>(ISLAND_SIZES.music.expanded.height);

  const toggle = () => {
    if (isAnimating) return;
    const next = !isExpanded;
    setIsExpanded(next);
    progress.value = withSpring(next ? 1 : 0, SPRINGS.smooth);
  };

  const switchPreset = (type: IslandType) => {
    if (activeType === type || isAnimating) return;
    setIsAnimating(true);

    if (isExpanded) {
      // Smoothly morph closed first
      progress.value = withSpring(0, SPRINGS.smooth);
      setIsExpanded(false);

      setTimeout(() => {
        setActiveType(type);
        targetWidth.value = ISLAND_SIZES[type].expanded.width;
        targetHeight.value = ISLAND_SIZES[type].expanded.height;
        // Morph open as the new preset
        progress.value = withSpring(1, SPRINGS.smooth);
        setIsExpanded(true);
        setIsAnimating(false);
      }, 400); // Allow close transition to finish
    } else {
      setActiveType(type);
      targetWidth.value = ISLAND_SIZES[type].expanded.width;
      targetHeight.value = ISLAND_SIZES[type].expanded.height;
      progress.value = withSpring(1, SPRINGS.smooth);
      setIsExpanded(true);
      setIsAnimating(false);
    }
  };

  // Dimension interpolation driven strictly on the UI thread using shared values
  const containerStyle = useAnimatedStyle(() => {
    const size = ISLAND_SIZES[activeType];

    const width = interpolate(
      progress.value,
      [0, 1],
      [size.collapsed.width, targetWidth.value],
      Extrapolation.CLAMP
    );
    const height = interpolate(
      progress.value,
      [0, 1],
      [size.collapsed.height, targetHeight.value],
      Extrapolation.CLAMP
    );
    const borderRadius = interpolate(
      progress.value,
      [0, 1],
      [size.collapsed.borderRadius, activeType === 'music' ? 28 : 24],
      Extrapolation.CLAMP
    );
    const translateY = interpolate(
      progress.value,
      [0, 1],
      [0, 8],
      Extrapolation.CLAMP
    );

    return {
      width,
      height,
      borderRadius,
      transform: [{ translateY }],
    };
  });

  // Content styles - Absolutely positioned inside the container to prevent visual jank
  const collapsedContentStyle = useAnimatedStyle(() => {
    const opacity = interpolate(progress.value, [0, 0.25], [1, 0], Extrapolation.CLAMP);
    return {
      opacity,
      display: opacity === 0 ? 'none' : 'flex',
      position: 'absolute',
      alignSelf: 'center',
      width: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    };
  });

  const expandedContentStyle = useAnimatedStyle(() => {
    const opacity = interpolate(progress.value, [0.6, 0.9], [0, 1], Extrapolation.CLAMP);
    return {
      opacity,
      display: opacity === 0 ? 'none' : 'flex',
      position: 'absolute',
      alignSelf: 'center',
      width: '100%',
      paddingHorizontal: 16,
    };
  });

  return (
    <View style={styles.container}>
      <View style={styles.islandContainer}>
        <Animated.View style={[styles.island, containerStyle]}>

          {/* Collapsed touch target: Taps expand it */}
          {!isExpanded && (
            <Pressable
              onPress={toggle}
              style={StyleSheet.absoluteFill}
            />
          )}

          {/* Expanded backdrop target: Tapping empty black area collapses it */}
          {isExpanded && (
            <Pressable
              onPress={toggle}
              style={StyleSheet.absoluteFill}
            />
          )}

          {/* ───────────────── COLLAPSED CONTENT ───────────────── */}
          <Animated.View
            style={[collapsedContentStyle]}
            pointerEvents={isExpanded ? 'none' : 'auto'}
          >
            {activeType === 'music' && (
              <View style={styles.miniMusicContent}>
                <Image
                  source="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=80&q=80"
                  style={styles.miniAlbumArt}
                  contentFit="cover"
                />
                <View style={styles.miniWaveContainer}>
                  <Animated.View style={[styles.miniWaveBar, wave1Style]} />
                  <Animated.View style={[styles.miniWaveBar, wave2Style]} />
                  <Animated.View style={[styles.miniWaveBar, wave3Style]} />
                </View>
              </View>
            )}

            {activeType === 'message' && (
              <View style={styles.miniMessageContent}>
                <Image
                  source="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&q=80"
                  style={styles.miniAvatar}
                  contentFit="cover"
                />
                <MessageCircle size={12} color="#38BDF8" style={{ marginLeft: 4 }} />
              </View>
            )}

            {activeType === 'timer' && (
              <View style={styles.miniTimerContent}>
                <Timer size={12} color="#F97316" />
                <Text style={styles.miniTimerText}>{formatTime(timerSeconds)}</Text>
              </View>
            )}

            {activeType === 'call' && (
              <View style={styles.miniCallContent}>
                <Phone size={12} color="#22C55E" />
                <Text style={styles.miniCallText}>{formatTime(callDuration)}</Text>
              </View>
            )}
          </Animated.View>

          {/* ───────────────── EXPANDED CONTENT ───────────────── */}
          <Animated.View
            style={[expandedContentStyle]}
            pointerEvents={isExpanded ? 'box-none' : 'none'}
          >
            {activeType === 'music' && (
              <View style={styles.musicExpanded} pointerEvents="box-none">
                {/* Upper row: Art, Title, Cast */}
                <View style={styles.musicHeaderRow} pointerEvents="box-none">
                  <View style={styles.musicArtWrapper}>
                    <Image
                      source="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80"
                      style={styles.musicArt}
                      contentFit="cover"
                    />
                    <View style={styles.spotifyLogoBadge}>
                      <Text style={{ fontSize: 6, color: '#1DB954', fontWeight: 'bold' }}>🎵</Text>
                    </View>
                  </View>
                  <View style={styles.musicTitleWrapper}>
                    <Text style={styles.musicTitle} numberOfLines={1}>Kya Mujhe Pyar Hai</Text>
                    <Text style={styles.musicArtist} numberOfLines={1}>Pritam, KK, Neelesh Misra</Text>
                  </View>
                  <Headphones size={18} color="#FFFFFF" style={{ opacity: 0.8 }} />
                </View>

                {/* Middle row: Progress slider */}
                <View style={styles.progressBarContainer} pointerEvents="box-none">
                  <Text style={styles.progressTime}>00:07</Text>
                  <View style={styles.progressBarTrack}>
                    <View style={styles.progressBarFill} />
                    <View style={styles.progressBarThumb} />
                  </View>
                  <Text style={styles.progressTime}>04:27</Text>
                </View>

                {/* Lower row: Player controls */}
                <View style={styles.musicControls} pointerEvents="box-none">
                  <Pressable style={styles.musicBtn}>
                    <Check size={18} color="#A7F3D0" />
                  </Pressable>
                  <Pressable style={styles.musicBtn}>
                    <SkipBack size={20} color="#FFFFFF" />
                  </Pressable>
                  <Pressable
                    onPress={() => setIsPlaying(!isPlaying)}
                    style={styles.musicPlayBtn}
                  >
                    {isPlaying ? (
                      <Pause size={20} color="#000000" />
                    ) : (
                      <Play size={20} color="#000000" style={{ marginLeft: 2 }} />
                    )}
                  </Pressable>
                  <Pressable style={styles.musicBtn}>
                    <SkipForward size={20} color="#FFFFFF" />
                  </Pressable>
                  <Pressable style={styles.musicBtn}>
                    <Radio size={18} color="#FFFFFF" style={{ opacity: 0.8 }} />
                  </Pressable>
                </View>
              </View>
            )}

            {activeType === 'message' && (
              <View style={styles.messageExpanded} pointerEvents="box-none">
                <Image
                  source="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80"
                  style={styles.msgAvatar}
                  contentFit="cover"
                />
                <View style={styles.msgTextWrapper}>
                  <Text style={styles.msgSender}>Sarah</Text>
                  <Text style={styles.msgSnippet} numberOfLines={1}>Hey! Let's get lunch today? 🍕</Text>
                </View>
                <Pressable
                  onPress={handleReply}
                  style={[styles.msgReplyBtn, replySent && { backgroundColor: '#10B981' }]}
                >
                  <Text style={styles.msgReplyText}>{replyText}</Text>
                </Pressable>
              </View>
            )}

            {activeType === 'timer' && (
              <View style={styles.timerExpanded} pointerEvents="box-none">
                <View style={styles.timerIconWrapper}>
                  <Timer size={22} color="#F97316" />
                </View>
                <View style={styles.timerTextWrapper}>
                  <Text style={styles.timerLabel}>Timer</Text>
                  <Text style={styles.timerCount}>{formatTime(timerSeconds)}</Text>
                </View>
                <View style={styles.timerControls} pointerEvents="box-none">
                  <Pressable
                    onPress={() => setTimerSeconds(299)}
                    style={styles.timerResetBtn}
                  >
                    <RotateCcw size={14} color="#94A3B8" />
                  </Pressable>
                  <Pressable
                    onPress={() => setTimerActive(!timerActive)}
                    style={[styles.timerPauseBtn, !timerActive && { backgroundColor: '#F97316' }]}
                  >
                    {timerActive ? (
                      <Pause size={14} color="#FFFFFF" />
                    ) : (
                      <Play size={14} color="#FFFFFF" style={{ marginLeft: 2 }} />
                    )}
                  </Pressable>
                </View>
              </View>
            )}

            {activeType === 'call' && (
              <View style={styles.callExpanded} pointerEvents="box-none">
                <Image
                  source="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80"
                  style={styles.callAvatar}
                  contentFit="cover"
                />
                <View style={styles.callTextWrapper}>
                  <Text style={styles.callSender}>David</Text>
                  <Text style={styles.callStatus}>Active Call</Text>
                </View>
                <View style={styles.callControls} pointerEvents="box-none">
                  <Pressable
                    onPress={() => setIsSpeakerOn(!isSpeakerOn)}
                    style={[styles.callSpeakerBtn, isSpeakerOn && { backgroundColor: '#22C55E' }]}
                  >
                    <Volume2 size={16} color="#FFFFFF" />
                  </Pressable>
                  <Pressable onPress={handleHangup} style={styles.callHangupBtn}>
                    <PhoneOff size={16} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            )}
          </Animated.View>

        </Animated.View>
      </View>

      <Text style={styles.tapHint}>Tap the Island to expand/collapse</Text>

      {/* ───────────────── PRESETS CONTROL PANEL ───────────────── */}
      <View style={styles.controlsContainer}>
        <Text style={styles.controlsTitle}>Morphing Presets</Text>
        <View style={styles.presetsGrid}>
          {(['music', 'message', 'timer', 'call'] as IslandType[]).map((type) => {
            const isActive = activeType === type;
            let label = '';
            if (type === 'music') label = '🎵 Music';
            if (type === 'message') label = '💬 Message';
            if (type === 'timer') label = '⏱️ Timer';
            if (type === 'call') label = '📞 Active Call';

            return (
              <Pressable
                key={type}
                onPress={() => switchPreset(type)}
                style={[
                  styles.presetButton,
                  isActive && styles.presetButtonActive
                ]}
              >
                <Text style={[
                  styles.presetButtonText,
                  isActive && styles.presetButtonTextActive
                ]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    paddingTop: 40,
    width: '100%',
  },
  islandContainer: {
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  island: {
    backgroundColor: '#000000',
    overflow: 'hidden',
    justifyContent: 'center',
    // Soft shadow for the island
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },

  // Collapsed Content Styles
  miniMusicContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 12,
  },
  miniAlbumArt: {
    width: 18,
    height: 18,
    borderRadius: 4,
  },
  miniWaveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 12,
  },
  miniWaveBar: {
    width: 2,
    backgroundColor: '#1DB954',
    borderRadius: 1,
  },
  miniMessageContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 12,
  },
  miniAvatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  miniTimerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 12,
  },
  miniTimerText: {
    color: '#F97316',
    fontWeight: 'bold',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  miniCallContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 12,
  },
  miniCallText: {
    color: '#22C55E',
    fontWeight: 'bold',
    fontSize: 12,
    fontFamily: 'monospace',
  },

  // Expanded Music Content Styles
  musicExpanded: {
    width: '100%',
  },
  musicExpandedWrapper: {
    width: '100%',
  },
  musicHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  musicArtWrapper: {
    position: 'relative',
  },
  musicArt: {
    width: 52,
    height: 52,
    borderRadius: 10,
  },
  spotifyLogoBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  musicTitleWrapper: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  musicTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  musicArtist: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    width: '100%',
  },
  progressTime: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: 'monospace',
  },
  progressBarTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#1E293B',
    borderRadius: 2,
    marginHorizontal: 8,
    position: 'relative',
    justifyContent: 'center',
  },
  progressBarFill: {
    width: '25%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  progressBarThumb: {
    position: 'absolute',
    left: '25%',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginLeft: -4,
  },
  musicControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    width: '100%',
    paddingHorizontal: 8,
  },
  musicBtn: {
    padding: 8,
  },
  musicPlayBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Expanded Message Content Styles
  messageExpanded: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  msgAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  msgTextWrapper: {
    flex: 1,
    marginLeft: 12,
  },
  msgSender: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  msgSnippet: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  msgReplyBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  msgReplyText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  // Expanded Timer Content Styles
  timerExpanded: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  timerIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerTextWrapper: {
    flex: 1,
    marginLeft: 12,
  },
  timerLabel: {
    color: '#64748B',
    fontSize: 11,
  },
  timerCount: {
    color: '#F97316',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginTop: 1,
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerResetBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerPauseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Expanded Call Content Styles
  callExpanded: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  callAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  callTextWrapper: {
    flex: 1,
    marginLeft: 12,
  },
  callSender: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  callStatus: {
    color: '#22C55E',
    fontSize: 11,
    marginTop: 2,
  },
  callControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  callSpeakerBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callHangupBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Panel & Presets Control Styles
  tapHint: {
    marginTop: 16,
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
  },
  controlsContainer: {
    marginTop: 50,
    width: '90%',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    // Soft card drop shadow
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 4,
  },
  controlsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  presetButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  presetButtonActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  presetButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  presetButtonTextActive: {
    color: '#FFFFFF',
  },
});

