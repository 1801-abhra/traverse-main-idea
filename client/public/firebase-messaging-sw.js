importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js');

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => caches.delete(cacheName))
            );
        }).then(() => clients.claim())
    );
});

self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(clients.claim());
});

firebase.initializeApp({
    apiKey: "AIzaSyCPWTTudaVUIa8ZYJA6BE8SiWALq3RzAwQ",
    authDomain: "traverse-unicab.firebaseapp.com",
    projectId: "traverse-unicab",
    storageBucket: "traverse-unicab.firebasestorage.app",
    messagingSenderId: "224752732964",
    appId: "1:224752732964:web:89aff5f0aa1a505aa081b1"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    // When payload.notification is present, the browser/FCM SDK displays the
    // notification automatically (required for iOS Web Push). Showing another
    // one manually here causes duplicate notifications.
    if (payload.notification) {
        return;
    }
    const title = payload.data?.title || 'Traverse';
    const body = payload.data?.body || 'You have a new update';
    self.registration.showNotification(title, {
        body,
        icon: '/logo192.png'
    });
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = event.notification.data?.url || '/driver';
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then(clientList => {
                for (const client of clientList) {
                    if (client.url.includes('traverse-unicab') && 'focus' in client) {
                        client.focus();
                        client.navigate(url);
                        return;
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow('https://traverse-unicab.vercel.app' + url);
                }
            })
    );
});