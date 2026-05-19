import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import { Canvas, RoundedRect, Shadow, LinearGradient as SkiaLinearGradient, vec } from '@shopify/react-native-skia';
import { Info, X, ArrowUp, Shield, Circle, FileText, CheckSquare, HelpCircle, Compass, Heart, Award } from 'lucide-react-native';
import { SPRINGS } from '@/src/theme/springs';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CARD_W = 320;
const CARD_H = 460;

interface Feature {
  icon: string;
  label: string;
  desc: string;
  color: string;
}

interface CardData {
  id: string;
  title: string;
  desc: string;
  iconBg: string;
  iconType: string;
  detailsTitle: string;
  detailsDesc: string;
  features: Feature[];
  accentColor: string;
}

const CARDS: CardData[] = [
  {
    id: 'note',
    title: 'Note',
    desc: 'Easily keep track of notes, ideas and plans.',
    iconBg: '#fbbf24',
    iconType: 'note',
    accentColor: '#ef4444',
    detailsTitle: 'Note: Organize Your Thoughts!',
    detailsDesc: 'Capture thoughts, organize tasks, and plan your days with our distraction-free note editor.',
    features: [
      { icon: 'file-text', label: 'Rich Markdown', desc: 'Write notes using standard markdown formatting for headers, bold text, and lists.', color: '#f59e0b' },
      { icon: 'check-square', label: 'Task Checklists', desc: 'Embed interactive checkboxes directly inside your notes to track progress.', color: '#10b981' },
      { icon: 'heart', label: 'Quick Favorites', desc: 'Pin critical notes to the top of your dashboard for quick 1-tap access.', color: '#ef4444' }
    ]
  },
  {
    id: 'ascend',
    title: 'Ascend',
    desc: 'Tilt and tap your way to the top!',
    iconBg: '#fbbf24',
    iconType: 'ascend',
    accentColor: '#3b82f6',
    detailsTitle: 'Ascend: Reach New Heights!',
    detailsDesc: 'Compete and soar to new heights—navigate obstacles, grab power-ups, and beat your high score with friends!',
    features: [
      { icon: 'circle', label: 'Compete to Climb', desc: 'Jump from platform to platform, avoiding obstacles and collecting power-ups to reach record heights.', color: '#3b82f6' },
      { icon: 'arrow-up', label: 'Spring Power-Up', desc: 'Grab the spring boost to soar higher and beat your best.', color: '#10b981' },
      { icon: 'shield', label: 'Shield Up', desc: 'Use the shield to block obstacles and stay in the game.', color: '#3b82f6' }
    ]
  },
  {
    id: 'poll',
    title: 'Poll',
    desc: 'Make group decisions effortlessly.',
    iconBg: '#a78bfa',
    iconType: 'poll',
    accentColor: '#7c3aed',
    detailsTitle: 'Poll: Decorous Voting!',
    detailsDesc: 'Set up customized ballots, invite teams or friends, and view immediate live statistics.',
    features: [
      { icon: 'check-square', label: 'Instant Voting', desc: 'Users vote in real-time with responsive tap gestures.', color: '#7c3aed' },
      { icon: 'compass', label: 'Public & Private', desc: 'Configure polls with custom access tokens or host them publicly.', color: '#3b82f6' },
      { icon: 'award', label: 'Result Breakdown', desc: 'Beautiful interactive charts showing demographic and timestamp analysis.', color: '#10b981' }
    ]
  },
  {
    id: 'trivia',
    title: 'Trivia',
    desc: 'Challenge your friends on any topic.',
    iconBg: '#3b82f6',
    iconType: 'trivia',
    accentColor: '#2563eb',
    detailsTitle: 'Trivia: Test Your Brain!',
    detailsDesc: 'Compete in live quiz matches covering science, art, pop culture, history, and custom user-generated categories.',
    features: [
      { icon: 'help-circle', label: 'Daily Challenges', desc: 'Participate in a brand new trivia challenge every morning for leaderboard points.', color: '#3b82f6' },
      { icon: 'award', label: 'Ranked Seasons', desc: 'Earn seasonal badges and climb from Bronze to Grandmaster.', color: '#fbbf24' },
      { icon: 'circle', label: 'Custom Quizzes', desc: 'Design your own trivia rooms and invite friends to test their knowledge.', color: '#ec4899' }
    ]
  },
  {
    id: 'lexico',
    title: 'Lexico',
    desc: 'Competitive wordle style game.',
    iconBg: '#10b981',
    iconType: 'lexico',
    accentColor: '#059669',
    detailsTitle: 'Lexico: Word Mastery!',
    detailsDesc: 'Challenge your vocabulary in this competitive turn-based word puzzle game designed for word lovers.',
    features: [
      { icon: 'file-text', label: 'Multiplayer Matches', desc: 'Play head-to-head in real time or enjoy casual turn-based play.', color: '#059669' },
      { icon: 'compass', label: 'Dictionary Lookup', desc: 'Instantly view definitions and synonyms for played words.', color: '#3b82f6' },
      { icon: 'arrow-up', label: 'Power Tiles', desc: 'Strategically use double and triple letter scores to dominate the board.', color: '#d97706' }
    ]
  },
  {
    id: 'pet',
    title: 'Pet',
    desc: 'A virtual pet to take care of.',
    iconBg: '#ec4899',
    iconType: 'pet',
    accentColor: '#db2777',
    detailsTitle: 'Pet: Virtual Companion!',
    detailsDesc: 'Adopt, customize, feed, and play with your digital pet in an interactive environment.',
    features: [
      { icon: 'heart', label: 'Affection Mechanics', desc: 'Pet, play, and clean your virtual companion to keep their happiness metrics maxed.', color: '#db2777' },
      { icon: 'circle', label: 'Mini-Games', desc: 'Earn coins by playing arcade games with your pet to unlock outfits.', color: '#fbbf24' },
      { icon: 'shield', label: 'Pet Customs', desc: 'Dozens of accessories, shirts, glasses, and background habitats to unlock.', color: '#3b82f6' }
    ]
  }
];

