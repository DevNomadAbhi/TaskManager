import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootContainer } from '../../components/RootContainer';
import { OutlinedTextInput } from '../../components/PaperTextInput';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { ScreenName } from '../../navigation/ScreenName';
import { MainStackParamList } from '../../navigation/ScreenType';
import { setOfflineStatus } from '../../store/tasksSlice';
import {
  fetchTasks,
  hydrateTasks,
  syncPendingTasks,
} from '../../features/tasks/domain/tasksThunks';
import { Task } from '../../features/tasks/domain/types';
import { logout } from '../../store/authSlice';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';

type Props = NativeStackScreenProps<
  MainStackParamList,
  ScreenName.DashboardScreen
>;

const useDebouncedValue = (value: string, delay = 350) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);

    return () => clearTimeout(timer);
  }, [delay, value]);

  return debouncedValue;
};

type TaskRowProps = {
  task: Task;
  onPress: (id: number) => void;
};

const TaskRow = memo(({ task, onPress }: TaskRowProps) => {
  const statusStyle = task.completed
    ? styles.completedBadge
    : styles.pendingBadge;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.taskCard}
      onPress={() => onPress(task.id)}
    >
      <View style={styles.taskHeader}>
        <Text numberOfLines={2} style={styles.taskTitle}>
          {task.title}
        </Text>
        <View style={[styles.statusBadge, statusStyle]}>
          <Text style={styles.statusText}>
            {task.completed ? 'Done' : 'Open'}
          </Text>
        </View>
      </View>
      <Text style={styles.taskMeta}>
        Created {new Date(task.createdAt).toLocaleDateString()}
        {!task.isSynced ? ' • Pending sync' : ''}
      </Text>
    </TouchableOpacity>
  );
});

