'use client'

import { useState } from 'react'
import { Button, Input, Modal, Radio } from 'antd'
import { IoAlertCircleOutline, IoCloseCircleOutline } from 'react-icons/io5'
import type { AdminBookingItem } from './mockBookings'
import styles from './RejectBookingModal.module.scss'

interface RejectBookingModalProps {
    booking: AdminBookingItem
    onClose: () => void
    onConfirm: (booking: AdminBookingItem, reason: string, note: string) => void
}

const REASONS = [
    'Khách không đến nhận phòng',
    'Hết phòng',
    'Khách yêu cầu hủy',
    'Lý do khác',
]

export default function RejectBookingModal({ booking, onClose, onConfirm }: RejectBookingModalProps) {
    const [reason, setReason] = useState(REASONS[0])
    const [note, setNote] = useState('')

    const isOtherReason = reason === 'Lý do khác'
    const canConfirm = !isOtherReason || note.trim().length > 0

    const handleConfirm = () => {
        if (!canConfirm) return
        onConfirm(booking, reason, note.trim())
    }

    return (
        <Modal
            open
            onCancel={onClose}
            footer={null}
            width={460}
            centered
        >
            <div className={styles.modalBody}>
                <div className={`${styles.modalHeader} ${styles.modalHeaderDanger}`}>
                    <div className={styles.modalIcon}>
                        <IoCloseCircleOutline />
                    </div>
                    <div>
                        <h3 className={styles.modalTitle}>Từ chối đặt phòng</h3>
                        <p className={styles.modalSubtitle}>
                            Mã đơn {booking.bookingCode} – {booking.guestName}
                        </p>
                    </div>
                </div>

                <div className={styles.warningBox}>
                    <IoAlertCircleOutline />
                    <span>
                        Đơn này đang <strong>chưa thanh toán</strong>. Từ chối sẽ hủy giữ phòng và giải phóng phòng
                        cho khách khác.
                    </span>
                </div>

                <div className={styles.reasonSection}>
                    <label className={styles.sectionLabel}>Lý do từ chối</label>
                    <Radio.Group
                        className={styles.radioGroup}
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                    >
                        {REASONS.map((item) => (
                            <Radio key={item} value={item} className={styles.radioItem}>
                                {item}
                            </Radio>
                        ))}
                    </Radio.Group>
                </div>

                <div className={styles.noteSection}>
                    <label className={styles.sectionLabel}>
                        Ghi chú {isOtherReason ? '(bắt buộc)' : '(không bắt buộc)'}
                    </label>
                    <Input.TextArea
                        rows={3}
                        placeholder='Nhập ghi chú cho đơn hàng...'
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                    />
                </div>

                <div className={styles.footerActions}>
                    <Button className={styles.btnCancel} onClick={onClose}>
                        Quay lại
                    </Button>
                    <Button
                        type='primary'
                        className={styles.btnConfirmDanger}
                        disabled={!canConfirm}
                        onClick={handleConfirm}
                    >
                        Xác nhận từ chối
                    </Button>
                </div>
            </div>
        </Modal>
    )
}
