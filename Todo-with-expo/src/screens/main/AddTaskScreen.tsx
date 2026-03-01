import React, {useRef, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {MainStackParamList} from '../../navigation/types';
import {useAppDispatch} from '../../store/hooks';
import {addTask, Priority} from '../../store/slices/taskSlice';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '../../constants/theme';

type AddTaskScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'AddTask'>;
};

// Predefined task categories
const CATEGORIES = [
  {label: '💼 Work', value: 'Work'},
  {label: '👤 Personal', value: 'Personal'},
  {label: '🛒 Shopping', value: 'Shopping'},
  {label: '💪 Health', value: 'Health'},
  {label: '📚 Study', value: 'Study'},
  {label: '🎯 Goals', value: 'Goals'},
  {label: '🏠 Home', value: 'Home'},
  {label: '📦 Other', value: 'Other'},
];

// Priority options with their display properties
const PRIORITY_OPTIONS: {key: Priority; label: string; emoji: string; color: string}[] = [
  {key: 'low', label: 'Low', emoji: '🟢', color: COLORS.priorityLow},
  {key: 'medium', label: 'Medium', emoji: '🟡', color: COLORS.priorityMedium},
  {key: 'high', label: 'High', emoji: '🔴', color: COLORS.priorityHigh},
];

export default function AddTaskScreen({navigation}: AddTaskScreenProps) {
  const titleRef = useRef<string>('');
  const descriptionRef = useRef<string>('');

  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<string>('Personal');
  const [deadline, setDeadline] = useState<Date>(
    new Date(Date.now() + 86400000), // Default: tomorrow
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const dispatch = useAppDispatch();

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  /**
   * Handle task creation using Redux Thunk
   */
  const handleAddTask = () => {
    const title = titleRef.current.trim();
    const description = descriptionRef.current.trim();

    if (!title) {
      Alert.alert('Missing Title', 'Please enter a task title');
      return;
    }

    const newTask = {
      title,
      description,
      deadline: deadline.toISOString(),
      priority,
      category,
    };

    dispatch(addTask(newTask))
      .unwrap()
      .then(() => {
        navigation.goBack();
      })
      .catch((err) => {
        Alert.alert('Error', err);
      });
  };

  /**
   * Handle date picker change
   */
  const onDateChange = (_event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      // Preserve time, update date
      const newDeadline = new Date(deadline);
      newDeadline.setFullYear(selectedDate.getFullYear());
      newDeadline.setMonth(selectedDate.getMonth());
      newDeadline.setDate(selectedDate.getDate());
      setDeadline(newDeadline);
    }
  };

  /**
   * Handle time picker change
   */
  const onTimeChange = (_event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      // Preserve date, update time
      const newDeadline = new Date(deadline);
      newDeadline.setHours(selectedTime.getHours());
      newDeadline.setMinutes(selectedTime.getMinutes());
      setDeadline(newDeadline);
    }
  };

  /**
   * Format the deadline date for display
   */
  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.gradientEnd, COLORS.surface, COLORS.background]}
      start={{x: 0, y: 0}}
      end={{x: 0.5, y: 1}}
      style={styles.gradient}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent
        />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Task ✨</Text>
          <View style={styles.spacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <Animated.View
            style={{opacity: fadeAnim, transform: [{translateY: slideAnim}]}}>
            {/* ===== TITLE INPUT ===== */}
            <View style={styles.section}>
              <Text style={styles.label}>📌 Task Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="What needs to be done?"
                placeholderTextColor={COLORS.textMuted}
                onChangeText={text => {
                  titleRef.current = text;
                }}
              />
            </View>

            {/* ===== DESCRIPTION INPUT ===== */}
            <View style={styles.section}>
              <Text style={styles.label}>📝 Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add more details about this task..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                onChangeText={text => {
                  descriptionRef.current = text;
                }}
              />
            </View>

            {/* ===== DEADLINE (Date + Time Pickers) ===== */}
            <View style={styles.section}>
              <Text style={styles.label}>📅 Deadline</Text>
              <View style={styles.dateTimeRow}>
                {/* Date Picker Button */}
                <TouchableOpacity
                  style={styles.dateTimeBtn}
                  onPress={() => setShowDatePicker(true)}>
                  <Text style={styles.dateTimeBtnText}>
                    {formatDate(deadline)}
                  </Text>
                </TouchableOpacity>
                {/* Time Picker Button */}
                <TouchableOpacity
                  style={styles.dateTimeBtn}
                  onPress={() => setShowTimePicker(true)}>
                  <Text style={styles.dateTimeBtnText}>
                    ⏰ {formatTime(deadline)}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Native Date Picker (shows as modal on Android) */}
              {showDatePicker && (
                <DateTimePicker
                  value={deadline}
                  mode="date"
                  display="default"
                  onChange={onDateChange}
                  minimumDate={new Date()}
                />
              )}
              {/* Native Time Picker */}
              {showTimePicker && (
                <DateTimePicker
                  value={deadline}
                  mode="time"
                  display="default"
                  onChange={onTimeChange}
                />
              )}
            </View>

            {/* ===== PRIORITY SELECTION ===== */}
            <View style={styles.section}>
              <Text style={styles.label}>🎯 Priority</Text>
              <View style={styles.priorityRow}>
                {PRIORITY_OPTIONS.map(opt => {
                  const isSelected = priority === opt.key;
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      style={[
                        styles.priorityBtn,
                        isSelected && {
                          backgroundColor: opt.color,
                          borderColor: opt.color,
                          shadowColor: opt.color,
                          shadowOffset: {width: 0, height: 3},
                          shadowOpacity: 0.4,
                          shadowRadius: 8,
                          elevation: 6,
                        },
                      ]}
                      onPress={() => setPriority(opt.key)}
                      activeOpacity={0.7}>
                      <Text style={styles.priorityEmoji}>{opt.emoji}</Text>
                      <Text
                        style={[
                          styles.priorityLabel,
                          isSelected && styles.priorityLabelSelected,
                        ]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* ===== CATEGORY SELECTION ===== */}
            <View style={styles.section}>
              <Text style={styles.label}>🏷️ Category</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map(cat => {
                  const isSelected = category === cat.value;
                  return (
                    <TouchableOpacity
                      key={cat.value}
                      style={[
                        styles.categoryChip,
                        isSelected && styles.categoryChipSelected,
                      ]}
                      onPress={() => setCategory(cat.value)}
                      activeOpacity={0.7}>
                      <Text
                        style={[
                          styles.categoryChipText,
                          isSelected && styles.categoryChipTextSelected,
                        ]}>
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* ===== CREATE TASK BUTTON ===== */}
            <TouchableOpacity
              onPress={handleAddTask}
              activeOpacity={0.85}
              style={styles.createBtnWrapper}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.secondary]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.createBtn}>
                <Text style={styles.createBtnText}>✨ Create Task</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xxl + 10,
    paddingBottom: SPACING.md,
  },
  backButton: {
    paddingVertical: SPACING.sm,
    paddingRight: SPACING.md,
  },
  backText: {
    color: COLORS.primaryLight,
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  spacer: {
    width: 60,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl + 20,
  },
  section: {
    marginBottom: SPACING.lg + 4,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: 'rgba(30, 30, 30, 0.9)',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    height: 110,
    paddingTop: SPACING.sm + 4,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  dateTimeBtn: {
    flex: 1,
    backgroundColor: 'rgba(30, 30, 30, 0.9)',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateTimeBtnText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  priorityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 4,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.xs,
  },
  priorityEmoji: {
    fontSize: 14,
  },
  priorityLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  priorityLabelSelected: {
    color: COLORS.textOnPrimary,
    fontWeight: '800',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  categoryChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: COLORS.primary,
  },
  categoryChipText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  categoryChipTextSelected: {
    color: COLORS.primaryLight,
    fontWeight: '700',
  },
  createBtnWrapper: {
    marginTop: SPACING.sm,
    shadowColor: COLORS.primary,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  createBtn: {
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md + 2,
    alignItems: 'center',
  },
  createBtnText: {
    color: COLORS.textOnPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
