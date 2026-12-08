'use client';
import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import {
  Button,
  Card,
  Divider,
  Typography,
} from 'antd';
import {
  ArrowRightOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  CopyOutlined,
  CreditCardOutlined,
  HomeOutlined,
  MailOutlined,
  MinusOutlined,
  WarningOutlined,
} from '@ant-design/icons';

import styles from './PaymentUISuccess.module.scss';
import { useGetListingDetailQuery } from '@/RTK_Query/Listing_Query'
import noImage from '@/assets/empty.webp'
import { formatNumber } from '@/common/FunctionCommon/FunctionCommon'
import { getLocalStorage } from '@/common/FunctionCommon/FunctionCommonForClientComponent'
import { getSessionStorage } from '@/common/FunctionCommon/FunctionCommonForClientComponent'
import { BOOKING_CODE_IN_LOCALSTORAGE } from '@/common/ParamsCommon/ParamsCommon'
import { getBooking } from '@/Redux/Actions/BookingAction'
import { paymentStatus } from '@/Redux/Actions/PaymentAction'
import { useAppSelector } from '@/Redux/store'
import { BookingData } from '@/tools/common/types/BookingType'
const { Title, Text } = Typography;

dayjs.extend(utc)
dayjs.extend(timezone)

const TIMEZONE = 'Asia/Ho_Chi_Minh'

type PaymentResultStatus = 'SUCCESS' | 'CANCELLED' | 'FAILED'

function getPaymentResultStatus(responseCode: string | null, transactionStatus: string | null): PaymentResultStatus {
  if (responseCode === '00' && transactionStatus === '00') return 'SUCCESS'
  if (responseCode === '24' && transactionStatus === '02') return 'CANCELLED'
  return 'FAILED'
}

function formatPaymentDueAt(isoDate?: string | null): string {
  if (!isoDate) return '-'
  const dueDate = dayjs(isoDate).tz(TIMEZONE)
  return dueDate.isValid() ? dueDate.format('HH:mm [ngày] DD-MM-YYYY') : '-'
}