const TaskDashboardScreen = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const [searchText, setSearchText] = useState('');
  const debouncedSearch = useDebouncedValue(searchText);
  const {
    error,
    hasMore,
    isOffline,
    items,
    loading,
    pendingMutations,
    refreshing,
    syncing,
  } = useAppSelector(state => state.tasks);

  useEffect(() => {
    dispatch(hydrateTasks());
    dispatch(fetchTasks({ page: 1, replace: true }));

    const unsubscribe = NetInfo.addEventListener(state => {
      const offline = !state.isConnected || state.isInternetReachable === false;

      dispatch(setOfflineStatus(offline));

      if (!offline) {
        dispatch(syncPendingTasks());
      }
    });

    return unsubscribe;
  }, [dispatch]);

  const filteredTasks = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    if (!query) {
      return items;
    }

    return items.filter(task => task.title.toLowerCase().includes(query));
  }, [debouncedSearch, items]);

  const handleRefresh = useCallback(() => {
    dispatch(fetchTasks({ page: 1, replace: true }));
  }, [dispatch]);

  const handleLoadMore = useCallback(() => {
    if (!loading && hasMore && !debouncedSearch) {
      dispatch(fetchTasks());
    }
  }, [debouncedSearch, dispatch, hasMore, loading]);

  const handleTaskPress = useCallback(
    (taskId: number) => {
      navigation.navigate(ScreenName.TaskDetailScreen, { taskId });
    },
    [navigation],
  );

  const handleCreate = useCallback(() => {
    navigation.navigate(ScreenName.CreateEditTaskScreen);
  }, [navigation]);

  const renderTask = useCallback<ListRenderItem<Task>>(
    ({ item }) => <TaskRow task={item} onPress={handleTaskPress} />,
    [handleTaskPress],
  );

  const keyExtractor = useCallback((item: Task) => String(item.id), []);

  const listEmptyComponent = useMemo(() => {
    if (loading) {
      return null;
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>
          {error ? 'Could not load tasks' : 'No tasks found'}
        </Text>
        <Text style={styles.emptyCopy}>
          {error
            ? error
            : 'Create a task or adjust your search to see results here.'}
        </Text>
        {error ? (
          <TouchableOpacity style={styles.secondaryButton} onPress={handleRefresh}>
            <Text style={styles.secondaryButtonText}>Retry</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }, [error, handleRefresh, loading]);

  const listFooterComponent = useMemo(() => {
    if (!loading || refreshing) {
      return null;
    }

    return <ActivityIndicator color="#2563EB" style={styles.footerLoader} />;
  }, [loading, refreshing]);

  return (
    <RootContainer paddingHNone paddingVNone>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.screenTitle}>Tasks</Text>
            <Text style={styles.screenSubtitle}>
              {filteredTasks.length} visible • {pendingMutations.length} pending
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.logoutButton}
            onPress={() => dispatch(logout())}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {(isOffline || syncing || pendingMutations.length > 0) && (
          <View style={styles.syncBanner}>
            <Text style={styles.syncBannerText}>
              {isOffline
                ? 'Offline mode: local changes will sync later.'
                : syncing
                  ? 'Syncing local changes...'
                  : 'Local changes are waiting to sync.'}
            </Text>
          </View>
        )}

        <OutlinedTextInput
          label="Search"
          placeholder="Search task title"
          outlineContainer={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
        />

        <FlatList
          data={filteredTasks}
          renderItem={renderTask}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={listEmptyComponent}
          ListFooterComponent={listFooterComponent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#2563EB"
            />
          }
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          removeClippedSubviews
          windowSize={7}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.floatingButton}
          onPress={handleCreate}
        >
          <Text style={styles.floatingButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    </RootContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F7F8FA',
    flex: 1,
    paddingHorizontal: widthPixel(20),
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: heightPixel(12),
    paddingTop: heightPixel(18),
  },
  screenTitle: {
    color: '#111827',
    fontSize: fontPixel(28),
    fontWeight: '800',
  },
  screenSubtitle: {
    color: '#6B7280',
    fontSize: fontPixel(13),
    marginTop: heightPixel(4),
  },
  logoutButton: {
    borderColor: '#D1D5DB',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: widthPixel(12),
    paddingVertical: heightPixel(8),
  },
  logoutText: {
    color: '#374151',
    fontSize: fontPixel(13),
    fontWeight: '700',
  },
  syncBanner: {
    backgroundColor: '#EEF6FF',
    borderColor: '#BFDBFE',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: heightPixel(12),
    padding: widthPixel(12),
  },
  syncBannerText: {
    color: '#1D4ED8',
    fontSize: fontPixel(13),
    fontWeight: '600',
  },
  searchInput: {
    marginBottom: heightPixel(8),
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: heightPixel(92),
  },
  taskCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: heightPixel(12),
    padding: widthPixel(14),
  },
  taskHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: widthPixel(10),
    justifyContent: 'space-between',
  },
  taskTitle: {
    color: '#111827',
    flex: 1,
    fontSize: fontPixel(15),
    fontWeight: '700',
    lineHeight: heightPixel(21),
    textTransform: 'capitalize',
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: widthPixel(8),
    paddingVertical: heightPixel(4),
  },
  completedBadge: {
    backgroundColor: '#DCFCE7',
  },
  pendingBadge: {
    backgroundColor: '#FEF3C7',
  },
  statusText: {
    color: '#111827',
    fontSize: fontPixel(11),
    fontWeight: '800',
  },
  taskMeta: {
    color: '#6B7280',
    fontSize: fontPixel(12),
    marginTop: heightPixel(10),
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: widthPixel(24),
  },
  emptyTitle: {
    color: '#111827',
    fontSize: fontPixel(18),
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyCopy: {
    color: '#6B7280',
    fontSize: fontPixel(14),
    lineHeight: heightPixel(20),
    marginTop: heightPixel(8),
    textAlign: 'center',
  },
  secondaryButton: {
    borderColor: '#2563EB',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: heightPixel(18),
    paddingHorizontal: widthPixel(18),
    paddingVertical: heightPixel(10),
  },
  secondaryButtonText: {
    color: '#2563EB',
    fontSize: fontPixel(14),
    fontWeight: '800',
  },
  footerLoader: {
    paddingVertical: heightPixel(18),
  },
  floatingButton: {
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 28,
    bottom: heightPixel(24),
    height: heightPixel(56),
    justifyContent: 'center',
    position: 'absolute',
    right: widthPixel(20),
    width: heightPixel(56),
  },
  floatingButtonText: {
    color: '#FFFFFF',
    fontSize: fontPixel(28),
    fontWeight: '500',
    marginTop: -heightPixel(2),
  },
});

export default TaskDashboardScreen;
