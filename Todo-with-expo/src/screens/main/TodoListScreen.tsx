import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  FlatList,
  RefreshControl,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logoutUser } from '../../store/slices/authSlice';
import { fetchTasks, toggleTaskComplete, deleteTask, Task } from '../../store/slices/taskSlice';
import { sortTasks, SortType } from '../../utils/sortTasks';
import TaskCard from '../../components/task/TaskCard';
import SearchBar from '../../components/common/SearchBar';
import FilterTabs from '../../components/common/FilterTabs';
import StatsCard from '../../components/common/StatsCard';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../constants/theme';

type TodoListScreenProps = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'TodoList'>;
};

// All available sort options
const SORT_OPTIONS: { key: SortType; label: string }[] = [
  { key: 'smart', label: '🧠 Smart' },
  { key: 'deadline', label: '📅 Deadline' },
  { key: 'priority', label: '🔥 Priority' },
  { key: 'newest', label: '🆕 Newest' },
  { key: 'oldest', label: '📜 Oldest' },
];

export default function TodoListScreen({ navigation }: TodoListScreenProps) {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const { tasks } = useAppSelector(state => state.tasks);

  // Fetch tasks on mount
  React.useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  // UI state for filters, search, and sort
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortType, setSortType] = useState<SortType>('smart');
  const [refreshing, setRefreshing] = useState(false);
  const [showSortOptions, setShowSortOptions] = useState(false);

  const filterTabs = useMemo(() => {
    const categories = [...new Set(tasks.map(t => t.category).filter(Boolean))];
    const completedCount = tasks.filter(t => t.isCompleted).length;
    const activeCount = tasks.filter(t => !t.isCompleted).length;

    return [
      { key: 'all', label: 'All', count: tasks.length },
      { key: 'active', label: 'Active', count: activeCount },
      { key: 'completed', label: 'Done', count: completedCount },
      ...categories.map(cat => ({
        key: cat,
        label: cat,
        count: tasks.filter(t => t.category === cat).length,
      })),
    ];
  }, [tasks]);

  const processedTasks = useMemo(() => {
    let filtered = [...tasks];

    // Step 1: Apply category/status filter
    if (activeFilter === 'active') {
      filtered = filtered.filter(t => !t.isCompleted);
    } else if (activeFilter === 'completed') {
      filtered = filtered.filter(t => t.isCompleted);
    } else if (activeFilter !== 'all') {
      // It's a category filter
      filtered = filtered.filter(t => t.category === activeFilter);
    }

    // Step 2: Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        t =>
          t.title.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query),
      );
    }

    // Step 3: Apply smart sort
    return sortTasks(filtered, sortType);
  }, [tasks, activeFilter, searchQuery, sortType]);

  const stats = useMemo(
    () => ({
      total: tasks.length,
      completed: tasks.filter(t => t.isCompleted).length,
      pending: tasks.filter(t => !t.isCompleted).length,
      highPriority: tasks.filter(t => t.priority === 'high' && !t.isCompleted)
        .length,
    }),
    [tasks],
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    dispatch(fetchTasks()).finally(() => setRefreshing(false));
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const renderTask = useCallback(
    ({ item, index }: { item: Task; index: number }) => (
      <TaskCard
        task={item}
        index={index}
        onToggleComplete={(_id: string) => dispatch(toggleTaskComplete(_id))}
        onDelete={(_id: string) => dispatch(deleteTask(_id))}
      />
    ),
    [dispatch],
  );

  // Get the current sort option label
  const currentSortLabel =
    SORT_OPTIONS.find(s => s.key === sortType)?.label || 'Smart';

  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.gradientEnd, COLORS.surface, COLORS.background]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.gradient}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* ========== HEADER ========== */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>
            Hello, {user?.name || 'User'} 👋
          </Text>
          <Text style={styles.subtitle}>
            {tasks.length === 0
              ? "Let's get productive today!"
              : `${stats.pending} tasks pending`}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* ========== STATS CARD ========== */}
      {tasks.length > 0 && (
        <StatsCard
          total={stats.total}
          completed={stats.completed}
          pending={stats.pending}
          highPriority={stats.highPriority}
        />
      )}

      {/*  SEARCH BAR  */}
      <SearchBar onSearch={setSearchQuery} />

      {/*  FILTER TABS  */}
      {tasks.length > 0 && (
        <FilterTabs
          tabs={filterTabs}
          activeTab={activeFilter}
          onTabPress={setActiveFilter}
        />
      )}

      {/*  SORT SELECTOR  */}
      {tasks.length > 0 && (
        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>
            Sorted by: {currentSortLabel}
          </Text>
          <TouchableOpacity
            onPress={() => setShowSortOptions(!showSortOptions)}
            style={styles.sortToggle}>
            <Text style={styles.sortToggleText}>
              {showSortOptions ? 'Hide ▲' : 'Change ▼'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Sort options dropdown */}
      {showSortOptions && (
        <View style={styles.sortOptionsRow}>
          {SORT_OPTIONS.map(option => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.sortOption,
                sortType === option.key && styles.sortOptionActive,
              ]}
              onPress={() => {
                setSortType(option.key);
                setShowSortOptions(false);
              }}>
              <Text
                style={[
                  styles.sortOptionText,
                  sortType === option.key && styles.sortOptionTextActive,
                ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/*  TASK LIST / EMPTY STATE  */}
      {processedTasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>
            {searchQuery ? '🔍' : '📝'}
          </Text>
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'No Results' : 'No Tasks Yet'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? `No tasks matching "${searchQuery}"`
              : 'Tap the + button to create your first task'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={processedTasks}
          keyExtractor={item => item._id}
          renderItem={renderTask}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
              progressBackgroundColor={COLORS.surface}
            />
          }
        />
      )}

      {/*  FLOATING ACTION BUTTON  */}
      <TouchableOpacity
        style={styles.fabWrapper}
        onPress={() => navigation.navigate('AddTask')}
        activeOpacity={0.85}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fab}>
          <Text style={styles.fabText}>+</Text>
        </LinearGradient>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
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
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: FONT_SIZES.xl + 2,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  logoutBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  logoutText: {
    color: COLORS.error,
    fontWeight: '700',
    fontSize: FONT_SIZES.xs,
  },
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  sortLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  sortToggle: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  sortToggleText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  sortOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  sortOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm - 2,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
  sortOptionText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  sortOptionTextActive: {
    color: COLORS.textOnPrimary,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    fontSize: 72,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  fabWrapper: {
    position: 'absolute',
    bottom: SPACING.xl + 4,
    right: SPACING.lg,
    // Shadow around the FAB
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabText: {
    fontSize: 30,
    color: COLORS.textOnPrimary,
    fontWeight: '300',
  },
});
