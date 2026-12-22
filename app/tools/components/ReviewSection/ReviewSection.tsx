'use client'
import { useEffect, useMemo, useState } from 'react'
import { Avatar, Button, Input, Rate, Spin, message } from 'antd'
import { AiOutlineEdit } from 'react-icons/ai'
import { useDispatch } from 'react-redux'
import styles from './ReviewSection.module.scss'
import WriteReviewPopup from '../WriteReviewPopup/WriteReviewPopup'
import { setOpenPopupSignIn } from '@/Redux/slices/SignInSlice'
import { handleCheckUserTokenExits } from '@/common/FunctionCommon/FunctionCommonForClientComponent'
import type { BookingHistoryItem } from '@/tools/common/types/BookingType'
import type { ReviewItemType, ReviewSummaryType } from '@/tools/common/types/ReviewType'
import {
    Service as ReviewService,
    getErrorMessage,
    formatReviewDate,
    normalizeReviewedBookingIds,
    normalizeReviewPage,
} from '@/tools/Services/ReviewServices'
import { Service as BookingService } from '@/tools/Services/BookingServices'

interface ReviewSectionProps {
    roomId: string
    roomName: string
    canReply?: boolean
    canWrite?: boolean
    onSummaryChange?: (summary: { average: number; total: number }) => void
}

const AVATAR_COLORS = ['#7c3aed', '#0ea5e9', '#f59e0b', '#10b981', '#ef4444', '#6366f1']

const PAGE_SIZE = 5

function buildSummary(reviews: ReviewItemType[], total: number): ReviewSummaryType {
    const distribution = [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: reviews.filter((review) => review.rating === star).length,
    }))
    const average = reviews.length > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        : 0
    return { average, total, distribution }
}