export default function PaymentUISuccess() {
  const dispatch = useDispatch()
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const paymentStatusSent = useRef(false)
  const [bookingCode, setBookingCode] = useState('')
  const [sessionBooking, setSessionBooking] = useState<BookingData | null>(null)
  const bookingDetail = useAppSelector((state) => state.bookingSlice.bookingDetail)
  const resultStatus = getPaymentResultStatus(
    searchParams.get('vnp_ResponseCode'),
    searchParams.get('vnp_TransactionStatus')
  )
  const hasVnpResult = Boolean(
    searchParams.get('vnp_ResponseCode') && searchParams.get('vnp_TransactionStatus')
  )
  const { data, isFetching, error, refetch } = useGetListingDetailQuery(
    { roomId: bookingDetail?.roomId || '' },
    { skip: !bookingDetail?.roomId }
  )
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setBookingCode(String(getLocalStorage(BOOKING_CODE_IN_LOCALSTORAGE) || ''))
      const stored = getSessionStorage('BOOKING')
      if (stored) setSessionBooking(stored)
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [])

  useEffect(() => {
    const bookingId = params.id
    if (!bookingId) return

    dispatch(getBooking({ bookingId }))
  }, [dispatch, params.id])

  useEffect(() => {
    const bookingId = params.id
    const responseCode = searchParams.get('vnp_ResponseCode')
    const transactionStatus = searchParams.get('vnp_TransactionStatus')

    if (!bookingId || !responseCode || !transactionStatus || paymentStatusSent.current) return

    dispatch(paymentStatus({
      data: {
        bookingId,
        paymentStatus: getPaymentResultStatus(responseCode, transactionStatus),
      },
    }))
    paymentStatusSent.current = true
  }, [dispatch, params.id, searchParams])

  const roomInfo = data ? data.result : null
  const imageSrc = roomInfo?.images && roomInfo.images.length > 0 ? roomInfo.images[0].path : noImage;
  const backendStatus = bookingDetail?.status?.toUpperCase() ?? null
  // Backend is the source of truth; sessionStorage only fills the gap while
  // bookingDetail is still loading.
  const isAtCounter = bookingDetail?.paymentMethod === 'CASH'
    || bookingDetail?.payment_method === 'CASH'
    || bookingDetail?.payment_type === 'AT_COUNTER'
    || sessionBooking?.payment_type === 'AT_COUNTER'
  const isBackendPaid = Boolean(
    backendStatus
    && ['COMPLETED', 'PAID', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT'].includes(backendStatus)
  )
  // AT_COUNTER bookings never go through VNPay: without VNPay query params the
  // payment-result screen means the reservation was created (awaiting counter payment).
  const resolvedStatus: PaymentResultStatus = hasVnpResult
    ? resultStatus
    : backendStatus === 'FAILED'
      ? 'FAILED'
      : backendStatus && ['CANCEL', 'CANCELLED', 'CANCELED', 'EXPIRED'].includes(backendStatus)
        ? 'CANCELLED'
        : 'SUCCESS'
  const isSuccess = resolvedStatus === 'SUCCESS'
  const isCancelled = resolvedStatus === 'CANCELLED'
  const isCounterPending = isAtCounter && isSuccess && !isBackendPaid
  const statusTheme = isCounterPending ? 'pending' : resolvedStatus.toLowerCase()
  const resolvedBookingCode = bookingDetail?.bookingCode || bookingCode
  const handleViewDetail = () => {
    if (resolvedBookingCode) {
      router.push(`/booking-list/${resolvedBookingCode}`)
      return
    }

    router.push('/booking-list')
  }
  const handleRetry = () => {
    if (isCancelled) {
      router.push('/booking')
      return
    }

    router.push(`/payment/${params.id}`)
  }
  const paymentDueAt = bookingDetail?.payment_due_at || sessionBooking?.payment_due_at
  const statusContent = isCounterPending
    ? {
        icon: <ClockCircleOutlined />,
        title: 'Đã giữ phòng của bạn!',
        description: <>Đơn đặt phòng sẽ được xác nhận sau khi bạn thanh toán tại quầy.<br />Thông tin đặt phòng đã được gửi đến email của bạn.</>,
        detailButton: 'Xem chi tiết đặt phòng',
      }
    : isSuccess
      ? {
          icon: <CheckOutlined />,
          title: 'Đặt phòng thành công!',
          description: <>Cảm ơn bạn đã đặt phòng tại Mysa House.<br />Thông tin xác nhận đã được gửi đến email của bạn.</>,
          detailButton: 'Xem chi tiết đặt phòng',
        }
      : isCancelled
        ? {
            icon: <MinusOutlined />,
            title: 'Đã hủy thanh toán',
            description: <>Bạn đã hủy giao dịch thanh toán.<br />Đặt phòng này chưa được xác nhận.</>,
            detailButton: 'Đặt phòng lại',
          }
        : {
            icon: <CloseOutlined />,
            title: 'Thanh toán thất bại!',
            description: <>Giao dịch của bạn không thể hoàn tất.<br />Vui lòng kiểm tra thông tin thanh toán và thử lại.</>,
            detailButton: 'Thử thanh toán lại',
          }
  return (
    <div className={styles.container}>
      <Card className={styles.wrapper}>
        {/* COUNTER PAYMENT WARNING */}

        {isAtCounter && (
          <div className={styles.counterNotice}>
            <div className={styles.counterNoticeTitle}>
              <WarningOutlined />
              Lưu ý quan trọng
            </div>

            <p className={styles.counterNoticeDesc}>
              Vui lòng thanh toán <strong>{formatNumber(bookingDetail?.totalPrice || sessionBooking?.totalPrice || 0)}đ</strong> tại
              quầy trước <strong>{formatPaymentDueAt(paymentDueAt)}</strong>.
              Quá giờ, phòng sẽ được tự động hủy và nhả cho khách khác.
              Vui lòng xuất trình mã đặt phòng bên dưới khi thanh toán.
            </p>
          </div>
        )}

        {/* SUCCESS ICON */}

        <div className={`${styles.successSection} ${styles[statusTheme]}`}>
          <div className={styles.successIcon}>
            {statusContent.icon}
          </div>

          <Title level={2} className={styles.title}>
            {statusContent.title}
          </Title>

          <Text className={styles.description}>
            {statusContent.description}
          </Text>

          <Text className={styles.email}>
            {bookingDetail?.email || '-'}
          </Text>
        </div>

        {/* BOOKING CODE */}

        <div className={`${styles.bookingCode} ${styles[statusTheme]}`}>
          <Text className={styles.codeLabel}>
            Mã đặt phòng
          </Text>

          <div className={styles.codeValue}>
            {bookingDetail?.bookingCode || bookingCode || '-'}

            <CopyOutlined className={styles.copyIcon} />
          </div>
        </div>

        {/* ROOM */}

        <div className={styles.bookingCard}>
          <div className={styles.roomSection}>
            <img
              src={imageSrc}
              alt="room"
              className={styles.roomImage}
            />

            <div className={styles.roomContent}>
              <Title level={4}>{roomInfo?.name}</Title>

              <Text type="secondary">
                {bookingDetail?.numGuest || 0} khách • 1 đêm
              </Text>

              <div className={styles.date}>
                <span>{bookingDetail?.checkIn || '-'}</span>
                <span>→</span>
                <span>{bookingDetail?.checkOut || '-'}</span>
              </div>
            </div>
          </div>

          <Divider />

          <div className={styles.totalRow}>
            <Text strong>
              {isCounterPending ? 'Cần thanh toán tại quầy' : 'Tổng thanh toán'}
            </Text>

            <span className={styles.price}>
              {formatNumber(bookingDetail?.totalPrice || 0)}đ
            </span>
          </div>

          <Divider />

          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <MailOutlined />

              <div>
                <div className={styles.infoTitle}>
                  {isCounterPending ? 'Email đặt phòng' : 'Email xác nhận'}
                </div>

                <div className={styles.infoDesc}>
                  Đã gửi đến
                </div>

                <div className={styles.infoValue}>
                  {bookingDetail?.email || '-'}
                </div>
              </div>
            </div>

            <div className={styles.infoItem}>
              <CreditCardOutlined />

              <div>
                <div className={styles.infoTitle}>
                  Phương thức thanh toán
                </div>

                <div className={styles.infoValue}>
                  {isAtCounter || bookingDetail?.paymentMethod === 'CASH'
                    ? 'Thanh toán tại quầy'
                    : bookingDetail?.paymentMethod || '-'}
                </div>
              </div>
            </div>
          </div>

          {!isSuccess && (
            <div className={styles.statusNotice}>
              <WarningOutlined />
              <div>
                <div className={styles.infoTitle}>
                  {isCancelled ? 'Thanh toán chưa được xác nhận' : 'Thanh toán không thành công'}
                </div>
                <div className={styles.infoDesc}>
                  {isCancelled ? 'Bạn có thể đặt phòng lại bất cứ lúc nào.' : 'Vui lòng kiểm tra thông tin thẻ hoặc liên hệ ngân hàng.'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* BUTTON */}

        <div className={styles.actionGroup}>
          <Button
            icon={<HomeOutlined />}
            size="large"
            className={styles.homeBtn}
            onClick={() => router.push('/')}
          >
            Về trang chủ
          </Button>

          <Button
            type="primary"
            size="large"
            icon={<ArrowRightOutlined />}
            iconPosition="end"
            className={`${styles.detailBtn} ${styles[statusTheme]}`}
            onClick={isSuccess ? handleViewDetail : handleRetry}
          >
            {statusContent.detailButton}
          </Button>
        </div>
      </Card>
    </div>
  );
}