import { getToken, onMessage } from "firebase/messaging";

export const useFcm = () => {
    const nuxtApp = useNuxtApp();
    const firebase = nuxtApp.$firebase;
    const auth = useAuthStore();

    const fcmToken = ref(null);

    const initFcm = async () => {
        // ✅ guards
        if (!firebase?.messaging) {
            console.warn("⚠️ messaging مش جاهز (أو المتصفح مش بيدعم FCM)");
            return null;
        }

        if (!("Notification" in window)) {
            console.warn("⚠️ Notifications مش مدعومة");
            return null;
        }

        if (!("serviceWorker" in navigator)) {
            console.warn("⚠️ Service Worker مش مدعوم");
            return null;
        }

        // 1) Permission
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
            console.warn("⚠️ Permission denied");
            return null;
        }

        // 2) Register SW (لازم قبل getToken)
        let swReg = await navigator.serviceWorker.getRegistration("/");
        if (!swReg) {
            swReg = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
        }

        // 3) Get token (مهم نمرر الـ serviceWorkerRegistration)
        const token = await getToken(firebase.messaging, {
            vapidKey:
                "BGVk5dfLvxvAFgkzPQ8U8Y-gYnv_OIq2nlUXerkYgLctUyEd8EVUM4J-up4VuRhA6kChTHNYx64GIzue669gsgc",
            serviceWorkerRegistration: swReg,
        });

        fcmToken.value = token || null;

        return token;
    };

    const listenToMessages = (cb) => {
        if (!firebase?.messaging) return;

        onMessage(firebase.messaging, (payload) => {
            cb?.(payload);
        });
    };

    return { fcmToken, initFcm, listenToMessages };
};
