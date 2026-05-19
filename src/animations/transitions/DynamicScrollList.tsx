import React, { useRef, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions } from 'react-native';
import { MotiView } from 'moti';
import { faker } from '@faker-js/faker';

const { width } = Dimensions.get('window');
const SPACING = 12;
const ITEM_WIDTH = width * 0.45;

interface JobItem {
  id: string;
  job: string;
  color: string;
}

// Curated beautiful vibrant gradient colors for active states
const COLOR_PALETTE = [
  '#FF6B6B', '#4D96FF', '#6BCB77', '#FFD93D', '#9B5DE5',
  '#F15BB5', '#00BBF9', '#00F5D4', '#38B000', '#F72585'
];

// Generate robust mock data with fallback to avoid any faker method changes across versions
const data: JobItem[] = Array.from({ length: 30 }, (_, i) => {
  let jobName = 'Professional';
  try {
    jobName = faker.person.jobTitle();
  } catch {
    try {
      jobName = faker.animal.crocodilia();
    } catch {
      jobName = `Item Slot ${i + 1}`;
    }
  }

  return {
    id: i.toString(),
    job: jobName,
    color: COLOR_PALETTE[i % COLOR_PALETTE.length],
  };
});

export default function DynamicScrollList() {
  const listRef = useRef<FlatList<JobItem>>(null);
  const [index, setIndex] = useState(0);
  const [viewPosition, setViewPosition] = useState(0.5); // 0 = start, 0.5 = center, 1 = end

  // Trigger imperative scrollToIndex whenever index or viewPosition changes [06:26]
  useEffect(() => {
    // Dynamic offset logic: only apply offset if parked at the start [11:12]
    const viewOffset = viewPosition === 0.5 || viewPosition === 1 ? 0 : SPACING;

    try {
      listRef.current?.scrollToIndex({
        index,
        animated: true,
        viewPosition,
        viewOffset,
      });
    } catch (e) {
      console.warn('Scroll warning:', e);
    }
  }, [index, viewPosition]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dynamic Scroll</Text>
        <Text style={styles.headerSubtitle}>FlatList + Moti scrollToIndex Coordinator</Text>
      </View>

      <View style={styles.listWrapper}>
        <FlatList
          ref={listRef}
          data={data}
          horizontal
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={0} // [04:04]
          getItemLayout={(_, index) => ({
            length: ITEM_WIDTH + SPACING,
            offset: (ITEM_WIDTH + SPACING) * index,
            index,
          })}
          contentContainerStyle={{ paddingHorizontal: SPACING + 8, alignItems: 'center' }}
          renderItem={({ item, index: fIndex }) => {
            const isActive = fIndex === index;

            return (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setIndex(fIndex)}
                style={styles.cardPressable}
              >
                {/* MotiView for declarative active-state animations [12:06] */}
                <MotiView
                  animate={{
                    backgroundColor: isActive ? item.color : 'rgba(255, 255, 255, 0.08)',
                    scale: isActive ? 1.05 : 0.95,
                    opacity: isActive ? 1 : 0.6,
                    shadowOpacity: isActive ? 0.3 : 0,
                  }}
                  transition={{
                    type: 'timing',
                    duration: 400, // [13:06]
                  }}
                  style={[
                    styles.item,
                    {
                      width: ITEM_WIDTH,
                      shadowColor: item.color,
                    }
                  ]}
                >
                  <Text style={[styles.text, { color: isActive ? '#000' : '#fff' }]}>
                    {item.job}
                  </Text>
                  <MotiView
                    animate={{
                      opacity: isActive ? 1 : 0,
                      translateY: isActive ? 0 : 10,
                    }}
                    style={styles.activePill}
                  >
                    <Text style={styles.activePillText}>Active</Text>
                  </MotiView>
                </MotiView>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <View style={styles.controls}>
        {/* Position Toggles [08:35] */}
        <View style={styles.controlSection}>
          <Text style={styles.sectionLabel}>Scroll Anchor Alignment</Text>
          <View style={styles.row}>
            <TouchableOpacity
              onPress={() => setViewPosition(0)}
              style={[styles.btn, viewPosition === 0 && styles.activeBtn]}
            >
              <Text style={[styles.btnText, viewPosition === 0 && styles.activeBtnText]}>Start</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setViewPosition(0.5)}
              style={[styles.btn, viewPosition === 0.5 && styles.activeBtn]}
            >
              <Text style={[styles.btnText, viewPosition === 0.5 && styles.activeBtnText]}>Center</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setViewPosition(1)}
              style={[styles.btn, viewPosition === 1 && styles.activeBtn]}
            >
              <Text style={[styles.btnText, viewPosition === 1 && styles.activeBtnText]}>End</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Index Modifiers [04:47] */}
        <View style={styles.controlSection}>
          <Text style={styles.sectionLabel}>Imperative Index Navigation</Text>
          <View style={styles.row}>
            <TouchableOpacity
              onPress={() => setIndex(prev => (prev === 0 ? 0 : prev - 1))}
              style={styles.navBtn}
            >
              <Text style={styles.navBtnText}>{'❮ Prev'}</Text>
            </TouchableOpacity>
            <View style={styles.indexIndicator}>
              <Text style={styles.indexText}>{index + 1} / {data.length}</Text>
            </View>
            <TouchableOpacity
              onPress={() => setIndex(prev => (prev === data.length - 1 ? prev : prev + 1))}
              style={styles.navBtn}
            >
              <Text style={styles.navBtnText}>{'Next ❯'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#0F172A', // Slate 900
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94A3B8', // Slate 400
    marginTop: 4,
  },
  listWrapper: {
    height: 180,
    justifyContent: 'center',
  },
  cardPressable: {
    height: 140,
    justifyContent: 'center',
  },
  item: {
    padding: SPACING * 1.5,
    marginRight: SPACING,
    borderRadius: 20,
    height: 120,
    justifyContent: 'space-between',
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  text: {
    fontSize: 15,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  activePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#000',
    textTransform: 'uppercase',
  },
  controls: {
    marginTop: 24,
    paddingHorizontal: 24,
    gap: 20,
  },
  controlSection: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B', // Slate 500
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  btn: {
    flex: 1,
    padding: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  activeBtn: {
    backgroundColor: '#7C3AED', // Violet 600
    borderColor: '#8B5CF6',
  },
  btnText: {
    fontWeight: '700',
    color: '#94A3B8',
    fontSize: 13,
  },
  activeBtnText: {
    color: '#FFF',
  },
  navBtn: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  navBtnText: {
    fontWeight: '800',
    color: '#0F172A',
    fontSize: 14,
  },
  indexIndicator: {
    flex: 1.2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  indexText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFF',
  },
});
