import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import type {Task} from '../../store/slices/taskSlice';
import {COLORS, SPACING, FONT_SIZES, BORDER_RADIUS} from '../../constants/theme';

interface TaskCardProps {
  task: Task;
  index: number; // For staggered animation delay
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onPress?: (task: Task) => void;
}

/**
 * Calculate a human-readable deadline string
 * e.g., "Overdue", "Due today", "2 days left"
 */
function getDeadlineLabel(deadline: string): {text: string; isUrgent: boolean} {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffMs = deadlineDate.getTime() - now.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffMs < 0) {
    return {text: '⚠️ Overdue', isUrgent: true};
  }
  if (diffDays === 0) {
    return {text: '🔥 Due today', isUrgent: true};
  }
  if (diffDays === 1) {
    return {text: '⏰ Due tomorrow', isUrgent: true};
  }
  if (diffDays <= 7) {
    return {text: `📅 ${diffDays} days left`, isUrgent: false};
  }
  return {text: `📅 ${deadlineDate.toLocaleDateString()}`, isUrgent: false};
}

/**
 * Get the color for a priority level
 */
function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'high':
      return COLORS.priorityHigh;
    case 'medium':
      return COLORS.priorityMedium;
    case 'low':
      return COLORS.priorityLow;
    default:
      return COLORS.textMuted;
  }
}

export default function TaskCard({
  task,
  index,
  onToggleComplete,
  onDelete,
  onPress,
}: TaskCardProps) {
  // Animated values for entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  // Staggered entrance: each card animates slightly after the previous one
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: index * 80, // Stagger: 80ms between each card
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, index]);

  const priorityColor = getPriorityColor(task.priority);
  const deadline = task.deadline
    ? getDeadlineLabel(task.deadline)
    : {text: '', isUrgent: false};

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fadeAnim,
          transform: [{translateY: slideAnim}],
          // Left border color = priority color
          borderLeftColor: priorityColor,
        },
        task.isCompleted && styles.cardCompleted,
      ]}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onPress?.(task)}
        style={styles.cardContent}>
        {/* Top row: Priority badge + Category + Deadline */}
        <View style={styles.topRow}>
          <View style={styles.badgeRow}>
            {/* Priority Badge */}
            <View
              style={[styles.priorityBadge, {backgroundColor: priorityColor}]}>
              <Text style={styles.priorityText}>
                {task.priority.toUpperCase()}
              </Text>
            </View>

            {/* Category Badge */}
            {task.category ? (
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{task.category}</Text>
              </View>
            ) : null}
          </View>

          {/* Completion checkbox circle */}
          <TouchableOpacity
            onPress={() => onToggleComplete(task._id)}
            style={[
              styles.checkCircle,
              task.isCompleted && {
                backgroundColor: COLORS.success,
                borderColor: COLORS.success,
              },
            ]}>
            {task.isCompleted && <Text style={styles.checkMark}>✓</Text>}
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text
          style={[styles.title, task.isCompleted && styles.titleCompleted]}
          numberOfLines={2}>
          {task.title}
        </Text>

        {/* Description */}
        {task.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {task.description}
          </Text>
        ) : null}

        {/* Bottom row: Deadline + Delete */}
        <View style={styles.bottomRow}>
          {deadline.text ? (
            <Text
              style={[
                styles.deadlineText,
                deadline.isUrgent && styles.deadlineUrgent,
              ]}>
              {deadline.text}
            </Text>
          ) : (
            <View />
          )}

          {/* Delete button */}
          <TouchableOpacity
            onPress={() => onDelete(task._id)}
            style={styles.deleteBtn}>
            <Text style={styles.deleteBtnText}>🗑</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    // Subtle shadow for depth
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  cardCompleted: {
    opacity: 0.55,
  },
  cardContent: {
    padding: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  priorityBadge: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  priorityText: {
    color: COLORS.textOnPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  categoryBadge: {
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.3)',
  },
  categoryText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkMark: {
    color: COLORS.textOnPrimary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    lineHeight: 22,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  description: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 20,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  deadlineText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  deadlineUrgent: {
    color: COLORS.priorityHigh,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: SPACING.xs,
  },
  deleteBtnText: {
    fontSize: 18,
  },
});
