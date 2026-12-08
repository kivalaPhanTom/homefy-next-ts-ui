"use client";

import {
  Button,
  Card,
  Checkbox,
  Col,
  Form,
  Grid,
  Input,
  Radio,
  Row,
  Select,
  Tag
} from "antd";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CreditCardOutlined,
  LockOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useSelector, useDispatch } from 'react-redux'
import { useRouter } from "next/navigation";
import { useEffect, useState } from 'react'
import dayjs from 'dayjs'

import { getDetailRoomApi } from '@/Services/NextProductServices'
import { formatNumber } from '@/common/FunctionCommon/FunctionCommon'
import styles from "./BookingConfirm.module.scss";
import { createBooking } from '@/Redux/Actions/BookingAction'
import { responseGetDetailRooom } from '@/common/types/RoomTypes'
import { useGetListingDetailQuery } from '@/RTK_Query/Listing_Query'
import noImage from '@/assets/empty.webp'
import { BookingData, PaymentType } from '@/tools/common/types/BookingType'
const { TextArea } = Input;
const { useBreakpoint } = Grid;

export default function BookingConfirm() {
  const dispatch = useDispatch()
  const screens = useBreakpoint();
  const router = useRouter();
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [specialRequest, setSpecialRequest] = useState('')
  const [paymentType, setPaymentType] = useState<PaymentType>('ONLINE')
  const [bookingData, setBookingData] = useState<BookingData | null>(null)
  const isMobile = !screens.md;
  const isTablet = screens.md && !screens.xl;

  const { data, isFetching, error, refetch } = useGetListingDetailQuery(
    { roomId: bookingData?.roomId || '' },
    { skip: !bookingData?.roomId }
  )
  const roomInfo = data ? data.result : null

  const continuePayment = () => {
    const data = Object.assign({}, bookingData || {}, {
      "name": contactName,
      "email": contactEmail,
      "phone": contactPhone,
      "roomId": bookingData?.roomId,
      "checkIn": bookingData?.checkIn,
      "checkOut": bookingData?.checkOut,
      "numGuest": bookingData?.numGuest,
      "totalPrice": bookingData?.totalPrice,
      "description": specialRequest,
      "paymentType": paymentType
    })
    // Omit paymentMethod from booking data saved by earlier versions.
    Reflect.deleteProperty(data, 'paymentMethod')

    const payload = {
      data,
      navigate: handleNavigate
    }
    dispatch(createBooking(payload))
  }

  const handleNavigate = (path: string): void => {
    router.push(path);
  }

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
      return;
    }

    router.push('/');
  }

  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.sessionStorage.getItem('BOOKING') : null
      if (!raw) return
      const data = JSON.parse(raw)
      setBookingData(data)
      if (data.name) setContactName(data.name)
      if (data.phone) setContactPhone(data.phone)
      if (data.email) setContactEmail(data.email)
      if (data.description) setSpecialRequest(data.description)
    } catch (e) {
      // ignore parse errors
    }
  }, [])

  const nights = bookingData && bookingData.checkIn && bookingData.checkOut
    ? Math.max(0, dayjs(bookingData.checkOut, 'DD-MM-YYYY').diff(dayjs(bookingData.checkIn, 'DD-MM-YYYY'), 'day'))
    : 0

  const totalPrice: number = roomInfo && roomInfo.price ? Number(roomInfo.price) : 0
  // const pricePerNight: number = nights > 0 ? Math.round(totalPrice / nights) : 0
  const imageSrc = roomInfo?.images && roomInfo.images.length > 0 ? roomInfo.images[0].path : noImage;
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.backBtn} onClick={handleBack} style={{ cursor: 'pointer' }}>
          <ArrowLeftOutlined />
          <span>
            {isMobile ? "Quay lại" : "Quay lại chi tiết phòng"}
          </span>
        </div>

        <h1 className={styles.title}>
          Xác nhận đặt phòng
        </h1>

        <p className={styles.subTitle}>
          Vui lòng kiểm tra thông tin và hoàn tất đặt phòng
        </p>

        <Row gutter={[24, 24]}>
          <Col xs={24} xl={15}>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <h2>Thông tin liên hệ</h2>

                <div className={styles.accountBadge}>
                  <Tag color="purple" bordered={false}>
                    Đã lấy từ tài khoản
                  </Tag>
                  {/* Đã lấy từ tài khoản của bạn */}
                </div>
              </div>

              <Form layout="vertical">
                <Form.Item
                  label="Họ tên"
                  required
                >
                  <Input value={contactName} onChange={(e) => setContactName(e.target.value)} />
                </Form.Item>

                <Form.Item
                  label="Số điện thoại"
                  required
                >
                  <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                </Form.Item>

                <Form.Item
                  label="Email"
                  required
                >
                  <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                </Form.Item>

                <Form.Item label="Giờ nhận phòng dự kiến">
                  <Select
                    defaultValue="Sau 18:00"
                    options={[
                      {
                        label: "Sau 18:00",
                        value: "18",
                      },
                    ]}
                  />
                </Form.Item>

                <Form.Item label="Yêu cầu đặc biệt (không bắt buộc)">
                  <TextArea
                    rows={5}
                    maxLength={300}
                    placeholder="VD: Phòng tầng cao, gần thang máy..."
                    value={specialRequest}
                    onChange={(e) => setSpecialRequest(e.target.value)}
                  />
                </Form.Item>

                <Form.Item label="Phương thức thanh toán" required>
                  <Radio.Group
                    className={styles.paymentTypeGroup}
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                  >
                    <Radio
                      value="ONLINE"
                      className={`${styles.paymentOption} ${paymentType === 'ONLINE' ? styles.paymentOptionActive : ''}`}
                    >
                      <div className={styles.paymentOptionContent}>
                        <div className={styles.paymentOptionTitle}>
                          Thanh toán online
                          <Tag className={styles.holdTag} bordered={false}>
                            Giữ phòng 10 phút
                          </Tag>
                        </div>
                        <div className={styles.paymentOptionDesc}>
                          Đặt cọc ngay để xác nhận phòng. Đơn sẽ tự động hủy nếu
                          không hoàn tất thanh toán trong 10 phút.
                        </div>
                      </div>
                    </Radio>

                    <Radio
                      value="AT_COUNTER"
                      className={`${styles.paymentOption} ${paymentType === 'AT_COUNTER' ? styles.paymentOptionActive : ''}`}
                    >
                      <div className={styles.paymentOptionContent}>
                        <div className={styles.paymentOptionTitle}>
                          Thanh toán tại quầy khi nhận phòng
                        </div>
                        <div className={styles.paymentOptionDesc}>
                          Phòng được giữ đến <strong>18:00 ngày nhận phòng</strong>.
                          Quá giờ chưa thanh toán, phòng sẽ tự động hủy và nhả cho
                          khách khác.
                        </div>
                      </div>
                    </Radio>
                  </Radio.Group>
                </Form.Item>

                <Checkbox defaultChecked>
                  Cập nhật thông tin này vào hồ sơ của tôi
                </Checkbox>

                {!isMobile && (
                  <>
                    <Button
                      type="primary"
                      size="large"
                      block
                      className={styles.paymentBtn}
                      onClick={continuePayment}
                    >
                      {paymentType === 'AT_COUNTER' ? 'Hoàn tất đặt phòng' : 'Tiếp tục thanh toán'}
                      <ArrowRightOutlined />
                    </Button>

                    <div className={styles.security}>
                      <LockOutlined />
                      Thông tin của bạn được bảo mật tuyệt đối
                    </div>
                  </>
                )}
              </Form>
            </Card>
          </Col>

          <Col xs={24} xl={9}>
            <Card className={styles.card}>
              <h2 className={styles.summaryTitle}>
                Tóm tắt đặt phòng
              </h2>

              <img
                src={imageSrc}
                alt=""
                className={styles.roomImage}
              />

              <div className={styles.roomInfo}>
                <h3>{bookingData && bookingData.roomId ? `Phòng ${roomInfo?.code} - ${roomInfo?.name}` : 'Room'}</h3>

                <div className={styles.meta}>
                  <UserOutlined />
                  <span>
                    {bookingData && bookingData.numGuest ? `${bookingData.numGuest} khách` : '1 khách'} · 1 phòng · {nights > 0 ? `${nights} đêm` : '—'}
                  </span>
                </div>
              </div>

              <div className={styles.dateRow}>
                <span>Check-in</span>
                <strong>{bookingData && bookingData.checkIn ? bookingData.checkIn : '—'}</strong>
              </div>

              <div className={styles.dateRow}>
                <span>Check-out</span>
                <strong>{bookingData && bookingData.checkOut ? bookingData.checkOut : '—'}</strong>
              </div>

              {!isMobile && (
                <>
                  <div className={styles.priceRow}>
                    <span>Giá phòng</span>
                    <span>{formatNumber(roomInfo?.price)}đ</span>
                  </div>

                  {/* <div className={styles.priceRow}>
                    <span>Phí dịch vụ</span>
                    <span>{formatNumber(0)}đ</span>
                  </div>

                  <div className={styles.priceRow}>
                    <span>VAT</span>
                    <span>{formatNumber(0)}đ</span>
                  </div> */}
                </>
              )}

              <div className={styles.total}>
                <span>Tổng cộng</span>

                <strong>
                  {formatNumber(totalPrice)}đ
                </strong>
              </div>

              <div className={styles.paymentNote}>
                <CreditCardOutlined className={styles.paymentNoteIcon} />
                <span>
                  {paymentType === 'AT_COUNTER'
                    ? <>Thanh toán <strong>{formatNumber(totalPrice)}đ tại quầy</strong> trước 18:00, ngày {bookingData?.checkIn || '—'}</>
                    : <>Thanh toán <strong>{formatNumber(totalPrice)}đ qua VNPay</strong> ở bước tiếp theo</>}
                </span>
              </div>

              {paymentType === 'AT_COUNTER' && (
                <div className={styles.counterWarning}>
                  <strong className={styles.counterWarningTitle}>
                    Lưu ý quan trọng
                  </strong>

                  <p>
                    Vui lòng thanh toán trước <strong>18:00 ngày {bookingData?.checkIn || '—'}</strong>.
                    Quá giờ, phòng sẽ được tự động hủy và nhả cho khách khác.
                  </p>
                </div>
              )}

              <div className={styles.cancelBox}>
                <strong>
                  Miễn phí huỷ trước 3 ngày
                </strong>

                <p>
                  Bạn có thể huỷ miễn phí trước
                  02/10/2025 23:59
                </p>
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      {isMobile && (
        <div className={styles.mobileFooter}>
          <div>
            <div>Tổng cộng</div>

            <strong>
              {formatNumber(totalPrice)}đ
            </strong>
          </div>

          <Button
            type="primary"
            size="large"
            onClick={continuePayment}
          >
            {paymentType === 'AT_COUNTER' ? 'Hoàn tất đặt phòng' : 'Tiếp tục thanh toán'}
          </Button>
        </div>
      )}
    </div>
  );
}
