'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { useDispatch } from 'react-redux'
import { CiLocationOn, CiPhone, CiUser } from 'react-icons/ci'
import {
    IoBedOutline,
    IoCashOutline,
    IoCheckmarkCircleOutline,
    IoCloseCircleOutline,
    IoDocumentTextOutline,
    IoMoonOutline,
    IoPeopleOutline,
    IoSearchOutline,
    IoTimeOutline,
    IoWalletOutline,
} from 'react-icons/io5'
import { handleCheckUserTokenExits } from '@/common/FunctionCommon/FunctionCommonForClientComponent'
import { setOpenPopupSignIn } from '@/Redux/slices/SignInSlice'
import { Notification } from '@/common/FunctionCommon/Notification'
import { formatNumber } from '@/common/FunctionCommon/FunctionCommon'
import { useAppSelector } from '@/Redux/store'
import { MOCK_BOOKINGS } from './mockBookings'
import type { AdminBookingItem } from './mockBookings'
import PaymentCounterModal from './PaymentCounterModal'
import RejectBookingModal from './RejectBookingModal'
import styles from './ManageBookings.module.scss'

type TabKey = 'all' | 'counterPending' | 'paid' | 'cancelled'

const TABS: { key: TabKey; label: string }[] = [
    { key: 'all', label: 'Tất cả' },
    { key: 'counterPending', label: 'Chờ thanh toán tại quầy' },
    { key: 'paid', label: 'Đã thanh toán' },
    { key: 'cancelled', label: 'Đã hủy / Từ chối' },
]

const STATUS_ORDER: Record<AdminBookingItem['status'], number> = {
    PENDING: 0,
    PAID: 1,
    CANCELLED: 2,
}

function formatPrice(value: number): string {
    return `${formatNumber(value).replace(/,/g, '.')}đ`
}

function getStatusPill(booking: AdminBookingItem): { label: string; className: string } {
    if (booking.status === 'PAID') {
        return { label: 'Đã thanh toán', className: styles.pillPaid }
    }
    if (booking.status === 'CANCELLED') {
        return { label: 'Đã hủy / Từ chối', className: styles.pillCancelled }
    }
    return booking.paymentType === 'AT_COUNTER'
        ? { label: 'Chờ thanh toán tại quầy', className: styles.pillPendingCounter }
        : { label: 'Chờ thanh toán online', className: styles.pillPendingOnline }
}

function getPaymentBadge(booking: AdminBookingItem): { label: string; className: string } {
    return booking.paymentType === 'AT_COUNTER'
        ? { label: 'Tại quầy', className: styles.badgeCounter }
        : { label: 'Online', className: styles.badgeOnline }
}

interface StatCardProps {
    icon: React.ReactNode
    value: string
    label: string
    tone: 'primary' | 'accent' | 'green' | 'red'
}

function StatCard({ icon, value, label, tone }: StatCardProps) {
    return (
        <div className={`${styles.statCard} ${styles[`stat_${tone}`]}`}>
            <div className={styles.statIcon}>{icon}</div>
            <div className={styles.statInfo}>
                <strong className={styles.statValue}>{value}</strong>
                <span className={styles.statLabel}>{label}</span>
            </div>
        </div>
    )
}

