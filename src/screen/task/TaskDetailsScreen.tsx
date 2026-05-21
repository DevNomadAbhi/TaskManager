import React, { useCallback, useMemo } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootContainer } from '../../components/RootContainer';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { ScreenName } from '../../navigation/ScreenName';
import { MainStackParamList } from '../../navigation/ScreenType';
import { deleteTask } from '../../store/tasksSlice';
import { syncPendingTasks } from '../../features/tasks/domain/tasksThunks';
import { fontPixel, heightPixel, widthPixel } from '../../utils/responsive';

type Props = NativeStackScreenProps<
  MainStackParamList,
  ScreenName.TaskDetailScreen
>;

const TaskDetailsScreen = ({ navigation, route }: Props) => {
  const dispatch = useAppDispatch();
  const task = useAppSelector(state =>
    state.tasks.items.find(item => item.id === route.params.taskId),
  );
  const isOffline = useAppSelector(state => state.tasks.isOffline);

  const createdDate = useMemo(() => {
    if (!task) {
      return '';
    }

    return new Date(task.createdAt).toLocaleString();
  }, [task]);

  const handleEdit = useCallback(() => {
    navigation.navigate(ScreenName.CreateEditTaskScreen, {
      taskId: route.params.taskId,
    });
  }, [navigation, route.params.taskId]);

  const handleDelete = useCallback(() => {
    if (!task) {
      return;
    }

    Alert.alert('Delete task', 'This task will be removed from your list.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          dispatch(deleteTask(task.id));
          if (!isOffline) {
            dispatch(syncPendingTasks());
          }
          navigation.goBack();
        },
      },
    ]);
  }, [dispatch, isOffline, navigation, task]);

  if (!task) {
    return (
      <RootContainer>
        <View style={styles.emptyState}>
          <Text style={styles.title}>Task not found</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={navigation.goBack}>
            <Text style={styles.primaryButtonText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </RootContainer>
    );
  }

  return (
    <RootContainer scroll scrollContentStyle={styles.container}>
      <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{task.title}</Text>

      <View style={styles.infoBlock}>
        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>
          {task.completed ? 'Completed' : 'Pending'}
        </Text>
      </View>

      <View style={styles.infoBlock}>
        <Text style={styles.label}>Created</Text>
        <Text style={styles.value}>{createdDate}</Text>
      </View>

      <View style={styles.infoBlock}>
        <Text style={styles.label}>Sync</Text>
        <Text style={styles.value}>
          {task.isSynced === false ? 'Waiting to sync' : 'Synced'}
        </Text>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={handleEdit}>
        <Text style={styles.primaryButtonText}>Edit Task</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.dangerButton} onPress={handleDelete}>
        <Text style={styles.dangerButtonText}>Delete Task</Text>
      </TouchableOpacity>
    </RootContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: heightPixel(32),
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: heightPixel(20),
    paddingVertical: heightPixel(8),
  },
  backButtonText: {
    color: '#2563EB',
    fontSize: fontPixel(15),
    fontWeight: '800',
  },
  title: {
    color: '#111827',
    fontSize: fontPixel(26),
    fontWeight: '800',
    lineHeight: heightPixel(34),
    marginBottom: heightPixel(24),
    textTransform: 'capitalize',
  },
  infoBlock: {
    backgroundColor: '#F7F8FA',
    borderColor: '#E5E7EB',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: heightPixel(12),
    padding: widthPixel(14),
  },
  label: {
    color: '#6B7280',
    fontSize: fontPixel(12),
    fontWeight: '700',
    marginBottom: heightPixel(6),
  },
  value: {
    color: '#111827',
    fontSize: fontPixel(16),
    fontWeight: '700',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 8,
    height: heightPixel(48),
    justifyContent: 'center',
    marginTop: heightPixel(18),
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: fontPixel(16),
    fontWeight: '800',
  },
  dangerButton: {
    alignItems: 'center',
    borderColor: '#DC2626',
    borderRadius: 8,
    borderWidth: 1,
    height: heightPixel(48),
    justifyContent: 'center',
    marginTop: heightPixel(12),
  },
  dangerButtonText: {
    color: '#DC2626',
    fontSize: fontPixel(16),
    fontWeight: '800',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
  },
});

export default TaskDetailsScreen;
