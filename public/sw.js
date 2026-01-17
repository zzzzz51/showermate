// ShowerMate Service Worker
// 简单版本，主要支持"添加到主屏幕"

const CACHE_NAME = 'showermate-v1';

// 安装
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  self.skipWaiting();
});

// 激活
self.addEventListener('activate', (event) => {
  console.log('[SW] Activated');
  event.waitUntil(clients.claim());
});

// 网络请求（直接走网络，不做离线缓存）
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
