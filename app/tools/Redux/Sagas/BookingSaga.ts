import { all, put, call, takeEvery } from 'redux-saga/effects'
import { createBooking, getBooking, getBookingHistory } from '../Actions/BookingAction'
import { Service } from '@/Services/BookingServices'
import { setBookingDetail, setBookingHistory } from '../slices/BookingSlice'
import { getRefreshToken } from '../Actions/TokenAction'
import { handleError, isBookingExpiredError, saveLocalStorage } from '@/common/FunctionCommon/FunctionCommon'
import { Notification } from '@/common/FunctionCommon/Notification'
import { clearAuthen } from '../Actions/TokenAction'
import { BOOKING_CODE_IN_LOCALSTORAGE } from '@/common/ParamsCommon/ParamsCommon'

const BOOKING_SESSION_KEY = 'BOOKING'

function updateBookingSessionStorage(patch: Record<string, unknown>): void {
    if (typeof window === 'undefined') return
    try {
        const raw = window.sessionStorage.getItem(BOOKING_SESSION_KEY)
        const booking = raw ? JSON.parse(raw) : {}
        window.sessionStorage.setItem(BOOKING_SESSION_KEY, JSON.stringify({ ...booking, ...patch }))
    } catch (e) {
        // ignore parse/storage errors
    }
}

function navigateAfterBookingExpired(navigate: ((path: string) => void) | undefined, roomId?: string): void {
    Notification.openNotificationError("Đơn đặt phòng đã hết hạn, vui lòng đặt lại")
    if (navigate) navigate(roomId ? `/room-detail/${roomId}` : '/')
}

function* handleCreateBookingApi(action: any): Generator<any, void, unknown> {
    const { data, navigate } = action.payload
    // let { dataAboutMe, formDataFile, oldFile, isCallUploadApi } = data
    // yield put(setLoadingAboutMe(true))
    try {
        const res: any = yield call(Service.reservations, data)
        if (res.data.code === 200) {
            const bookingId = res.data.result.booking_id
            const paymentType: string = res.data.result.payment_type || 'ONLINE'
            saveLocalStorage(BOOKING_CODE_IN_LOCALSTORAGE, res.data.result.booking_code)
            updateBookingSessionStorage({
                payment_type: paymentType,
                payment_due_at: res.data.result.payment_due_at
            })
            const targetPath = paymentType === 'AT_COUNTER'
                ? `/payment-result/${bookingId}`
                : `/payment/${bookingId}`
            if (navigate) navigate(targetPath)
        }

        // yield put(setLoadingAboutMe(false))
    } catch (error: any) {
        if (isBookingExpiredError(error)) {
            navigateAfterBookingExpired(navigate, data?.roomId)
        } else if (error?.response?.data?.code === 1008 && error?.response?.status === 400) {
            Notification.openNotificationError("Phòng này không còn trống để đặt")
        } else {

        }
        // const payloadError = {
        //     error: error,
        //     functionDispatch: setAboutMeInfo,
        //     actionPayload: action.payload,
        //     dispatchLoading: setLoadingAboutMe
        // }
        // yield* handleEror(payloadError)
    }
}

function* handleGetBookingApi(action: any): Generator<any, void, unknown> {
    const { bookingId } = action.payload

    try {
        const res: any = yield call(Service.getBooking, bookingId)
        if (res.data.code === 200) {
            yield put(setBookingDetail(res.data.result))
        }
    } catch (error) {
        console.error('Failed to get booking detail:', error)
    }
}

function* handleGetBookingHistoryApi(action: any): Generator<any, void, unknown> {
    const { status } = action.payload

    try {
        const res: any = yield call(Service.getBookingHistory, { status })
        if (res.data.code === 200) {
            yield put(setBookingHistory({ status, data: res.data.result.data }))
        }
    } catch (error) {
        console.error('Failed to get booking history:', error)
        yield put(setBookingHistory({ status, data: [] }))
    }
}

function* handleEror(payloadError: any) {
    // const { error, functionDispatch, actionPayload, dispatchLoading } = payloadError
    // const isErrorAuthen = handleError(error)
    // if (isErrorAuthen) {
    //     const payloadSendRefreshToken = {
    //         functionDispatch,
    //         actionPayload,
    //         dispatchLoading
    //     }
    //     yield put(getRefreshToken(payloadSendRefreshToken))
    // }else{
    //     yield put(setLoadingAboutMe(false))
    // }
}

function* createBookingSaga() {
    yield takeEvery(createBooking, handleCreateBookingApi)
}

function* getBookingSaga() {
    yield takeEvery(getBooking, handleGetBookingApi)
}

function* getBookingHistorySaga() {
    yield takeEvery(getBookingHistory, handleGetBookingHistoryApi)
}


export function* bookingSagaList() {
    yield all([
        createBookingSaga(),
        getBookingSaga(),
        getBookingHistorySaga()
    ])
}
