// Store quản lý danh sách notification realtime, dùng chung giữa socket.ts (ngoài component)
// và NotificationBell (trong component) qua useSyncExternalStore
export type NotificationType = "booking" | "payment" | "promo" | "system"
export interface AppNotification {
    id: string
    type: NotificationType
    title: string
    description: string
    time: string
    isRead: boolean
}

// Shape JSON mà notification-service bắn lên (NotificationEntity + BaseEntity)
interface RawNotification {
    id: string
    title: string
    content: string
    type: string | null
    status: string | null
    created_date: string | null
}

const MAX_NOTIFICATIONS = 50

let notifications: AppNotification[] = []
const listeners = new Set<() => void>()

function emitChange() {
    listeners.forEach((listener) => listener())
}

// Map type từ backend ("BOOKING_COUNTER_SUCCESS"...) sang type icon của UI
function mapType(rawType: string | null | undefined): NotificationType {
    const t = (rawType ?? "").toUpperCase()
    if (t.includes("BOOKING")) return "booking"
    if (t.includes("PAYMENT")) return "payment"
    if (t.includes("PROMO")) return "promo"
    return "system"
}

// Map entity thô (từ WS hoặc từ API history) sang AppNotification của UI
function mapRaw(raw: RawNotification): AppNotification {
    return {
        id: raw.id ?? `${Date.now()}-${Math.random()}`,
        type: mapType(raw.type),
        title: raw.title ?? "",
        description: raw.content ?? "",
        time: raw.created_date ?? new Date().toISOString(),
        isRead: (raw.status ?? "UNREAD").toUpperCase() !== "UNREAD",
    }
}

// Nhận entity thô từ socket (JSON.parse(message.body)) rồi đưa vào đầu danh sách
export function addNotification(raw: RawNotification) {
    notifications = [mapRaw(raw), ...notifications].slice(0, MAX_NOTIFICATIONS)
    emitChange()
}

// Thay toàn bộ danh sách bằng lịch sử load từ server (GET /notification/notifications)
export function setNotificationsList(list: RawNotification[]) {
    notifications = list.map(mapRaw).slice(0, MAX_NOTIFICATIONS)
    emitChange()
}

export function markAllRead() {
    notifications = notifications.map((n) => ({ ...n, isRead: true }))
    emitChange()
}

export function markRead(id: string) {
    notifications = notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    emitChange()
}

export function subscribeNotificationsStore(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export function getNotificationsSnapshot() {
    return notifications
}