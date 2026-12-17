'use client'
import { useState, useSyncExternalStore } from 'react';
// useSyncExternalStore là hook của React dùng để kết nối component với state nằm ngoài React. Nó nhận 2 hàm:
// subscribe (ở đây là subscribeNotificationsStore) — đăng ký lắng nghe, store gọi lại khi có thay đổi → component re-render
// getSnapshot (getNotificationsSnapshot) — trả về data hiện tại để render
import { Popover } from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';
import { IoNotificationsOutline } from 'react-icons/io5';
import {
    HiOutlineCalendarDays,
    HiOutlineCreditCard,
    HiOutlineGift,
    HiOutlineInformationCircle,
} from 'react-icons/hi2';
import styles from './NotificationBell.module.scss';
import { handleCheckUserTokenExits } from '@/common/FunctionCommon/FunctionCommonForClientComponent';
import {
    getNotificationsSnapshot,
    markAllRead as markAllReadStore,
    markRead as markReadStore,
    setNotificationsList,
    subscribeNotificationsStore,
    type AppNotification,
} from '@/Services/notificationStore';
import { Service } from '@/Services/UserServices';

dayjs.extend(relativeTime);
dayjs.locale('vi');

type NotificationType = 'booking' | 'payment' | 'promo' | 'system';

const TYPE_ICON: Record<NotificationType, React.ReactNode> = {
    booking: <HiOutlineCalendarDays />,
    payment: <HiOutlineCreditCard />,
    promo: <HiOutlineGift />,
    system: <HiOutlineInformationCircle />,
};

const subscribeNoop = () => () => { };

function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false);
    const notifications: AppNotification[] = useSyncExternalStore(subscribeNotificationsStore, getNotificationsSnapshot);
    const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);

    // Đọc cookie chỉ sau khi mounted để tránh hydration mismatch
    if (!mounted || !handleCheckUserTokenExits()) return null;

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    // Optimistic: đổi UI qua store NGAY, DB cập nhật ngầm phía sau
    // (lỗi API chỉ warn - lần mở chuông sau sẽ load lại trạng thái thật từ server)
    const handleMarkAllRead = (): void => {
        markAllReadStore();
        Service.markAllNotificationsReadApi().catch((e) =>
            console.warn('[NotificationBell] Không đánh dấu tất cả đã đọc được', e),
        );
    };

    const handleClickItem = (id: string): void => {
        markReadStore(id);
        Service.markNotificationReadApi(id).catch((e) =>
            console.warn('[NotificationBell] Không đánh dấu đã đọc được', e),
        );
    };

    // Load lịch sử notification từ DB mỗi lần mở Popover (server luôn trả newest-first)
    const loadHistory = async (): Promise<void> => {
        try {
            const res = await Service.getUserNotificationsApi(0, 10);
            setNotificationsList(res?.data?.result ?? []);
        } catch (e) {
            console.warn('[NotificationBell] Không load được lịch sử notification', e);
        }
    };

    const handleOpenChange = (open: boolean): void => {
        setIsOpen(open);
        if (open) void loadHistory();
    };

    const panel = (
        <div className={styles['panel']}>
            <div className={styles['panelHeader']}>
                <p className={styles['panelTitle']}>Thông báo</p>
                {unreadCount > 0 && (
                    <button className={styles['markAllBtn']} type='button' onClick={handleMarkAllRead}>
                        Đánh dấu đã đọc
                    </button>
                )}
            </div>
            <div className={styles['panelList']}>
                {notifications.length === 0 ? (
                    <div className={styles['empty']}>
                        <IoNotificationsOutline />
                        <p>Chưa có thông báo nào</p>
                    </div>
                ) : (
                    notifications.map((item) => (
                        <button
                            key={item.id}
                            type='button'
                            className={`${styles['item']} ${item.isRead ? '' : styles['itemUnread']}`}
                            onClick={() => handleClickItem(item.id)}
                        >
                            <span className={`${styles['itemIcon']} ${styles[`icon_${item.type}`]}`}>
                                {TYPE_ICON[item.type]}
                            </span>
                            <span className={styles['itemContent']}>
                                <span className={styles['itemTitle']}>{item.title}</span>
                                <span className={styles['itemDescription']}>{item.description}</span>
                                <span className={styles['itemTime']}>{dayjs(item.time).fromNow()}</span>
                            </span>
                            {!item.isRead && <span className={styles['unreadDot']} />}
                        </button>
                    ))
                )}
            </div>
        </div>
    );

    return (
        <Popover
            open={isOpen}
            onOpenChange={handleOpenChange}
            trigger='click'
            placement='bottomRight'
            arrow={false}
            content={panel}
        >
            <button className={styles['bellBtn']} type='button' aria-label='Thông báo'>
                <IoNotificationsOutline />
                {unreadCount > 0 && <span className={styles['badge']}>{unreadCount > 10 ? '10+' : unreadCount}</span>}
            </button>
        </Popover>
    );
}

export default NotificationBell;
