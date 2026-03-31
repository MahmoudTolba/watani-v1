import { io, Socket } from "socket.io-client";
import { useAuthStore } from "~/stores/authUserStore";

export default defineNuxtPlugin((nuxtApp) => {
    const w = window as any;
    if (w.__APP_SOCKET__) return { provide: { socket: w.__APP_SOCKET__ as Socket } };

    const authStore = useAuthStore();

    const i18nLocale = (nuxtApp as any).$i18n?.locale;
    const lang = typeof i18nLocale === "string" ? i18nLocale : i18nLocale?.value || "ar";

    const config = useRuntimeConfig();
    const socketUrl = config.public?.socketUrl || "https://backend.wattani-sa.com:4903";

    const socket: Socket = io(socketUrl, {
        autoConnect: false,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        transports: ["websocket"],
        query: {
            sender_id: authStore.authUser?.id,
            sender_type: "User",
            sender_name: authStore.authUser?.name,
            avatar: authStore.authUser?.avatar,
            lang,
        },
    });

    socket.on("connect", () => {});
    socket.on("disconnect", () => {});
    socket.on("connect_error", (e) => {});

    w.__APP_SOCKET__ = socket;
    return { provide: { socket } };
});