function BookingCard({
    booking,
    onPay,
    onReject,
}: {
    booking: AdminBookingItem
    onPay: (booking: AdminBookingItem) => void
    onReject: (booking: AdminBookingItem) => void
}) {
    const statusPill = getStatusPill(booking)
    const paymentBadge = getPaymentBadge(booking)
    const isPendingCounter = booking.status === 'PENDING' && booking.paymentType === 'AT_COUNTER'

    return (
        <div className={`${styles.card} ${isPendingCounter ? styles.cardAttention : ''}`}>
            <div className={styles.imageWrap}>
                <Image
                    src={booking.image}
                    alt={booking.roomName}
                    fill
                    className={styles.image}
                    sizes='180px'
                    unoptimized
                />
                <span className={`${styles.imageBadge} ${paymentBadge.className}`}>{paymentBadge.label}</span>
            </div>

            <div className={styles.cardInfo}>
                <div className={styles.cardTopRow}>
                    <span className={styles.bookingCode}>{booking.bookingCode}</span>
                    <span className={`${styles.pill} ${statusPill.className}`}>{statusPill.label}</span>
                </div>

                <h3 className={styles.roomName}>
                    <IoBedOutline className={styles.roomIcon} />
                    {booking.roomName}
                </h3>
                <p className={styles.address}>
                    <CiLocationOn />
                    {booking.address}
                </p>

                <div className={styles.metaGrid}>
                    <span>
                        <CiUser />
                        {booking.guestName}
                    </span>
                    <span>
                        <CiPhone />
                        {booking.phone}
                    </span>
                    <span>
                        <IoTimeOutline />
                        {booking.checkIn} → {booking.checkOut}
                    </span>
                    <span>
                        <IoPeopleOutline />
                        {booking.numGuest} khách
                    </span>
                    <span>
                        <IoMoonOutline />
                        {booking.numNight} đêm
                    </span>
                    <span>
                        <IoDocumentTextOutline />
                        Đặt lúc {booking.createdAt}
                    </span>
                </div>

                {isPendingCounter && booking.paymentDueAt && (
                    <div className={styles.dueLine}>
                        <IoCashOutline />
                        Hạn thanh toán: <strong>{booking.paymentDueAt}</strong>
                    </div>
                )}

                {booking.status === 'CANCELLED' && booking.cancelReason && (
                    <div className={styles.cancelLine}>
                        <IoCloseCircleOutline />
                        Lý do: {booking.cancelReason}
                    </div>
                )}
            </div>

            <div className={styles.cardSide}>
                <strong className={styles.price}>{formatPrice(booking.totalPrice)}</strong>

                {booking.status === 'PENDING' && booking.paymentType === 'AT_COUNTER' && (
                    <div className={styles.sideActions}>
                        <button
                            type='button'
                            className={`${styles.btn} ${styles.btnPrimary}`}
                            onClick={() => onPay(booking)}
                        >
                            <IoCashOutline />
                            Xác nhận thanh toán
                        </button>
                        <button
                            type='button'
                            className={`${styles.btn} ${styles.btnDangerGhost}`}
                            onClick={() => onReject(booking)}
                        >
                            <IoCloseCircleOutline />
                            Từ chối đặt phòng
                        </button>
                    </div>
                )}

                {booking.status === 'PENDING' && booking.paymentType === 'ONLINE' && (
                    <div className={styles.sideActions}>
                        <button
                            type='button'
                            className={`${styles.btn} ${styles.btnDangerGhost}`}
                            onClick={() => onReject(booking)}
                        >
                            <IoCloseCircleOutline />
                            Từ chối đặt phòng
                        </button>
                    </div>
                )}

                {booking.status === 'PAID' && (
                    <div className={styles.doneBox}>
                        <IoCheckmarkCircleOutline />
                        {booking.paymentType === 'AT_COUNTER' ? 'Đã thu tiền tại quầy' : 'Đã thu qua VNPay'}
                    </div>
                )}

                {booking.status === 'CANCELLED' && (
                    <div className={`${styles.doneBox} ${styles.doneBoxCancelled}`}>
                        <IoCloseCircleOutline />
                        Đơn đã bị hủy
                    </div>
                )}
            </div>
        </div>
    )
}

