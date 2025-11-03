import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Task, TaskInput } from '@/types/task';

export function useTasks(userId: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTasks();
  }, [userId]);

  const loadTasks = async () => {
    try {
      console.log('🔥 Attempting to connect to Firestore...');
      setLoading(true);
      setError(null);
      
      // Simple test - just get all tasks first
      const tasksRef = collection(db, 'tasks');
      console.log('📋 Getting tasks collection...');
      
      const snapshot = await getDocs(tasksRef);
      console.log('✅ Firestore connected! Found', snapshot.docs.length, 'documents');
      
      const tasksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Task[];
      
      // Filter by user on client side for now
      const userTasks = tasksData.filter(task => task.createdBy === userId);
      console.log('👤 User tasks:', userTasks.length);
      
      setTasks(userTasks);
      setLoading(false);
    } catch (error: any) {
      console.error('❌ Firestore error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      setLoading(false);
      setError(`Connection failed: ${error.message}`);
    }
  };

  const createTask = async (taskInput: TaskInput) => {
    try {
      const { addDoc, collection, serverTimestamp } = await import('firebase/firestore');
      const newTask = {
        ...taskInput,
        status: 'pending' as const,
        createdBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'tasks'), newTask);
      await loadTasks();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
      await updateDoc(doc(db, 'tasks', taskId), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      await loadTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      const { doc, deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'tasks', taskId));
      await loadTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  return { tasks, loading, error, createTask, updateTask, deleteTask, refetch: loadTasks };
}