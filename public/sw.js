// NeuroBridge Service Worker for Offline Functionality
const CACHE_NAME = 'neurobridge-v1.0.0';
const OFFLINE_URL = '/offline.html';

console.log('[SW] Service Worker script loaded');

// Critical resources to cache for offline functionality
const urlsToCache = [
  '/',
  '/offline.html',
  '/manifest.json',
  // Core CSS and JS will be added by build process
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Resources that should always be fetched from network first
const NETWORK_FIRST_PATTERNS = [
  /\/api\/auth/,
  /\/api\/assessments/,
  /\/api\/chat/,
  /\/api\/emergency/
];

// Resources that can be served from cache first
const CACHE_FIRST_PATTERNS = [
  /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
  /\.(?:css|js)$/,
  /\/icons\//,
  /\/fonts\//
];

// Install event - cache essential resources
self.addEventListener('install', event => {
  console.log('[SW] Installing NeuroBridge Service Worker v1.0.0');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Caching essential resources');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('[SW] Installation complete - skipping waiting');
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('[SW] Installation failed:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  console.log('[SW] Activating NeuroBridge Service Worker v1.0.0');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== CACHE_NAME) {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[SW] Activation complete - claiming clients');
        return self.clients.claim();
      })
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') return;
  
  // Skip chrome-extension requests
  if (url.protocol === 'chrome-extension:') return;
  
  // Handle different types of requests with appropriate strategies
  if (isNetworkFirst(url.pathname)) {
    event.respondWith(networkFirstStrategy(request));
  } else if (isCacheFirst(url.pathname)) {
    event.respondWith(cacheFirstStrategy(request));
  } else {
    event.respondWith(staleWhileRevalidateStrategy(request));
  }
});

// Network first strategy for critical API calls
async function networkFirstStrategy(request) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful API responses for limited time
      const cache = await caches.open(CACHE_NAME);
      const clonedResponse = networkResponse.clone();
      
      // Only cache specific API responses
      if (request.url.includes('/api/assessments') || 
          request.url.includes('/api/chat/messages')) {
        cache.put(request, clonedResponse);
      }
    }
    
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network failed, checking cache for:', request.url);
    
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // For auth failures, return offline page
    if (request.url.includes('/api/auth')) {
      return new Response(JSON.stringify({
        message: 'Offline - Authentication required',
        offline: true
      }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    throw error;
  }
}

// Cache first strategy for static assets
async function cacheFirstStrategy(request) {
  const cachedResponse = await caches.match(request);
  
  if (cachedResponse) {
    // Update cache in background
    fetch(request)
      .then(response => {
        if (response.ok) {
          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, response.clone()));
        }
      })
      .catch(() => {}); // Ignore background update errors
    
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.error('[SW] Cache first strategy failed:', error);
    throw error;
  }
}

// Stale while revalidate strategy for regular pages
async function staleWhileRevalidateStrategy(request) {
  const cache = await caches.open(CACHE_NAME);
  const cachedResponse = await cache.match(request);
  
  const fetchPromise = fetch(request)
    .then(response => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => {
      // If main page fails and we have no cache, return offline page
      if (request.mode === 'navigate') {
        return caches.match(OFFLINE_URL);
      }
      throw error;
    });
  
  return cachedResponse || fetchPromise;
}

// Helper functions to determine caching strategy
function isNetworkFirst(pathname) {
  return NETWORK_FIRST_PATTERNS.some(pattern => pattern.test(pathname));
}

function isCacheFirst(pathname) {
  return CACHE_FIRST_PATTERNS.some(pattern => pattern.test(pathname));
}

// Background sync for offline actions
self.addEventListener('sync', event => {
  console.log('[SW] Background sync triggered:', event.tag);
  
  if (event.tag === 'assessment-sync') {
    event.waitUntil(syncOfflineAssessments());
  } else if (event.tag === 'chat-sync') {
    event.waitUntil(syncOfflineChats());
  }
});

// Sync offline assessments when connection returns
async function syncOfflineAssessments() {
  try {
    const db = await openIndexedDB();
    const offlineAssessments = await getOfflineAssessments(db);
    
    for (const assessment of offlineAssessments) {
      try {
        const response = await fetch('/api/assessments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(assessment)
        });
        
        if (response.ok) {
          await removeOfflineAssessment(db, assessment.id);
        }
      } catch (error) {
        console.error('[SW] Failed to sync assessment:', error);
      }
    }
  } catch (error) {
    console.error('[SW] Assessment sync failed:', error);
  }
}

// Sync offline chat messages when connection returns
async function syncOfflineChats() {
  try {
    const db = await openIndexedDB();
    const offlineChats = await getOfflineChats(db);
    
    for (const chat of offlineChats) {
      try {
        const response = await fetch('/api/chat/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(chat)
        });
        
        if (response.ok) {
          await removeOfflineChat(db, chat.id);
        }
      } catch (error) {
        console.error('[SW] Failed to sync chat:', error);
      }
    }
  } catch (error) {
    console.error('[SW] Chat sync failed:', error);
  }
}

// Push notification handling
self.addEventListener('push', event => {
  const options = {
    body: 'You have a new wellness update',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '1'
    },
    actions: [
      {
        action: 'explore',
        title: 'View Update',
        icon: '/icons/action-view.png'
      },
      {
        action: 'close',
        title: 'Dismiss',
        icon: '/icons/action-close.png'
      }
    ]
  };
  
  if (event.data) {
    try {
      const payload = event.data.json();
      options.body = payload.body || options.body;
      options.title = payload.title || 'NeuroBridge';
    } catch (error) {
      console.error('[SW] Push notification payload error:', error);
    }
  }
  
  event.waitUntil(
    self.registration.showNotification('NeuroBridge', options)
  );
});

// Notification click handling
self.addEventListener('notificationclick', event => {
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      self.clients.openWindow('/')
    );
  }
});

// IndexedDB helpers for offline storage
function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('NeuroBridge', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = event => {
      const db = event.target.result;
      
      if (!db.objectStoreNames.contains('assessments')) {
        db.createObjectStore('assessments', { keyPath: 'id' });
      }
      
      if (!db.objectStoreNames.contains('chats')) {
        db.createObjectStore('chats', { keyPath: 'id' });
      }
      
      if (!db.objectStoreNames.contains('userdata')) {
        db.createObjectStore('userdata', { keyPath: 'key' });
      }
    };
  });
}

async function getOfflineAssessments(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['assessments'], 'readonly');
    const store = transaction.objectStore('assessments');
    const request = store.getAll();
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function getOfflineChats(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['chats'], 'readonly');
    const store = transaction.objectStore('chats');
    const request = store.getAll();
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function removeOfflineAssessment(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['assessments'], 'readwrite');
    const store = transaction.objectStore('assessments');
    const request = store.delete(id);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function removeOfflineChat(db, id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['chats'], 'readwrite');
    const store = transaction.objectStore('chats');
    const request = store.delete(id);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}