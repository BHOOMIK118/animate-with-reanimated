import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Switch,
  ScrollView,
  Pressable,
  TextInput
} from 'react-native';
import Animated, {
  LinearTransition,
  FadeInUp,
  FadeOutDown
} from 'react-native-reanimated';
import { formatTime } from '@/src/utils/animation';

// Type definitions matching video specifications
type WeekDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

const WEEKDAYS: WeekDay[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

const SPACING = 16;
const BORDER_RADIUS = 12;
const MIN_COLOR = '#e4e4e7'; // Base grey frame border 

// Custom Animated Extension to support interactive structural shuffles
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TimeSlotProps = {
  hour: number;
  onRemove: () => void;
};

// Sub-Item Entry Rows with matching dynamic entry/exit triggers
const TimeSlotRow = ({ hour, onRemove }: TimeSlotProps) => {
  return (
    <Animated.View
      entering={FadeInUp.duration(300)}
      exiting={FadeOutDown.duration(250)}
      layout={LinearTransition.springify().damping(15)}
      style={styles.slotRow}
    >
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.timeInput}
          defaultValue={formatTime(hour)}
          placeholder="Start"
        />
        <Text style={styles.hyphen}>-</Text>
        <TextInput
          style={styles.timeInput}
          defaultValue={formatTime(hour + 1)}
          placeholder="End"
        />
      </View>

      <Pressable onPress={onRemove} style={styles.removeButton}>
        <Text style={styles.removeButtonText}>✕</Text>
      </Pressable>
    </Animated.View>
  );
};

// Accordion Body Controller block
const DayBlock = () => {
  const [hours, setHours] = useState<number[]>([8]); // Initial baseline state starts at 08:00 AM

  const addTimeSlot = () => {
    setHours(prev => {
      const lastHour = prev.length > 0 ? prev[prev.length - 1] : 7;
      return [...prev, lastHour + 1];
    });
  };

  const removeTimeSlot = (targetIndex: number) => {
    setHours(prev => prev.filter((_, idx) => idx !== targetIndex));
  };

  return (
    <Animated.View
      entering={FadeInUp.duration(300)}
      exiting={FadeOutDown.duration(250)}
      layout={LinearTransition.springify().damping(150)}
      style={styles.blockInnerContainer}
    >
      {hours.map((hour, idx) => (
        <TimeSlotRow
          key={`${hour}-${idx}`}
          hour={hour}
          onRemove={() => removeTimeSlot(idx)}
        />
      ))}

      <AnimatedPressable
        layout={LinearTransition.springify().damping(150)}
        onPress={addTimeSlot}
        style={styles.addButton}
      >
        <Text style={styles.addButtonText}>+ Add time slot</Text>
      </AnimatedPressable>
    </Animated.View>
  );
};

// Root Single Day Frame Manager node 
const DayRow = ({ day }: { day: WeekDay }) => {
  const [isOn, setIsOn] = useState(false);

  return (
    <Animated.View
      layout={LinearTransition.springify().damping(150)}
      style={[
        styles.dayCardContainer,
        { backgroundColor: isOn ? 'transparent' : '#f4f4f5' }
      ]}
    >
      {/* Header Controller Bar */}
      <View style={styles.cardHeader}>
        <Text style={styles.dayText}>{day}</Text>
        <Switch
          value={isOn}
          onValueChange={setIsOn}
          trackColor={{ true: '#27272a', false: '#d4d4d8' }}
          thumbColor="#ffffff"
          style={styles.switchScale}
        />
      </View>

      {/* Accordion Context Toggle Expansion */}
      {isOn && <DayBlock />}
    </Animated.View>
  );
};

// Primary Scaffold Component
export default function Scheduler() {
  return (
    <View style={styles.screenView}>
      <Text style={styles.screenTitle}>Weekly Schedule</Text>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {WEEKDAYS.map((day) => (
          <DayRow key={day} day={day} />
        ))}
      </ScrollView>
    </View>
  );
}

// Global UI Layout Rules
const styles = StyleSheet.create({
  screenView: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: 60,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#18181b',
    paddingHorizontal: SPACING,
    marginBottom: 20,
  },
  scrollContainer: {
    paddingHorizontal: SPACING,
    paddingBottom: 40,
    gap: 12,
  },
  dayCardContainer: {
    borderWidth: 1,
    borderColor: MIN_COLOR,
    borderRadius: BORDER_RADIUS,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: SPACING,
  },
  dayText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#27272a',
  },
  switchScale: {
    transform: [{ scale: 0.8 }],
    // transformOrigin is a newer RN feature or web-only? 
    // In RN, we usually use transform: [{ scale: 0.8 }] and then layout centering.
    // However, Reanimated 3+ supports transformOrigin on some platforms.
  },
  blockInnerContainer: {
    paddingHorizontal: SPACING,
    paddingBottom: SPACING,
    gap: 10,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: MIN_COLOR,
    borderRadius: 8,
    padding: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timeInput: {
    width: 75,
    height: 36,
    backgroundColor: '#f4f4f5',
    borderRadius: 6,
    textAlign: 'center',
    color: '#18181b',
    fontWeight: '500',
    fontSize: 14,
  },
  hyphen: {
    paddingHorizontal: 10,
    color: '#71717a',
    fontWeight: '500',
  },
  removeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },
  addButton: {
    height: 40,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#a1a1aa',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: '#fafafa',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#71717a',
  },
});
