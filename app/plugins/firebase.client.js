import { initializeApp, getApps } from "firebase/app";
import { getMessaging, isSupported } from "firebase/messaging";

export default defineNuxtPlugin(async () => {
  // ✅ نفس الداتا اللي جوه firebase-messaging-sw.js عندك
  const firebaseConfig = {
    apiKey: "AIzaSyAblgEhQFz2FhMM8_POGQW6_z5J18nfky0",
    authDomain: "watani-b0419.firebaseapp.com",
    projectId: "watani-b0419",
    storageBucket: "watani-b0419.firebasestorage.app",
    messagingSenderId: "521433970060",
    appId: "1:521433970060:web:0b4c0bbbe3c2cbf79192a9",
    measurementId: "G-735NKZENKH",
  };

  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

  let messaging = null;

  // ✅ مهم: مش كل المتصفحات بتدعم FCM Web (زي Safari)
  try {
    const supported = await isSupported();
    if (supported) messaging = getMessaging(app);
    else console.warn("⚠️ FCM مش مدعوم على المتصفح ده");
  } catch (e) {
    console.warn("⚠️ isSupported check failed:", e);
  }

  return {
    provide: {
      firebase: { app, messaging },
    },
  };
});
