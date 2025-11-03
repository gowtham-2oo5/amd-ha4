import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, enableNetwork, disableNetwork } from './firebase';
import { writeBatch, doc, collection } from 'firebase/firestore';

interface QueuedWrite {
  id: string;
  type: 'create' | 'update' | 'delete';
  collection: string;
  docId?: string;
  data?: any;
  timestamp: number;
}

const QUEUE_KEY = 'firestore_write_queue';

export class OfflineQueue {
  private static instance: OfflineQueue;
  private queue: QueuedWrite[] = [];
  private isOnline = true;

  static getInstance(): OfflineQueue {
    if (!OfflineQueue.instance) {
      OfflineQueue.instance = new OfflineQueue();
    }
    return OfflineQueue.instance;
  }

  async initialize() {
    await this.loadQueue();
    this.setupNetworkListener();
  }

  private async loadQueue() {
    try {
      const stored = await AsyncStorage.getItem(QUEUE_KEY);
      this.queue = stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load offline queue:', error);
    }
  }

  private async saveQueue() {
    try {
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Failed to save offline queue:', error);
    }
  }

  private setupNetworkListener() {
    // In a real app, use NetInfo to detect network changes
    // For now, we'll manually control online/offline state
  }

  async setOnlineStatus(online: boolean) {
    this.isOnline = online;
    if (online) {
      await enableNetwork(db);
      await this.processQueue();
    } else {
      await disableNetwork(db);
    }
  }

  async queueWrite(write: Omit<QueuedWrite, 'id' | 'timestamp'>) {
    const queuedWrite: QueuedWrite = {
      ...write,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };

    this.queue.push(queuedWrite);
    await this.saveQueue();

    if (this.isOnline) {
      await this.processQueue();
    }
  }

  private async processQueue() {
    if (this.queue.length === 0) return;

    const batch = writeBatch(db);
    const processedIds: string[] = [];

    try {
      for (const write of this.queue) {
        const docRef = write.docId 
          ? doc(db, write.collection, write.docId)
          : doc(collection(db, write.collection));

        switch (write.type) {
          case 'create':
            batch.set(docRef, write.data);
            break;
          case 'update':
            batch.update(docRef, write.data);
            break;
          case 'delete':
            batch.delete(docRef);
            break;
        }
        processedIds.push(write.id);
      }

      await batch.commit();
      
      // Remove processed writes from queue
      this.queue = this.queue.filter(w => !processedIds.includes(w.id));
      await this.saveQueue();
      
    } catch (error) {
      console.error('Failed to process offline queue:', error);
      // Keep failed writes in queue for retry
    }
  }

  getQueueLength(): number {
    return this.queue.length;
  }
}