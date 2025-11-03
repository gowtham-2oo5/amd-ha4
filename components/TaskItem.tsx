import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Task } from '@/types/task';
import { ThemedView } from './themed-view';
import { ThemedText } from './themed-text';

interface TaskItemProps {
  task: Task;
  onStatusChange: (taskId: string, status: Task['status']) => void;
  onDelete: (taskId: string) => void;
  canEdit: boolean;
}

export function TaskItem({ task, onStatusChange, onDelete, canEdit }: TaskItemProps) {
  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'in-progress': return '#3b82f6';
      case 'completed': return '#10b981';
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="defaultSemiBold">{task.title}</ThemedText>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(task.status) }]}>
          <Text style={styles.statusText}>{task.status}</Text>
        </View>
      </View>
      <ThemedText>{task.description}</ThemedText>
      {task.assignedTo && (
        <ThemedText style={styles.assignee}>Assigned to: {task.assignedTo}</ThemedText>
      )}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => onStatusChange(task.id, 'in-progress')}
          disabled={!canEdit && task.status !== 'pending'}
        >
          <Text style={styles.buttonText}>Start</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={() => onStatusChange(task.id, 'completed')}
          disabled={!canEdit && task.status === 'pending'}
        >
          <Text style={styles.buttonText}>Complete</Text>
        </TouchableOpacity>
        {canEdit && (
          <TouchableOpacity
            style={[styles.button, styles.deleteButton]}
            onPress={() => onDelete(task.id)}
          >
            <Text style={styles.buttonText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  assignee: {
    fontStyle: 'italic',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  button: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});