// Offline Storage Utilities for NeuroBridge PWA
export interface OfflineAssessment {
  id: string;
  userId: string;
  type: string;
  responses: any;
  completedAt: string;
  offline: boolean;
}

export interface OfflineChatMessage {
  id: string;
  userId: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: string;
  offline: boolean;
}

export interface OfflineData {
  assessments: OfflineAssessment[];
  chats: OfflineChatMessage[];
  userPreferences: any;
  lastSync: string;
}

class OfflineStorageManager {
  private dbName = 'NeuroBridge';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object stores
        if (!db.objectStoreNames.contains('assessments')) {
          const assessmentStore = db.createObjectStore('assessments', { keyPath: 'id' });
          assessmentStore.createIndex('userId', 'userId', { unique: false });
          assessmentStore.createIndex('offline', 'offline', { unique: false });
        }

        if (!db.objectStoreNames.contains('chats')) {
          const chatStore = db.createObjectStore('chats', { keyPath: 'id' });
          chatStore.createIndex('userId', 'userId', { unique: false });
          chatStore.createIndex('offline', 'offline', { unique: false });
        }

        if (!db.objectStoreNames.contains('userdata')) {
          db.createObjectStore('userdata', { keyPath: 'key' });
        }

        if (!db.objectStoreNames.contains('cache')) {
          db.createObjectStore('cache', { keyPath: 'url' });
        }
      };
    });
  }

  async saveOfflineAssessment(assessment: OfflineAssessment): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments'], 'readwrite');
      const store = transaction.objectStore('assessments');
      
      const request = store.put({
        ...assessment,
        offline: true,
        timestamp: new Date().toISOString()
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getOfflineAssessments(userId: string): Promise<OfflineAssessment[]> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments'], 'readonly');
      const store = transaction.objectStore('assessments');
      const index = store.index('userId');
      const request = index.getAll(userId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const results = request.result.filter((item: OfflineAssessment) => item.offline);
        resolve(results);
      };
    });
  }

  async saveOfflineChat(message: OfflineChatMessage): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['chats'], 'readwrite');
      const store = transaction.objectStore('chats');
      
      const request = store.put({
        ...message,
        offline: true,
        timestamp: new Date().toISOString()
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getOfflineChats(userId: string): Promise<OfflineChatMessage[]> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['chats'], 'readonly');
      const store = transaction.objectStore('chats');
      const index = store.index('userId');
      const request = index.getAll(userId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const results = request.result.filter((item: OfflineChatMessage) => item.offline);
        resolve(results);
      };
    });
  }

  async cacheData(url: string, data: any): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['cache'], 'readwrite');
      const store = transaction.objectStore('cache');
      
      const request = store.put({
        url,
        data,
        timestamp: new Date().toISOString(),
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getCachedData(url: string): Promise<any> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['cache'], 'readonly');
      const store = transaction.objectStore('cache');
      const request = store.get(url);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result;
        if (result && new Date(result.expires) > new Date()) {
          resolve(result.data);
        } else {
          resolve(null);
        }
      };
    });
  }

  async syncOfflineData(): Promise<{ assessments: number; chats: number }> {
    if (!navigator.onLine) {
      throw new Error('Cannot sync while offline');
    }

    const userId = localStorage.getItem('userId');
    if (!userId) {
      throw new Error('User not authenticated');
    }

    let syncedAssessments = 0;
    let syncedChats = 0;

    try {
      // Sync offline assessments
      const offlineAssessments = await this.getOfflineAssessments(userId);
      for (const assessment of offlineAssessments) {
        try {
          const response = await fetch('/api/assessments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...assessment,
              offline: false
            })
          });

          if (response.ok) {
            await this.removeOfflineAssessment(assessment.id);
            syncedAssessments++;
          }
        } catch (error) {
          console.error('Failed to sync assessment:', error);
        }
      }

      // Sync offline chats
      const offlineChats = await this.getOfflineChats(userId);
      for (const chat of offlineChats) {
        try {
          const response = await fetch('/api/chat/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...chat,
              offline: false
            })
          });

          if (response.ok) {
            await this.removeOfflineChat(chat.id);
            syncedChats++;
          }
        } catch (error) {
          console.error('Failed to sync chat:', error);
        }
      }

      await this.updateLastSync();
      return { assessments: syncedAssessments, chats: syncedChats };

    } catch (error) {
      console.error('Sync failed:', error);
      throw error;
    }
  }

  private async removeOfflineAssessment(id: string): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments'], 'readwrite');
      const store = transaction.objectStore('assessments');
      const request = store.delete(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  private async removeOfflineChat(id: string): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['chats'], 'readwrite');
      const store = transaction.objectStore('chats');
      const request = store.delete(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  private async updateLastSync(): Promise<void> {
    if (!this.db) await this.initialize();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['userdata'], 'readwrite');
      const store = transaction.objectStore('userdata');
      
      const request = store.put({
        key: 'lastSync',
        value: new Date().toISOString()
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async getLastSync(): Promise<string | null> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['userdata'], 'readonly');
      const store = transaction.objectStore('userdata');
      const request = store.get('lastSync');

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        resolve(request.result?.value || null);
      };
    });
  }

  async clearAllData(): Promise<void> {
    if (!this.db) await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['assessments', 'chats', 'userdata', 'cache'], 'readwrite');
      let completed = 0;
      const total = 4;

      const onComplete = () => {
        completed++;
        if (completed === total) resolve();
      };

      transaction.objectStore('assessments').clear().onsuccess = onComplete;
      transaction.objectStore('chats').clear().onsuccess = onComplete;
      transaction.objectStore('userdata').clear().onsuccess = onComplete;
      transaction.objectStore('cache').clear().onsuccess = onComplete;

      transaction.onerror = () => reject(transaction.error);
    });
  }
}

export const offlineStorage = new OfflineStorageManager();

// Network status utilities
export const NetworkStatus = {
  isOnline: () => navigator.onLine,
  
  onOnline: (callback: () => void) => {
    window.addEventListener('online', callback);
    return () => window.removeEventListener('online', callback);
  },
  
  onOffline: (callback: () => void) => {
    window.addEventListener('offline', callback);
    return () => window.removeEventListener('offline', callback);
  },

  // Enhanced connectivity check
  checkConnectivity: async (): Promise<boolean> => {
    if (!navigator.onLine) return false;
    
    try {
      const response = await fetch('/?ping=' + Date.now(), {
        method: 'HEAD',
        cache: 'no-cache',
        timeout: 5000
      } as any);
      return response.ok;
    } catch {
      return false;
    }
  }
};

// Auto-sync when connection is restored
if ('serviceWorker' in navigator) {
  NetworkStatus.onOnline(async () => {
    try {
      await offlineStorage.syncOfflineData();
      console.log('[Offline] Data synced successfully');
      
      // Show notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('NeuroBridge - Data Synced', {
          body: 'Your offline data has been synchronized',
          icon: '/icons/icon-192x192.png'
        });
      }
    } catch (error) {
      console.error('[Offline] Sync failed:', error);
    }
  });
}