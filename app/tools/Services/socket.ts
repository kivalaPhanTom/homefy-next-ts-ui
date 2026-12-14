import { Client, type StompConfig } from "@stomp/stompjs"

const SOCKET_URL: string = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:8087/notification/ws"

function toWsUrl(url: string): string {
    return url.replace(/^http/i, "ws")
}

const brokerURL = toWsUrl(SOCKET_URL)

const socketConfig: StompConfig = {
    brokerURL,
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
    onConnect: (frame) => {
        console.log(`[Socket] ✅ Kết nối thành công tới ${brokerURL}`, frame.headers)
    },
    onDisconnect: () => {
        console.log(`[Socket] ❌ Đã ngắt kết nối khỏi ${brokerURL}`)
    },
    onWebSocketClose: (event) => {
        console.warn(`[Socket] WebSocket đóng - code: ${event.code}, reason: ${event.reason || "không rõ"}`)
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
