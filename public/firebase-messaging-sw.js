// public/firebase-messaging-sw.js
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.1/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.1/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyAblgEhQFz2FhMM8_POGQW6_z5J18nfky0",
  authDomain: "watani-b0419.firebaseapp.com",
  projectId: "watani-b0419",
  storageBucket: "watani-b0419.firebasestorage.app",
  messagingSenderId: "521433970060",
  appId: "1:521433970060:web:0b4c0bbbe3c2cbf79192a9",
  measurementId: "G-735NKZENKH",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body, icon } = payload.notification;
  self.registration.showNotification(title, {
    body,
    icon,
  });
});
