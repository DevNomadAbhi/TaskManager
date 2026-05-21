import React, { useCallback } from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootContainer } from '../../components/RootContainer';
import { OutlinedTextInput } from '../../components/PaperTextInput';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { ScreenName } from '../../navigation/ScreenName';
import { MainStackParamList } from '../../navigation/ScreenType';
import { createTask, updateTask } from '../../store/tasksSlice';
import { syncPendingTasks } from '../../features/tasks/domain/tasksThunks';
import { fontPixel, heightPixel } from '../../utils/responsive';

type Props = NativeStackScreenProps<
  MainStackParamList,
  ScreenName.CreateEditTaskScreen
>;

type TaskFormValues = {
  title: string;
  completed: boolean;
};

const CreateEditTaskScreen = ({ navigation, route }: Props) => {
  const dispatch = useAppDispatch();
  const taskId = route.params?.taskId;
  const task = useAppSelector(state =>
    taskId ? state.tasks.items.find(item => item.id === taskId) : undefined,
  );
  const isOffline = useAppSelector(state => state.tasks.isOffline);
  const isEditMode = Boolean(task);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    defaultValues: {
      title: task?.title ?? '',
      completed: task?.completed ?? false,
    },
  });

  const handleSave = useCallback(
    (values: TaskFormValues) => {
      if (task) {
        dispatch(
          updateTask({
            id: task.id,
            title: values.title,
            completed: values.completed,
          }),
        );
      } else {
        dispatch(createTask({ title: values.title }));
      }

      if (!isOffline) {
        dispatch(syncPendingTasks());
      }

      navigation.goBack();
    },
    [dispatch, isOffline, navigation, task],
  );

  return (
    <RootContainer scroll scrollContentStyle={styles.container}>
      <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{isEditMode ? 'Edit Task' : 'Create Task'}</Text>
      <Text style={styles.subtitle}>
        Changes are saved immediately and synced when internet is available.
      </Text>

      <OutlinedTextInput
        control={control}
        name="title"
        label="Task title"
        placeholder="Enter task title"
        error={errors.title?.message}
        rules={{
          required: 'Task title is required',
          minLength: {
            value: 3,
            message: 'Task title must be at least 3 characters',
          },
        }}
      />

      <Controller
        control={control}
        name="completed"
        render={({ field: { onChange, value } }) => (
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchTitle}>Completed</Text>
              <Text style={styles.switchCopy}>Mark this task as done.</Text>
            </View>
            <Switch
              value={value}
              onValueChange={onChange}
              trackColor={{ false: '#D1D5DB', true: '#BFDBFE' }}
              thumbColor={value ? '#2563EB' : '#F9FAFB'}
            />
          </View>
        )}
      />

      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.primaryButton}
        onPress={handleSubmit(handleSave)}
      >
        <Text style={styles.primaryButtonText}>
          {isEditMode ? 'Save Changes' : 'Create Task'}
        </Text>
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
    fontSize: fontPixel(28),
    fontWeight: '800',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: fontPixel(14),
    lineHeight: heightPixel(20),
    marginBottom: heightPixel(28),
    marginTop: heightPixel(8),
  },
  switchRow: {
    alignItems: 'center',
    backgroundColor: '#F7F8FA',
    borderColor: '#E5E7EB',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: heightPixel(22),
    padding: heightPixel(14),
  },
  switchTitle: {
    color: '#111827',
    fontSize: fontPixel(15),
    fontWeight: '800',
  },
  switchCopy: {
    color: '#6B7280',
    fontSize: fontPixel(13),
    marginTop: heightPixel(4),
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 8,
    height: heightPixel(48),
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: fontPixel(16),
    fontWeight: '800',
  },
});

export default CreateEditTaskScreen;
