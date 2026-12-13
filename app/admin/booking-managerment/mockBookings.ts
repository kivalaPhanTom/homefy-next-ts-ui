import demoRoom2 from '@/assets/demo-room2.jpg'
import demoRoom3 from '@/assets/demo-room3.jpg'
import emptyImage from '@/assets/empty.webp'
import type { PaymentType } from '@/tools/common/types/BookingType'

export type AdminBookingStatus = 'PENDING' | 'PAID' | 'CANCELLED'

export interface AdminBookingItem {
  bookingId: string
  bookingCode: string
  guestName: string
  phone: string
  email: string
  roomName: string
  address: string
  checkIn: string
  checkOut: string
  numGuest: number
  numNight: number
  totalPrice: number
  paymentType: PaymentType
  status: AdminBookingStatus
  createdAt: string
  paymentDueAt?: string
  cancelReason?: string
  image: string
}

export const MOCK_BOOKINGS: AdminBookingItem[] = [
  {
    bookingId: '1',
    bookingCode: 'BK-241213-001',
    guestName: 'Nguyễn Văn An',
    phone: '0901 234 567',
    email: 'nguyenvanan@gmail.com',
    roomName: 'Deluxe Double – Tầng 3',
    address: '25 Bùi Viện, Quận 1, TP. Hồ Chí Minh',
    checkIn: '13/12/2026',
    checkOut: '14/12/2026',
    numGuest: 2,
    numNight: 1,
    totalPrice: 1250000,
    paymentType: 'AT_COUNTER',
    status: 'PENDING',
    createdAt: '12/12/2026 20:45',
    paymentDueAt: 'Trước 18:00 hôm nay',
    image: demoRoom2.src,
  },
  {
    bookingId: '2',
    bookingCode: 'BK-241213-002',
    guestName: 'Trần Thị Bích',
    phone: '0938 555 102',
    email: 'tranthibich@gmail.com',
    roomName: 'Family Suite – Tầng 5',
    address: '88 Trần Hưng Đạo, Quận 1, TP. Hồ Chí Minh',
    checkIn: '13/12/2026',
    checkOut: '15/12/2026',
    numGuest: 4,
    numNight: 2,
    totalPrice: 2400000,
    paymentType: 'AT_COUNTER',
    status: 'PENDING',
    createdAt: '12/12/2026 21:30',
    paymentDueAt: 'Trước 18:00 hôm nay',
    image: demoRoom3.src,
  },
  {
    bookingId: '3',
    bookingCode: 'BK-241212-009',
    guestName: 'Lê Hoàng Nam',
    phone: '0977 468 230',
    email: 'lehoangnam@gmail.com',
    roomName: 'Standard Single – Tầng 2',
    address: '12 Nguyễn Trãi, Quận 5, TP. Hồ Chí Minh',
    checkIn: '13/12/2026',
    checkOut: '14/12/2026',
    numGuest: 1,
    numNight: 1,
    totalPrice: 850000,
    paymentType: 'AT_COUNTER',
    status: 'PENDING',
    createdAt: '11/12/2026 15:12',
    paymentDueAt: 'Trước 18:00 hôm nay',
    image: emptyImage.src,
  },
  {
    bookingId: '4',
    bookingCode: 'BK-241213-003',
    guestName: 'Bùi Gia Huy',
    phone: '0908 777 641',
    email: 'buigiahuy@gmail.com',
    roomName: 'Master Suite – Tầng 6',
    address: '101 Lê Lợi, Quận 1, TP. Hồ Chí Minh',
    checkIn: '14/12/2026',
    checkOut: '16/12/2026',
    numGuest: 2,
    numNight: 2,
    totalPrice: 3200000,
    paymentType: 'ONLINE',
    status: 'PENDING',
    createdAt: '13/12/2026 08:02',
    image: demoRoom2.src,
  },
  {
    bookingId: '5',
    bookingCode: 'BK-241212-005',
    guestName: 'Phạm Minh Tuấn',
    phone: '0902 845 119',
    email: 'phamminhtuan@gmail.com',
    roomName: 'Deluxe Double – Tầng 3',
    address: '25 Bùi Viện, Quận 1, TP. Hồ Chí Minh',
    checkIn: '13/12/2026',
    checkOut: '14/12/2026',
    numGuest: 2,
    numNight: 1,
    totalPrice: 1250000,
    paymentType: 'AT_COUNTER',
    status: 'PAID',
    createdAt: '11/12/2026 10:20',
    image: demoRoom3.src,
  },
  {
    bookingId: '6',
    bookingCode: 'BK-241211-004',
    guestName: 'Vũ Thị Hồng',
    phone: '0356 902 418',
    email: 'vuthihong@gmail.com',
    roomName: 'Family Suite – Tầng 5',
    address: '88 Trần Hưng Đạo, Quận 1, TP. Hồ Chí Minh',
    checkIn: '13/12/2026',
    checkOut: '15/12/2026',
    numGuest: 3,
    numNight: 2,
    totalPrice: 2400000,
    paymentType: 'ONLINE',
    status: 'PAID',
    createdAt: '10/12/2026 14:33',
    image: demoRoom2.src,
  },
  {
    bookingId: '7',
    bookingCode: 'BK-241210-006',
    guestName: 'Đặng Quốc Bảo',
    phone: '0945 331 720',
    email: 'dangquocbao@gmail.com',
    roomName: 'Standard Single – Tầng 2',
    address: '12 Nguyễn Trãi, Quận 5, TP. Hồ Chí Minh',
    checkIn: '12/12/2026',
    checkOut: '13/12/2026',
    numGuest: 1,
    numNight: 1,
    totalPrice: 850000,
    paymentType: 'ONLINE',
    status: 'PAID',
    createdAt: '09/12/2026 19:05',
    image: emptyImage.src,
  },
  {
    bookingId: '8',
    bookingCode: 'BK-241211-008',
    guestName: 'Hoàng Thị Lan',
    phone: '0987 654 321',
    email: 'hoangthilan@gmail.com',
    roomName: 'Deluxe Double – Tầng 4',
    address: '25 Bùi Viện, Quận 1, TP. Hồ Chí Minh',
    checkIn: '12/12/2026',
    checkOut: '13/12/2026',
    numGuest: 2,
    numNight: 1,
    totalPrice: 1250000,
    paymentType: 'AT_COUNTER',
    status: 'CANCELLED',
    createdAt: '10/12/2026 09:48',
    cancelReason: 'Khách không đến nhận phòng',
    image: demoRoom3.src,
  },
]