export const SharedElementFlip = () => {
  const containerRef = useRef<View>(null);
  const cardRefs = useRef<{ [key: string]: View | null }>({});

  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);
  const [hiddenCardId, setHiddenCardId] = useState<string | null>(null);

  // Animation shared values for the center modal card
  const modalProgress = useSharedValue(0); // 0 = closed/grid, 1 = open/modal

  // Shared values storing source card layout properties
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const originW = useSharedValue(CARD_W);
  const originH = useSharedValue(CARD_H);

  const onCloseComplete = () => {
    setSelectedCard(null);
    setHiddenCardId(null);
  };

  // Calculate rotation (0deg to 180deg)
  const rotation = useDerivedValue(() => {
    return interpolate(modalProgress.value, [0, 1], [0, 180]);
  });

  const modRot = useDerivedValue(() => {
    return rotation.value; // ranges from 0 to 180
  });

  // Handle Backdrop animation style
  const backdropStyle = useAnimatedStyle(() => {
    return {
      opacity: modalProgress.value,
      pointerEvents: modalProgress.value > 0.5 ? 'auto' : 'none',
    };
  });

  // Calculate dynamic border radius from 24 (grid item) to 32 (expanded modal)
  const borderRadiusVal = useDerivedValue(() => {
    return interpolate(modalProgress.value, [0, 1], [24, 32]);
  });

  // Center Modal Card Transform style (ScaleX/ScaleY + TranslateX/TranslateY)
  // const modalTransformStyle = useAnimatedStyle(() => {
  //   const p = modalProgress.value;

  //   const targetX = (SCREEN_WIDTH - CARD_W) / 2;
  //   const targetY = (SCREEN_HEIGHT - CARD_H) / 2 - 40;

  //   const targetCenterX = targetX + CARD_W / 2;
  //   const targetCenterY = targetY + CARD_H / 2;

  //   const sourceCenterX = originX.value + originW.value / 2;
  //   const sourceCenterY = originY.value + originH.value / 2;

  //   const deltaX = sourceCenterX - targetCenterX;
  //   const deltaY = sourceCenterY - targetCenterY;

  //   // Scale card dimensions dynamically on GPU only when rotation is in the back-face range [0.5, 1]
  //   const scaleXVal = interpolate(p, [0, 0.5, 1], [originW.value / CARD_W, originW.value / CARD_W, 1], Extrapolation.CLAMP);
  //   const scaleYVal = interpolate(p, [0, 0.5, 1], [originH.value / CARD_H, originH.value / CARD_H, 1], Extrapolation.CLAMP);

  //   const tx = interpolate(p, [0, 0.5, 1], [deltaX, deltaX, 0], Extrapolation.CLAMP);
  //   const ty = interpolate(p, [0, 0.5, 1], [deltaY, deltaY, 0], Extrapolation.CLAMP);

  //   return {
  //     position: 'absolute',
  //     left: targetX,
  //     top: targetY,
  //     width: CARD_W,
  //     height: CARD_H,
  //     transform: [
  //       { perspective: 1200 },
  //       { translateX: tx },
  //       { translateY: ty },
  //       { scaleX: scaleXVal },
  //       { scaleY: scaleYVal },
  //     ],
  //     pointerEvents: modalProgress.value > 0.5 ? 'auto' : 'none',
  //   };
  // });
  const modalTransformStyle = useAnimatedStyle(() => {
    const p = modalProgress.value;

    const targetX = (SCREEN_WIDTH - CARD_W) / 2;
    const targetY = (SCREEN_HEIGHT - CARD_H) / 2 - 40;

    const targetCenterX = targetX + CARD_W / 2;
    const targetCenterY = targetY + CARD_H / 2;

    const sourceCenterX = originX.value + originW.value / 2;
    const sourceCenterY = originY.value + originH.value / 2;

    const deltaX = sourceCenterX - targetCenterX;
    const deltaY = sourceCenterY - targetCenterY;

    // Scale: expand during first half (0→0.5), stay full during back face (0.5→1)
    // Collapse during first half of reverse (1→0.5), then stay collapsed (0.5→0)
    const scaleXVal = interpolate(
      p,
      [0, 0.5, 1],
      [originW.value / CARD_W, 1, 1],  // ← scale reaches 1 at p=0.5, not p=1
      Extrapolation.CLAMP
    );
    const scaleYVal = interpolate(
      p,
      [0, 0.5, 1],
      [originH.value / CARD_H, 1, 1],  // ← same here
      Extrapolation.CLAMP
    );

    // Position: travel to center during first half (0→0.5), stay centered (0.5→1)
    const tx = interpolate(
      p,
      [0, 0.5, 1],
      [deltaX, 0, 0],  // ← reaches destination at p=0.5
      Extrapolation.CLAMP
    );
    const ty = interpolate(
      p,
      [0, 0.5, 1],
      [deltaY, 0, 0],  // ← same here
      Extrapolation.CLAMP
    );

    return {
      position: 'absolute',
      left: targetX,
      top: targetY,
      width: CARD_W,
      height: CARD_H,
      transform: [
        { perspective: 1200 },
        { translateX: tx },
        { translateY: ty },
        { scaleX: scaleXVal },
        { scaleY: scaleYVal },
      ],
      pointerEvents: modalProgress.value > 0.5 ? 'auto' : 'none',
    };
  });
  // Front face style inside the modal
  const frontStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotateY: `${rotation.value}deg` }
      ],
      borderRadius: borderRadiusVal.value,
      backfaceVisibility: 'hidden',
      zIndex: modRot.value < 90 ? 2 : 1,
    };
  });

  // Back face style inside the modal
  const backStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotateY: `${rotation.value + 180}deg` }
      ],
      borderRadius: borderRadiusVal.value,
      backfaceVisibility: 'hidden',
      zIndex: modRot.value >= 90 ? 2 : 1,
    };
  });

  // Dynamic shadows inside the modal
  const shadowBlur = useDerivedValue(() => interpolate(modRot.value, [0, 90, 180], [24, 8, 24]));
  const shadowOpacity = useDerivedValue(() => interpolate(modRot.value, [0, 90, 180], [0.15, 0.4, 0.15]));
  const shadowColor = useDerivedValue(() => `rgba(0, 0, 0, ${shadowOpacity.value})`);

  // Parallax shifts inside the card
  const frontParallax = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: interpolate(modRot.value, [0, 90], [0, -15]) }],
    };
  });

  const backParallax = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: interpolate(modRot.value, [90, 180], [15, 0]) }],
    };
  });

  // Glossy lighting sweeps
  const frontHighlightStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: interpolate(rotation.value, [0, 90, 180], [-CARD_W, 0, CARD_W]) }],
      opacity: interpolate(modRot.value, [0, 45, 90], [0, 0.4, 0], Extrapolation.CLAMP),
    };
  });

  const backHighlightStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: interpolate(rotation.value, [0, 90, 180], [-CARD_W, 0, CARD_W]) }],
      opacity: interpolate(modRot.value, [90, 135, 180], [0, 0.4, 0], Extrapolation.CLAMP),
    };
  });

  const openCardDetails = (card: CardData) => {
    containerRef.current?.measureInWindow((rx, ry) => {
      cardRefs.current[card.id]?.measureInWindow((cx, cy, cw, ch) => {
        originX.value = cx - rx;
        originY.value = cy - ry;
        originW.value = cw;
        originH.value = ch;

        setSelectedCard(card);
        setHiddenCardId(card.id);
        modalProgress.value = withSpring(1, SPRINGS.smooth);
      });
    });
  };

  const closeCardDetails = () => {
    modalProgress.value = withSpring(0, SPRINGS.smooth, (finished) => {
      if (finished) {
        runOnJS(onCloseComplete)();
      }
    });
  };

  // Helper to render icons dynamically
  const renderIcon = (type: string, color = '#fff', size = 24) => {
    switch (type) {
      case 'note':
        return <FileText size={size} color={color} />;
      case 'ascend':
        return (
          <View style={st.ascendIconContainer}>
            <Circle size={size * 0.4} color="#3b82f6" fill="#3b82f6" />
          </View>
        );
      case 'poll':
        return <CheckSquare size={size} color={color} />;
      case 'trivia':
        return <HelpCircle size={size} color={color} />;
      case 'lexico':
        return <Compass size={size} color={color} />;
      case 'pet':
        return <Heart size={size} color={color} fill={color} />;
      case 'file-text':
        return <FileText size={size} color={color} />;
      case 'check-square':
        return <CheckSquare size={size} color={color} />;
      case 'heart':
        return <Heart size={size} color={color} fill={color} />;
      case 'arrow-up':
        return <ArrowUp size={size} color={color} strokeWidth={3} />;
      case 'shield':
        return <Shield size={size} color={color} fill={color} />;
      default:
        return <Circle size={size} color={color} fill={color} />;
    }
  };

  return (
    <View ref={containerRef} style={st.root}>
      {/* 2-Column Grid Header */}
      <View style={st.gridHeader}>
        <Text style={st.mainTitle}>Featured Activities</Text>
        <Text style={st.mainSubtitle}>Tap the info icon on any card to flip and expand to details.</Text>
      </View>

      {/* 2-Column Grid */}
      <ScrollView contentContainerStyle={st.gridContent} showsVerticalScrollIndicator={false}>
        <View style={st.grid}>
          {CARDS.map((card) => (
            <View
              key={card.id}
              ref={(el) => { cardRefs.current[card.id] = el; }}
              style={[st.gridCard, hiddenCardId === card.id && { opacity: 0 }]}
            >
              <View style={st.gridCardHeader}>
                <View style={[st.gridCardIcon, { backgroundColor: card.iconBg }]}>
                  {renderIcon(card.iconType, '#ffffff', 20)}
                </View>
                <Pressable onPress={() => openCardDetails(card)} style={st.gridInfoBtn} hitSlop={8}>
                  <Info size={16} color="#94a3b8" />
                </Pressable>
              </View>
              <Text style={st.gridCardTitle}>{card.title}</Text>
              <Text style={st.gridCardDesc}>{card.desc}</Text>
              <Pressable style={st.gridCardBtn}>
                <Text style={[st.gridCardBtnText, { color: card.accentColor }]}>Add</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* FULLSCREEN BLUR/DARK BACKDROP */}
      <Animated.View style={[StyleSheet.absoluteFill, st.backdrop, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={closeCardDetails} />
      </Animated.View>

      {/* CENTER TRANSITION MODAL */}
      {selectedCard && (
        <Animated.View style={[st.modalContainer, modalTransformStyle]} pointerEvents="box-none">

          {/* Skia Drop Shadow behind the flipping modal */}
          <View style={[StyleSheet.absoluteFill, { zIndex: 0 }]} pointerEvents="none">
            <Canvas style={StyleSheet.absoluteFill}>
              <RoundedRect x={0} y={0} width={CARD_W} height={CARD_H} r={32} color="transparent">
                <Shadow dx={0} dy={16} blur={shadowBlur} color={shadowColor} />
              </RoundedRect>
            </Canvas>
          </View>

          {/* FRONT FACE (Cloned Grid Card showing initial state before turning) */}
          <Animated.View style={[st.face, st.frontFace, frontStyle]} pointerEvents="none">
            <Animated.View style={[st.faceContent, frontParallax]}>
              <View style={st.modalHeader}>
                <View style={[st.gridCardIcon, { backgroundColor: selectedCard.iconBg, width: 44, height: 44, borderRadius: 12 }]}>
                  {renderIcon(selectedCard.iconType, '#ffffff', 24)}
                </View>
                <View style={st.gridInfoBtn}>
                  <Info size={16} color="#94a3b8" />
                </View>
              </View>
              <Text style={st.modalCardTitle}>{selectedCard.title}</Text>
              <Text style={st.modalCardDesc}>{selectedCard.desc}</Text>
              <View style={st.spacer} />
              <View style={st.modalAddBtn}>
                <Text style={[st.gridCardBtnText, { color: selectedCard.accentColor }]}>Add</Text>
              </View>
            </Animated.View>

            {/* Glossy Reflection Overlay */}
            <Animated.View style={[StyleSheet.absoluteFill, st.lightingOverlay, frontHighlightStyle]} pointerEvents="none">
              <Canvas style={StyleSheet.absoluteFill}>
                <RoundedRect x={0} y={0} width={CARD_W} height={CARD_H} r={32}>
                  <SkiaLinearGradient
                    start={vec(0, 0)}
                    end={vec(CARD_W, 0)}
                    colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0)']}
                  />
                </RoundedRect>
              </Canvas>
            </Animated.View>
          </Animated.View>

          {/* BACK FACE (Detailed Info screen) */}
          <Animated.View style={[st.face, st.backFace, backStyle]}>
            <Animated.ScrollView
              style={[st.faceContent, backParallax]}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={st.scrollContainer}
            >
              <View style={st.modalHeader}>
                <View style={[st.gridCardIcon, { backgroundColor: selectedCard.iconBg, width: 36, height: 36, borderRadius: 10, transform: [{ scale: 0.8 }] }]}>
                  {renderIcon(selectedCard.iconType, '#ffffff', 18)}
                </View>
                <Pressable onPress={closeCardDetails} style={st.closeBtn} hitSlop={12}>
                  <X size={18} color="#64748b" />
                </Pressable>
              </View>

              <Text style={st.backTitle}>{selectedCard.detailsTitle}</Text>
              <Text style={st.backSubtitle}>{selectedCard.detailsDesc}</Text>

              <Text style={st.howItWorks}>How it works</Text>

              <View style={st.featureList}>
                {selectedCard.features.map((feat, index) => (
                  <View key={index} style={st.featureItem}>
                    <View style={st.featureIconContainer}>
                      {renderIcon(feat.icon, feat.color, 22)}
                    </View>
                    <View style={st.featureText}>
                      <Text style={st.featureLabel}>{feat.label}</Text>
                      <Text style={st.featureDesc}>{feat.desc}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Animated.ScrollView>

            {/* Glossy Reflection Overlay */}
            <Animated.View style={[StyleSheet.absoluteFill, st.lightingOverlay, backHighlightStyle]} pointerEvents="none">
              <Canvas style={StyleSheet.absoluteFill}>
                <RoundedRect x={0} y={0} width={CARD_W} height={CARD_H} r={32}>
                  <SkiaLinearGradient
                    start={vec(0, 0)}
                    end={vec(CARD_W, 0)}
                    colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0)']}
                  />
                </RoundedRect>
              </Canvas>
            </Animated.View>
          </Animated.View>

        </Animated.View>
      )}
    </View>
  );
};

export default SharedElementFlip;

const st = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  gridHeader: {
    paddingHorizontal: 20,
    paddingTop: 82,
    paddingBottom: 16,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  mainSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
    lineHeight: 20,
  },
  gridContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  gridCard: {
    width: (SCREEN_WIDTH - 56) / 2,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    padding: 16,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 2,
  },
  gridCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  gridCardIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ascendIconContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#fbbf24',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  gridInfoBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  gridCardDesc: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
    height: 36,
    marginBottom: 16,
  },
  gridCardBtn: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  gridCardBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },

  // Backdrop overlay
  backdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    zIndex: 10,
  },

  // Modal Container
  modalContainer: {
    position: 'absolute',
    left: (SCREEN_WIDTH - CARD_W) / 2,
    top: (SCREEN_HEIGHT - CARD_H) / 2 - 40,
    width: CARD_W,
    height: CARD_H,
    zIndex: 11,
  },
  face: {
    position: 'absolute',
    width: CARD_W,
    height: CARD_H,
    borderRadius: 32,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  frontFace: {
    padding: 24,
  },
  backFace: {
    backgroundColor: '#ffffff',
  },
  faceContent: {
    flex: 1,
  },
  scrollContainer: {
    padding: 24,
    paddingBottom: 36,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalCardTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
  },
  modalCardDesc: {
    fontSize: 16,
    color: '#64748b',
    lineHeight: 22,
  },
  modalAddBtn: {
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: 'center',
  },
  spacer: {
    flex: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Back Face detailed styles
  backTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    lineHeight: 28,
    marginBottom: 10,
  },
  backSubtitle: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
    marginBottom: 24,
  },
  howItWorks: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 16,
  },
  featureList: {
    gap: 20,
  },
  featureItem: {
    flexDirection: 'row',
    gap: 16,
  },
  featureIconContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
  },
  lightingOverlay: {
    mixBlendMode: 'overlay',
  },
});
