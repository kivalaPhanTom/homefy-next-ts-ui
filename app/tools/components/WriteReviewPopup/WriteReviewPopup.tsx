'use client'
import { useState } from 'react'
import { Modal, Button, Form, Input, Rate, message } from 'antd'
import { AiOutlineClose } from 'react-icons/ai'
import styles from './WriteReviewPopup.module.scss'
import { Service as ReviewService, getErrorMessage } from '@/tools/Services/ReviewServices'

export interface ReviewFormValues {
    rating: number
    tags: string[]
    comment: string
}

interface WriteReviewPopupType {
    isOpen: boolean,
    roomName: string | null,
    bookingCode: string | null,
    roomId: string | null,
    bookingId: string | null,
    setOpenPopup: (value: boolean) => void,
    handleSubmit?: (values: ReviewFormValues) => void,
}

const RATING_TAGS = [
    'Sạch sẽ',
    'Đúng như mô tả',
    'Vị trí thuận tiện',
    'Chủ nhà thân thiện',
    'Giá cả hợp lý',
    'View đẹp',
]

function WriteReviewPopup(props: WriteReviewPopupType) {
    const { isOpen, roomName, bookingCode, roomId, bookingId, setOpenPopup, handleSubmit } = props
    const [form] = Form.useForm()
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleCancel = () => {
        if (isSubmitting) return
        form.resetFields()
        setSelectedTags([])
        setOpenPopup(false)
    }

    const handleToggleTag = (tag: string) => {
        setSelectedTags((prev) =>
            prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
        )
    }

    const handleFinish = async (values: { rating: number, comment: string }) => {
        if (!roomId || !bookingId) {
            message.error('Không tìm thấy thông tin đặt phòng để đánh giá')
            return
        }
        setIsSubmitting(true)
        try {
            await ReviewService.createReview(roomId, {
                bookingId,
                rating: values.rating,
                tags: selectedTags,
                comment: values.comment,
            })
            message.success('Cảm ơn bạn đã đánh giá!')
            handleSubmit?.({ ...values, tags: selectedTags })
            form.resetFields()
            setSelectedTags([])
            setOpenPopup(false)
        } catch (error) {
            message.error(getErrorMessage(error, 'Gửi đánh giá thất bại, vui lòng thử lại'))
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Modal
            title={''}
            open={isOpen}
            onCancel={handleCancel}
            className={styles['antDesignModal']}
            width={560}
            footer={[]}
            centered={true}
            closable={false}
            destroyOnHidden>
            <Form form={form} layout="vertical" onFinish={handleFinish}>
                <div className={styles['myModal']}>
                    <div className={styles['modalHeader']}>
                        <div className={styles['modalHeaderContainer']}>
                            <div>
                                <p className={styles['title']}>Đánh giá phòng</p>
                            </div>
                            <div>
                                <AiOutlineClose className={styles['iconClose']} onClick={handleCancel} />
                            </div>
                        </div>
                    </div>

                    <div className={styles['modalContainerFullWidth']}>
                        <div className={styles['modalContainer']}>
                            <p className={styles['bookingInfo']}>
                                {roomName}{bookingCode ? ` · #${bookingCode}` : ''}
                            </p>

                            <div className={styles['ratingBlock']}>
                                <p className={styles['blockLabel']}>Điểm tổng thể <span className={styles['required']}>*</span></p>
                                <Form.Item
                                    name="rating"
                                    rules={[{ required: true, message: 'Vui lòng chọn số sao' }]}
                                    style={{ marginTop: 0, marginBottom: 0 }}>
                                    <Rate className={styles['rateControl']} />
                                </Form.Item>
                            </div>

                            <div className={styles['tagsBlock']}>
                                <p className={styles['blockLabel']}>Điều bạn thích</p>
                                <div className={styles['tagsList']}>
                                    {RATING_TAGS.map((tag) => (
                                        <span
                                            key={tag}
                                            role="button"
                                            tabIndex={0}
                                            className={
                                                selectedTags.includes(tag)
                                                    ? styles['tag'] + ' ' + styles['tagActive']
                                                    : styles['tag']
                                            }
                                            onClick={() => handleToggleTag(tag)}>
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className={styles['commentBlock']}>
                                <p className={styles['blockLabel']}>Nhận xét <span className={styles['required']}>*</span></p>
                                <Form.Item
                                    name="comment"
                                    rules={[
                                        { required: true, message: 'Vui lòng nhập nhận xét' },
                                        { min: 10, message: 'Nhận xét tối thiểu 10 ký tự' },
                                    ]}
                                    style={{ marginTop: 0, marginBottom: 0 }}>
                                    <Input.TextArea
                                        className={styles['textAreaControl']}
                                        rows={4}
                                        maxLength={500}
                                        showCount
                                        placeholder="Chia sẻ trải nghiệm của bạn về phòng, vị trí, tiện ích..." />
                                </Form.Item>
                            </div>

                            <div className={styles['footer']}>
                                <Button disabled={isSubmitting} className={styles['btnItem'] + ' ' + styles['cancelBtn']} onClick={handleCancel}>Hủy</Button>
                                <Button disabled={isSubmitting} loading={isSubmitting} htmlType="submit" className={styles['btnItem'] + ' ' + styles['submitBtn']}>Gửi đánh giá</Button>
                            </div>
                        </div>
                    </div>
                </div>
            </Form>
        </Modal>
    )
}

export default WriteReviewPopup