function ReviewSection(props: ReviewSectionProps) {
    const { roomId, roomName, canReply = false, canWrite = true, onSummaryChange } = props
    const dispatch = useDispatch()
    const [reviews, setReviews] = useState<ReviewItemType[]>([])
    const [total, setTotal] = useState(0)
    const [serverSummary, setServerSummary] = useState<ReviewSummaryType | null>(null)
    const [isInitialized, setIsInitialized] = useState(false)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const [isWriteOpen, setIsWriteOpen] = useState(false)
    const [writeBookingId, setWriteBookingId] = useState<string | null>(null)
    const [replyingId, setReplyingId] = useState<string | null>(null)
    const [replyText, setReplyText] = useState('')
    const [replySubmittingId, setReplySubmittingId] = useState<string | null>(null)

    const applyPage = (normalized: ReturnType<typeof normalizeReviewPage>) => {
        setReviews(normalized.reviews)
        setTotal(normalized.total)
        if (normalized.averageRating !== null) {
            setServerSummary({
                average: normalized.averageRating,
                total: normalized.total,
                distribution:
                    normalized.distribution ?? buildSummary(normalized.reviews, normalized.total).distribution,
            })
        }
    }

    const fetchFirstPage = (controller?: AbortController) => {
        if (!roomId) return Promise.resolve()
        return ReviewService.getRoomReviews(roomId, 1, PAGE_SIZE, controller?.signal)
            .then((response) => {
                const normalized = normalizeReviewPage(response, 1, PAGE_SIZE)
                applyPage(normalized)
                setIsInitialized(true)
            })
            .catch((error) => {
                setIsInitialized(true)
                if (error?.code !== 'ERR_CANCELED') {
                    message.error(getErrorMessage(error, 'Không thể tải danh sách đánh giá'))
                }
            })
    }

    useEffect(() => {
        if (!roomId) return
        const controller = new AbortController()
        fetchFirstPage(controller)
        return () => {
            controller.abort()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roomId])

    const summary = useMemo(
        () => serverSummary ?? buildSummary(reviews, total),
        [serverSummary, reviews, total]
    )
    const maxCount = Math.max(...summary.distribution.map((item) => item.count), 0)
    const remainingCount = Math.max(total - reviews.length, 0)

    useEffect(() => {
        onSummaryChange?.({ average: summary.average, total: summary.total })
    }, [summary, onSummaryChange])

    const handleLoadMore = () => {
        if (!roomId || isLoadingMore) return
        const nextPage = Math.floor(reviews.length / PAGE_SIZE) + 1
        setIsLoadingMore(true)
        ReviewService.getRoomReviews(roomId, nextPage, PAGE_SIZE)
            .then((response) => {
                const normalized = normalizeReviewPage(response, nextPage, PAGE_SIZE)
                applyPage(normalized)
            })
            .catch((error) => {
                message.error(getErrorMessage(error, 'Không thể tải thêm đánh giá'))
            })
            .finally(() => setIsLoadingMore(false))
    }

    const handleWriteClick = async () => {
        if (!handleCheckUserTokenExits()) {
            dispatch(setOpenPopupSignIn(true))
            return
        }
        try {
            const bookingRes = await BookingService.getBookingHistory({ status: 'COMPLETED' })
            const bookings: BookingHistoryItem[] = bookingRes?.data?.result?.data ?? []
            const roomBookings = bookings.filter((booking) => booking.roomId === roomId)
            if (roomBookings.length === 0) {
                message.info('Bạn cần hoàn thành một kỳ nghỉ tại phòng này trước khi đánh giá')
                return
            }
            const reviewedRes = await ReviewService.getReviewedBookings(
                roomBookings.map((booking) => booking.bookingId)
            )
            const reviewedIds = new Set(normalizeReviewedBookingIds(reviewedRes))
            const target = roomBookings.find((booking) => !reviewedIds.has(booking.bookingId))
            if (!target) {
                message.info('Bạn đã đánh giá các kỳ nghỉ tại phòng này rồi')
                return
            }
            setWriteBookingId(target.bookingId)
            setIsWriteOpen(true)
        } catch (error) {
            message.error(getErrorMessage(error, 'Không thể kiểm tra thông tin đặt phòng'))
        }
    }

    const handleReviewSubmitted = () => {
        if (!roomId) return
        fetchFirstPage()
    }

    const handleReplySubmit = (review: ReviewItemType) => {
        const trimmed = replyText.trim()
        if (!trimmed) {
            message.warning('Vui lòng nhập nội dung phản hồi')
            return
        }
        setReplySubmittingId(review.id)
        ReviewService.replyReview(review.id, trimmed)
            .then(() => {
                setReviews((prev) =>
                    prev.map((item) => (item.id === review.id ? { ...item, reply: trimmed } : item))
                )
                setReplyingId(null)
                setReplyText('')
                message.success('Đã gửi phản hồi')
            })
            .catch((error) => {
                message.error(getErrorMessage(error, 'Không thể gửi phản hồi'))
            })
            .finally(() => setReplySubmittingId(null))
    }

    return (
        <div className={styles['main']}>
            <div className={styles['summary']}>
                <div className={styles['summaryLeft']}>
                    <div className={styles['score']}>{summary.average.toFixed(1)}</div>
                    <Rate disabled allowHalf value={summary.average} className={styles['summaryRate']} />
                    <p className={styles['totalText']}>{summary.total} đánh giá</p>
                    {canWrite && (
                        <Button
                            type="primary"
                            icon={<AiOutlineEdit />}
                            className={styles['writeBtn']}
                            onClick={handleWriteClick}>
                            Viết đánh giá
                        </Button>
                    )}
                </div>

                <div className={styles['bars']}>
                    {summary.distribution.map((item) => (
                        <div key={item.star} className={styles['barRow']}>
                            <span className={styles['barLabel']}>{item.star} sao</span>
                            <div className={styles['barTrack']}>
                                <div
                                    className={styles['barFill']}
                                    style={{ width: `${item.count > 0 && maxCount > 0 ? (item.count / maxCount) * 100 : 0}%` }}
                                />
                            </div>
                            <span className={styles['barCount']}>{item.count}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles['list']}>
                {!isInitialized && roomId ? (
                    <div className={styles['loading']}>
                        <Spin />
                    </div>
                ) : reviews.length === 0 ? (
                    <div className={styles['empty']}>
                        <p>Chưa có đánh giá nào cho phòng này</p>
                        {canWrite && <p className={styles['emptyHint']}>Hãy là người đầu tiên chia sẻ trải nghiệm của bạn!</p>}
                    </div>
                ) : (
                    reviews.map((review, index) => (
                        <div key={review.id || index} className={styles['item']}>
                            <div className={styles['itemHeader']}>
                                <Avatar
                                    className={styles['avatar']}
                                    style={{ backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] }}>
                                    {review.reviewerName.charAt(0).toUpperCase()}
                                </Avatar>
                                <div className={styles['itemInfo']}>
                                    <div className={styles['nameRow']}>
                                        <p className={styles['itemName']}>{review.reviewerName}</p>
                                        <Rate disabled value={review.rating} className={styles['itemRate']} />
                                    </div>
                                    <p className={styles['itemMeta']}>
                                        {formatReviewDate(review.createdAt)}
                                        {review.tags.length > 0 && (
                                            <>
                                                <span className={styles['dot']}>•</span> {review.tags.join(', ')}
                                            </>
                                        )}
                                    </p>
                                </div>
                            </div>
                            <p className={styles['comment']}>{review.comment}</p>
                            {review.reply && (
                                <div className={styles['hostReply']}>
                                    <p className={styles['hostReplyLabel']}>Phản hồi chủ nhà</p>
                                    <p className={styles['hostReplyText']}>{review.reply}</p>
                                </div>
                            )}
                            {canReply && !review.reply && (
                                replyingId === review.id ? (
                                    <div className={styles['replyBox']}>
                                        <Input.TextArea
                                            className={styles['replyInput']}
                                            rows={3}
                                            maxLength={500}
                                            autoFocus
                                            value={replyText}
                                            onChange={(event) => setReplyText(event.target.value)}
                                            placeholder="Viết phản hồi của bạn..." />
                                        <div className={styles['replyActions']}>
                                            <Button
                                                size="small"
                                                className={styles['cancelReplyBtn']}
                                                onClick={() => {
                                                    setReplyingId(null)
                                                    setReplyText('')
                                                }}>
                                                Hủy
                                            </Button>
                                            <Button
                                                type="primary"
                                                size="small"
                                                loading={replySubmittingId === review.id}
                                                className={styles['sendReplyBtn']}
                                                onClick={() => handleReplySubmit(review)}>
                                                Gửi phản hồi
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <Button
                                        type="text"
                                        size="small"
                                        className={styles['replyBtn']}
                                        onClick={() => {
                                            setReplyingId(review.id)
                                            setReplyText('')
                                        }}>
                                        Phản hồi
                                    </Button>
                                )
                            )}
                        </div>
                    ))
                )}
            </div>

            {isInitialized && remainingCount > 0 && (
                <Button
                    type="text"
                    className={styles['moreBtn']}
                    loading={isLoadingMore}
                    onClick={handleLoadMore}>
                    Xem thêm {remainingCount} đánh giá
                </Button>
            )}

            <WriteReviewPopup
                isOpen={isWriteOpen}
                roomName={roomName}
                bookingCode={null}
                roomId={roomId || null}
                bookingId={writeBookingId}
                setOpenPopup={setIsWriteOpen}
                handleSubmit={handleReviewSubmitted}
            />
        </div>
    )
}

export default ReviewSection
