import type { Socket } from "socket.io-client";

export const useChatSocket = () => {
    const { $socket } = useNuxtApp() as { $socket: Socket };
    let pendingJoinRoomId: number | null = null;

    const EVENTS = {
        JOIN: "enterChat",
        LEAVE: "leaveChat",
        SEND: "sendMessage",
        RECEIVE: "sendMessageRes",
    };

    function ensureConnected() {
        if ($socket && !$socket.connected) {
            $socket.connect();
        }
    }

    function joinRoom(roomId: number) {
        ensureConnected();
        if (!$socket || !roomId) return;

        if ($socket.connected) {
            $socket.emit(EVENTS.JOIN, { room_id: roomId });
            pendingJoinRoomId = null;
            return;
        }

        pendingJoinRoomId = roomId;
        $socket.off("connect", flushPendingJoin);
        $socket.on("connect", flushPendingJoin);
    }

    function leaveRoom(roomId: number) {
        if ($socket?.connected && roomId) {
            $socket.emit(EVENTS.LEAVE, { room_id: roomId });
        }
    }

    function sendMessage(payload: {
        receiver_id: number;
        receiver_type: "User" | "Delegate";
        room_id: number;
        type: string;
        body: string;
    }) {
        ensureConnected();
        if ($socket?.connected) $socket.emit(EVENTS.SEND, payload);
    }

    function onNewMessage(cb: (data: any) => void) {
        ensureConnected();
        $socket.off(EVENTS.RECEIVE);
        $socket.on(EVENTS.RECEIVE, cb);
    }

    function flushPendingJoin() {
        if ($socket?.connected && pendingJoinRoomId) {
            $socket.emit(EVENTS.JOIN, { room_id: pendingJoinRoomId });
            pendingJoinRoomId = null;
        }
    }

    return { socket: $socket, EVENTS, joinRoom, leaveRoom, sendMessage, onNewMessage };
};
