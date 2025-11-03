import { CreateTaskForm } from "@/components/CreateTaskForm";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { TaskItem } from "@/components/TaskItem";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTasks } from "@/hooks/useTasks";
import { Alert, ScrollView, StyleSheet } from "react-native";

const MOCK_USER_ID = "user123"; // Replace with actual auth

export default function TaskScreen() {
  const { tasks, loading, error, createTask, updateTask, deleteTask } =
    useTasks(MOCK_USER_ID);

  const handleStatusChange = async (
    taskId: string,
    status: "pending" | "in-progress" | "completed"
  ) => {
    try {
      await updateTask(taskId, { status });
    } catch (error) {
      Alert.alert("Error", "Failed to update task");
    }
  };

  const handleDelete = async (taskId: string) => {
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTask(taskId);
          } catch (error) {
            Alert.alert("Error", "Failed to delete task");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <>
        <LoadingSpinner message="Loading tasks..." />
      </>
    );
  }

  if (error) {
    return (
      <>
        <ThemedView style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>⚠️ {error}</ThemedText>
          <ThemedText style={styles.errorSubtext}>
            Pull down to refresh
          </ThemedText>
        </ThemedView>
      </>
    );
  }

  return (
    <>
      <ScrollView style={styles.container}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Task Manager</ThemedText>
        </ThemedView>

        <CreateTaskForm onSubmit={createTask} />

        <ThemedView style={styles.taskList}>
          {tasks.length === 0 ? (
            <ThemedText>No tasks yet. Create your first task above!</ThemedText>
          ) : (
            tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
                canEdit={task.createdBy === MOCK_USER_ID}
              />
            ))
          )}
        </ThemedView>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  taskList: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: "center",
  },
});
