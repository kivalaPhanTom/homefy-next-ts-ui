import { Client, type StompConfig, type StompSubscription } from "@stomp/stompjs"
import { addNotification } from "./notificationStore"
import { getCookie } from "@/common/FunctionCommon/FunctionCommonForClientComponent"
import { USER_TOKEN } from "@/common/ParamsCommon/ParamsCommon"

const SOCKET_URL: string = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:8087/notification/ws"

function toWsUrl(url: string): string {
    return url.replace(/^http/i, "ws")
}

const brokerURL = toWsUrl(SOCKET_URL)

// Biến lưu subscription notification hiện tại của user:
// - null = chưa subscribe, có giá trị = đã subscribe rồi
// - Mục đích: chặn subscribe trùng lặp (onConnect + SocketClient gọi hàm dưới 2 lần),
//   nếu subscribe trùng thì 1 message sẽ bị nhận và log nhiều lần
// - Bị reset về null khi disconnect/close để lần reconnect sau subscribe lại được
//   (stompjs KHÔNG tự resubscribe lại topic cũ sau khi reconnect)
let notiSubscription: StompSubscription | null = null

// Hàm đăng ký nhận notification realtime cho user đang đăng nhập:
// - Subscribe /user/queue/notifications = destination PRIVATE: server resolve userId
//   từ JWT đính kèm lúc CONNECT (WebSocketAuthInterceptor), Spring tự map message về
//   đúng các session của user đó - không ai nghe trộm được notification của người khác
// - Không cần gọi profile/me lấy userId nữa vì server tự biết user của phiên WS
// - Chưa đăng nhập thì CONNECT sẽ bị backend từ chối -> onConnect không bao giờ chạy
function subscribeNotifications() {
    if (notiSubscription) return
    notiSubscription = socketClient.subscribe("/user/queue/notifications", (message) => {
        const noti = JSON.parse(message.body)
        console.log("[Socket] 🔔 Nhận notification:", noti)
        addNotification(noti)
    })
    console.log("[Socket] 📥 Đã subscribe /user/queue/notifications")
}

const socketConfig: StompConfig = {
    brokerURL,
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
    beforeConnect: () => {
        // Gắn JWT vào frame CONNECT - interceptor backend sẽ decode và set user.
        // beforeConnect chạy trước MỖI lần connect/reconnect nên luôn lấy token mới nhất từ cookie
        const token = getCookie(USER_TOKEN)
        socketClient.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {}
    },
    onConnect: (frame) => {
        console.log(`[Socket] ✅ Kết nối thành công tới ${brokerURL}`, frame.headers)
        subscribeNotifications()
    },
    onDisconnect: () => {
        console.log(`[Socket] ❌ Đã ngắt kết nối khỏi ${brokerURL}`)
        notiSubscription = null
    },
    onWebSocketClose: (event) => {
        console.warn(`[Socket] WebSocket đóng - code: ${event.code}, reason: ${event.reason || "không rõ"}`)
        notiSubscription = null
    },
    onWebSocketError: (event) => {
        const target = event.target as WebSocket | null
        console.error(`[Socket] ⚠️ WebSocket lỗi "${event.type}" tại ${target?.url ?? brokerURL} - backend chưa có WebSocket endpoint ở đường dẫn này hoặc server chưa bật`)
    },
    onStompError: (frame) => {
        console.error("[Socket] ⚠️ Broker báo lỗi:", frame.headers["message"], frame.body)
    },
    debug: (msg) => {
        console.log(`[Socket debug] ${msg}`)
    },
}

export const socketClient = new Client()

// Export để SocketClient.tsx gọi lại sau khi user đăng nhập (hoặc refresh trang khi đã có token),
// vì lúc đó socket đã connect sẵn nên onConnect không bắn lại lần nữa
export const subscribeNotificationsHandler = subscribeNotifications

export const activateSocket = () => {
    if (socketClient.active) return
    socketClient.configure(socketConfig)
    console.log(`[Socket] Đang kết nối tới ${brokerURL}...`)
    socketClient.activate()
}

export const deactivateSocket = () => {
    if (!socketClient.active) return
    socketClient.deactivate()
}
