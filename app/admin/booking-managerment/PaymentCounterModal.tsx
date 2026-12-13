'use client'

import { useMemo, useState } from 'react'
import { Button, InputNumber, Modal } from 'antd'
import { CiUser } from 'react-icons/ci'
import {
    IoBedOutline,
    IoCashOutline,
    IoCheckmarkCircleOutline,
} from 'react-icons/io5'
import { formatNumber } from '@/common/FunctionCommon/FunctionCommon'
import type { AdminBookingItem } from './mockBookings'
import styles from './PaymentCounterModal.module.scss'

interface PaymentCounterModalProps {
    booking: AdminBookingItem
    onClose: () => void
    onConfirm: (booking: AdminBookingItem, change: number) => void
}

function formatPrice(value: number): string {
    return `${formatNumber(value).replace(/,/g, '.')}đ`
}

export default function PaymentCounterModal({ booking, onClose, onConfirm }: PaymentCounterModalProps) {
    const [cashReceived, setCashReceived] = useState<number | null>(null)

    const amountDue = booking.totalPrice

    const suggestions = useMemo(() => {
        const amounts = new Set<number>([amountDue])
        const roundUp = (step: number) => Math.ceil(amountDue / step) * step
        ;[100000, 200000, 500000, 1000000].forEach((step) => {
            const value = roundUp(step)
            if (value > amountDue) amounts.add(value)
        })
        return Array.from(amounts)
            .sort((a, b) => a - b)
            .slice(0, 5)
    }, [amountDue])

    const change = cashReceived === null ? null : cashReceived - amountDue
    const canConfirm = cashReceived !== null && cashReceived >= amountDue

    const handleConfirm = () => {
        if (!canConfirm) return
        onConfirm(booking, Math.max(change ?? 0, 0))
    }

    return (
        <Modal
            open
            onCancel={onClose}
            footer={null}
            width={480}
            centered
        >
            <div className={styles.modalBody}>
                <div className={styles.modalHeader}>
                    <div className={styles.modalIcon}>
                        <IoCashOutline />
                    </div>
                    <div>
                        <h3 className={styles.modalTitle}>Xác nhận thanh toán tại quầy</h3>
                        <p className={styles.modalSubtitle}>Mã đơn {booking.bookingCode}</p>
                    </div>
                </div>

                <div className={styles.summaryBox}>
                    <div className={styles.summaryRow}>
                        <span>
                            <CiUser />
                            Khách hàng
                        </span>
                        <strong>{booking.guestName}</strong>
                    </div>
                    <div className={styles.summaryRow}>
                        <span>
                            <IoBedOutline />
                            Phòng
                        </span>
                        <strong>{booking.roomName}</strong>
                    </div>
                    <div className={styles.summaryRow}>
                        <span>
                            <IoCashOutline />
                            Số tiền phải thu
                        </span>
                        <strong className={styles.amountDue}>{formatPrice(amountDue)}</strong>
                    </div>
                </div>

                <div className={styles.cashSection}>
                    <label className={styles.cashLabel}>Số tiền khách đưa</label>
                    <InputNumber
                        className={styles.cashInput}
                        value={cashReceived}
                        min={0}
                        step={10000}
                        formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
                        parser={(value) => Number((value ?? '').replace(/[.,\s]/g, '')) || 0}
                        onChange={(value) => setCashReceived(value === null ? null : Number(value))}
                        placeholder='0'
                        suffix='đ'
                    />
                    <div className={styles.suggestions}>
                        {suggestions.map((amount) => (
                            <button
                                key={amount}
                                type='button'
                                className={
                                    cashReceived === amount
                                        ? `${styles.suggestion} ${styles.suggestionActive}`
                                        : styles.suggestion
                                }
                                onClick={() => setCashReceived(amount)}
                            >
                                {amount === amountDue ? 'Đủ tiền' : formatPrice(amount)}
                            </button>
                        ))}
                    </div>
                </div>

                <div
                    className={
                        change === null
                            ? styles.changeBox
                            : change < 0
                                ? `${styles.changeBox} ${styles.changeBoxMissing}`
                                : `${styles.changeBox} ${styles.changeBoxOk}`
                    }
                >
                    {change === null && <span>Nhập số tiền khách đưa để tính tiền thối</span>}
                    {change !== null && change < 0 && (
                        <>
                            <span>Khách còn thiếu</span>
                            <strong>{formatPrice(Math.abs(change))}</strong>
                        </>
                    )}
                    {change !== null && change >= 0 && (
                        <>
                            <span>Tiền thối lại cho khách</span>
                            <strong>{formatPrice(change)}</strong>
                        </>
                    )}
                </div>

                <div className={styles.footerActions}>
                    <Button className={styles.btnCancel} onClick={onClose}>
                        Đóng
                    </Button>
                    <Button
                        type='primary'
                        className={styles.btnConfirm}
                        icon={<IoCheckmarkCircleOutline />}
                        disabled={!canConfirm}
                        onClick={handleConfirm}
                    >
                        Xác nhận đã thanh toán
                    </Button>
                </div>
            </div>
        </Modal>
    )
}