export default function ManageBookings() {
    const dispatch = useDispatch()
    const { isLogin } = useAppSelector((state) => state.signInSlice)
    const [bookings, setBookings] = useState<AdminBookingItem[]>(MOCK_BOOKINGS)
    const [activeTab, setActiveTab] = useState<TabKey>('counterPending')
    const [searchValue, setSearchValue] = useState('')
    const [paymentTarget, setPaymentTarget] = useState<AdminBookingItem | null>(null)
    const [rejectTarget, setRejectTarget] = useState<AdminBookingItem | null>(null)

    useEffect(() => {
        if (!handleCheckUserTokenExits()) dispatch(setOpenPopupSignIn(true))
    }, [isLogin, dispatch])

    const stats = useMemo(() => {
        const counterPending = bookings.filter(
            (booking) => booking.paymentType === 'AT_COUNTER' && booking.status === 'PENDING'
        )
        const paid = bookings.filter((booking) => booking.status === 'PAID')
        const cancelled = bookings.filter((booking) => booking.status === 'CANCELLED')
        const revenue = paid.reduce((sum, booking) => sum + booking.totalPrice, 0)
        return {
            total: bookings.length,
            counterPending: counterPending.length,
            paid: paid.length,
            cancelled: cancelled.length,
            revenue,
        }
    }, [bookings])

    const tabBadges = useMemo(() => {
        const counterPending = bookings.filter(
            (booking) => booking.paymentType === 'AT_COUNTER' && booking.status === 'PENDING'
        ).length
        const paid = bookings.filter((booking) => booking.status === 'PAID').length
        const cancelled = bookings.filter((booking) => booking.status === 'CANCELLED').length
        return { all: bookings.length, counterPending, paid, cancelled }
    }, [bookings])

    const filteredBookings = useMemo(() => {
        const keyword = searchValue.trim().toLowerCase()
        const list = bookings.filter((booking) => {
            if (activeTab === 'counterPending') {
                if (booking.paymentType !== 'AT_COUNTER' || booking.status !== 'PENDING') return false
            } else if (activeTab === 'paid') {
                if (booking.status !== 'PAID') return false
            } else if (activeTab === 'cancelled') {
                if (booking.status !== 'CANCELLED') return false
            }
            if (!keyword) return true
            return [booking.bookingCode, booking.guestName, booking.phone, booking.roomName].some(
                (field) => field.toLowerCase().includes(keyword)
            )
        })
        return [...list].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status])
    }, [bookings, activeTab, searchValue])

    const handleConfirmPaid = (booking: AdminBookingItem, change: number) => {
        setBookings((prev) =>
            prev.map((item) => (item.bookingId === booking.bookingId ? { ...item, status: 'PAID' } : item))
        )
        setPaymentTarget(null)
        Notification.openNotificationSuccess(
            change > 0
                ? `Đã xác nhận thanh toán ${booking.bookingCode} – Thối lại khách ${formatPrice(change)}`
                : `Đã xác nhận thanh toán ${booking.bookingCode}`
        )
    }

    const handleReject = (booking: AdminBookingItem, reason: string, note: string) => {
        setBookings((prev) =>
            prev.map((item) =>
                item.bookingId === booking.bookingId
                    ? { ...item, status: 'CANCELLED', cancelReason: note ? `${reason} – ${note}` : reason }
                    : item
            )
        )
        setRejectTarget(null)
        Notification.openNotificationSuccess(`Đã từ chối đặt phòng ${booking.bookingCode}`)
    }

    return (
        <main className={styles.page}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1 className={styles.title}>Quản lý đặt phòng</h1>
                        <p className={styles.subtitle}>
                            Theo dõi đơn đặt phòng, xác nhận thanh toán tại quầy và từ chối đơn chưa thanh toán
                        </p>
                    </div>
                </div>

                <div className={styles.statsRow}>
                    <StatCard
                        icon={<IoDocumentTextOutline />}
                        value={String(stats.total)}
                        label='Tổng đơn đặt phòng'
                        tone='primary'
                    />
                    <StatCard
                        icon={<IoCashOutline />}
                        value={String(stats.counterPending)}
                        label='Chờ thanh toán tại quầy'
                        tone='accent'
                    />
                    <StatCard
                        icon={<IoWalletOutline />}
                        value={formatPrice(stats.revenue)}
                        label={`Đã thu (${stats.paid} đơn)`}
                        tone='green'
                    />
                    <StatCard
                        icon={<IoCloseCircleOutline />}
                        value={String(stats.cancelled)}
                        label='Đã hủy / Từ chối'
                        tone='red'
                    />
                </div>

                <div className={styles.toolbar}>
                    <div className={styles.tabs}>
                        {TABS.map((tab) => (
                            <button
                                key={tab.key}
                                type='button'
                                className={activeTab === tab.key ? styles.tabActive : styles.tab}
                                onClick={() => setActiveTab(tab.key)}
                            >
                                {tab.label}
                                {tabBadges[tab.key] > 0 && <span className={styles.tabBadge}>{tabBadges[tab.key]}</span>}
                            </button>
                        ))}
                    </div>
                    <div className={styles.searchBox}>
                        <IoSearchOutline className={styles.searchIcon} />
                        <input
                            className={styles.searchInput}
                            placeholder='Tìm theo mã đơn, tên khách, SĐT, phòng...'
                            value={searchValue}
                            onChange={(event) => setSearchValue(event.target.value)}
                        />
                    </div>
                </div>

                {filteredBookings.length > 0 ? (
                    <div className={styles.cardList}>
                        {filteredBookings.map((booking) => (
                            <BookingCard
                                key={booking.bookingId}
                                booking={booking}
                                onPay={setPaymentTarget}
                                onReject={setRejectTarget}
                            />
                        ))}
                    </div>
                ) : (
                    <div className={styles.empty}>
                        <IoDocumentTextOutline className={styles.emptyIcon} />
                        <p>Không có đơn đặt phòng nào phù hợp</p>
                    </div>
                )}
            </div>

            {paymentTarget && (
                <PaymentCounterModal
                    booking={paymentTarget}
                    onClose={() => setPaymentTarget(null)}
                    onConfirm={handleConfirmPaid}
                />
            )}
            {rejectTarget && (
                <RejectBookingModal
                    booking={rejectTarget}
                    onClose={() => setRejectTarget(null)}
                    onConfirm={handleReject}
                />
            )}
        </main>
    )
}
