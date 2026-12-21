'use client'
import { useState } from 'react'
import { Avatar, Button, Rate } from 'antd'
import { AiOutlineEdit } from 'react-icons/ai'
import styles from './ReviewSection.module.scss'
import WriteReviewPopup from '../WriteReviewPopup/WriteReviewPopup'

export interface ReviewItemType {
    id: number
    name: string
    rating: number
    date: string
    stayDuration: string
    comment: string
    hostReply?: string
}

interface ReviewSectionProps {
    roomId: string
    roomName: string
}

const MOCK_REVIEWS: ReviewItemType[] = [
    {
        id: 1,
        name: 'Nguyễn Văn An',
        rating: 5,
        date: '12/2026',
        stayDuration: 'Đã ở 3 đêm',
        comment:
            'Phòng sạch sẽ, view đẹp đúng như hình. Chủ nhà thân thiện, phản hồi nhanh và hỗ trợ nhiệt tình. Chắc chắn sẽ quay lại lần nữa!',
        hostReply: 'Cảm ơn anh đã tin tưởng lưu trú. Hẹn gặp lại anh trong những chuyến đi sau ạ!',
    },
    {
        id: 2,
        name: 'Trần Thị Bình',
        rating: 5,
        date: '11/2026',
        stayDuration: 'Đã ở 2 đêm',
        comment: 'Vị trí trung tâm, di chuyển thuận tiện. Phòng ốc được trang bị đầy đủ tiện nghi, gia đình mình rất hài lòng.',
    },
    {
        id: 3,
        name: 'Lê Minh Châu',
        rating: 4,
        date: '11/2026',
        stayDuration: 'Đã ở 1 đêm',
        comment: 'Phòng đẹp, wifi ổn định. Riêng phần nhận phòng hơi chậm một chút so với giờ hẹn.',
        hostReply: 'Cảm ơn bạn đã góp ý, chúng mình sẽ cải thiện quy trình check-in nhanh hơn ạ.',
    },
    {
        id: 4,
        name: 'Phạm Thu Dương',
        rating: 5,
        date: '10/2026',
        stayDuration: 'Đã ở 4 đêm',
        comment: 'Không gian yên tĩnh, phù hợp cho kỳ nghỉ dưỡng. Ban công nhìn ra hồ cực chill, sáng thức dậy thấy rất dễ chịu.',
    },
    {
        id: 5,
        name: 'Hoàng Gia Huy',
        rating: 4,
        date: '10/2026',
        stayDuration: 'Đã ở 2 đêm',
        comment: 'Giá cả hợp lý so với chất lượng. Nhà bếp dùng được, dù hơi thiếu dụng cụ nấu nướng.',
    },
    {
        id: 6,
        name: 'Đỗ Khánh Linh',
        rating: 5,
        date: '09/2026',
        stayDuration: 'Đã ở 3 đêm',
        comment: 'Chủ nhà quá tuyệt vời, còn tặng trái cây chào mừng. Phòng sạch không một vết bẩn, rất đáng tiền!',
        hostReply: 'Cảm ơn chị Linh, mong sẽ được đón chị quay trở lại ạ!',
    },
]

const MOCK_DISTRIBUTION = [
    { star: 5, count: 26 },
    { star: 4, count: 5 },
    { star: 3, count: 1 },
    { star: 2, count: 0 },
    { star: 1, count: 0 },
]

const AVATAR_COLORS = ['#7c3aed', '#0ea5e9', '#f59e0b', '#10b981', '#ef4444', '#6366f1']

const VISIBLE_COUNT = 3

function ReviewSection(props: ReviewSectionProps) {
    const { roomName } = props
    const [visibleCount, setVisibleCount] = useState<number>(VISIBLE_COUNT)
    const [isWriteOpen, setIsWriteOpen] = useState<boolean>(false)

    const totalReviews = MOCK_REVIEWS.length
    const averageRating =
        MOCK_REVIEWS.reduce((sum, review) => sum + review.rating, 0) / (totalReviews || 1)
    const maxCount = Math.max(...MOCK_DISTRIBUTION.map((item) => item.count))

    const visibleReviews = MOCK_REVIEWS.slice(0, visibleCount)
    const remainingCount = totalReviews - visibleCount

    return (
        <div className={styles['main']}>
            <div className={styles['summary']}>
                <div className={styles['summaryLeft']}>
                    <div className={styles['score']}>{averageRating.toFixed(1)}</div>
                    <Rate disabled allowHalf value={averageRating} className={styles['summaryRate']} />
                    <p className={styles['totalText']}>{totalReviews} đánh giá</p>
                    <Button
                        type="primary"
                        icon={<AiOutlineEdit />}
                        className={styles['writeBtn']}
                        onClick={() => setIsWriteOpen(true)}>
                        Viết đánh giá
                    </Button>
                </div>

                <div className={styles['bars']}>
                    {MOCK_DISTRIBUTION.map((item) => (
                        <div key={item.star} className={styles['barRow']}>
                            <span className={styles['barLabel']}>{item.star} sao</span>
                            <div className={styles['barTrack']}>
                                <div
                                    className={styles['barFill']}
                                    style={{ width: `${item.count > 0 ? (item.count / maxCount) * 100 : 0}%` }}
                                />
                            </div>
                            <span className={styles['barCount']}>{item.count}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles['list']}>
                {visibleReviews.length === 0 ? (
                    <div className={styles['empty']}>
                        <p>Chưa có đánh giá nào cho phòng này</p>
                        <p className={styles['emptyHint']}>Hãy là người đầu tiên chia sẻ trải nghiệm của bạn!</p>
                    </div>
                ) : (
                    visibleReviews.map((review, index) => (
                        <div key={review.id} className={styles['item']}>
                            <div className={styles['itemHeader']}>
                                <Avatar
                                    className={styles['avatar']}
                                    style={{ backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] }}>
                                    {review.name.charAt(0).toUpperCase()}
                                </Avatar>
                                <div className={styles['itemInfo']}>
                                    <div className={styles['nameRow']}>
                                        <p className={styles['itemName']}>{review.name}</p>
                                        <Rate disabled value={review.rating} className={styles['itemRate']} />
                                    </div>
                                    <p className={styles['itemMeta']}>
                                        {review.date} <span className={styles['dot']}>•</span> {review.stayDuration}
                                    </p>
                                </div>
                            </div>
                            <p className={styles['comment']}>{review.comment}</p>
                            {review.hostReply && (
                                <div className={styles['hostReply']}>
                                    <p className={styles['hostReplyLabel']}>Phản hồi chủ nhà</p>
                                    <p className={styles['hostReplyText']}>{review.hostReply}</p>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {remainingCount > 0 && (
                <Button
                    type="text"
                    className={styles['moreBtn']}
                    onClick={() => setVisibleCount(totalReviews)}>
                    Xem thêm {remainingCount} đánh giá
                </Button>
            )}

            <WriteReviewPopup
                isOpen={isWriteOpen}
                roomName={roomName}
                bookingCode={null}
                setOpenPopup={setIsWriteOpen}
            />
        </div>
    )
}

export default ReviewSection
