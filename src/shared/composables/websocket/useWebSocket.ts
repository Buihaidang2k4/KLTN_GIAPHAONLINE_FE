import { Client, ReconnectionTimeMode } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { readonly, ref } from 'vue';

const isDev = import.meta.env.DEV;

/** Tăng mỗi khi có thể đã có thông báo mới: nhận tín hiệu đẩy, hoặc vừa kết nối (lại). */
const signal = ref(0);
const connected = ref(false);

const stompClient = new Client({
    webSocketFactory: () => new SockJS('/api/ws'),
    debug: isDev ? (str) => console.debug('[ws]', str) : () => {},
    // Giãn dần 5s, 10s, 20s, tối đa 30s: mỗi lần nối tốn request, mà backend giới hạn số request mỗi phút.
    reconnectDelay: 5000,
    reconnectTimeMode: ReconnectionTimeMode.EXPONENTIAL,
    maxReconnectDelay: 30_000,
    onConnect: () => {
        if (isDev) console.debug('[ws] connected')
        connected.value = true;
        stompClient.subscribe('/user/queue/notifications', () => signal.value++);
        // Tín hiệu đẩy trong lúc chưa kết nối đã mất, nên nối được là phải tải lại.
        signal.value++;
    },
    onWebSocketClose: () => {
        connected.value = false;
    },
    onStompError: (frame) => {
        if (isDev) console.warn('[ws] stomp error', frame);
    },
});

export function useWebSocket() {
    const connect = () => stompClient.activate();
    const disconnect = () => stompClient.deactivate();

    return { signal: readonly(signal), connected: readonly(connected), connect, disconnect };
}
