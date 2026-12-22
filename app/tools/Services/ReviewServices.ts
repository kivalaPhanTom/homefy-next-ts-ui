import { homefyInstance, homefyInstanceGet, homefyInstancePut } from './configAxios'
import type {
    CreateReviewPayloadType,
    ReviewItemType,
    ReviewPageType,
} from '@/tools/common/types/ReviewType'
import dayjs from 'dayjs'

export const Service = {
    createReview,
    getRoomReviews,
    replyReview,
    getReviewedBookings,
}

export const servicePattern = {
    review: 'room/review',
    reviewByBookings: 'room/review/by-bookings',
}

function createReview(roomId: string, data: CreateReviewPayloadType) {
    return homefyInstance.post(
        `${servicePattern.review}/${encodeURIComponent(roomId)}`,
        data
    )
}

function getRoomReviews(roomId: string, page: number, size: number, signal?: AbortSignal) {
    return homefyInstanceGet(
        `${servicePattern.review}/${encodeURIComponent(roomId)}?page=${page}&size=${size}`,
        { signal }
    )
}

function replyReview(reviewId: string, reply: string) {
    return homefyInstancePut.put(
        `${servicePattern.review}/${encodeURIComponent(reviewId)}/reply`,
        { reply }
    )
}

function getReviewedBookings(bookingIds: string[], signal?: AbortSignal) {
    const ids = bookingIds.map((id) => encodeURIComponent(id)).join(',')
    return homefyInstanceGet(`${servicePattern.reviewByBookings}?ids=${ids}`, { signal })
}

function pickArray(value: unknown): unknown[] {
    if (Array.isArray(value)) return value
    if (value && typeof value === 'object') {
        const record = value as Record<string, unknown>
        for (const key of ['data', 'content', 'items', 'reviews', 'list']) {
            if (Array.isArray(record[key])) return record[key] as unknown[]
        }
    }
    return []
}

export function getErrorMessage(error: unknown, fallback: string): string {
    const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message
    return message || fallback
}

export function normalizeReviewPage(response: unknown, page: number, size: number): ReviewPageType {
    const result = (response as { data?: { result?: unknown; data?: unknown } })?.data
    const source = result?.result ?? result?.data ?? result
    if (Array.isArray(source)) {
        const reviews = source.map((raw) => normalizeReview(raw))
        return { reviews, total: reviews.length, page, size, averageRating: null, distribution: null }
    }
    const record = (source ?? {}) as Record<string, unknown>
    const rawReviews = pickArray(record)
    const total =
        asNumber(record.totalReviews) ??
        asNumber(record.total) ??
        asNumber(record.totalElements) ??
        asNumber(record.count) ??
        rawReviews.length
    return {
        reviews: rawReviews.map((raw) => normalizeReview(raw)),
        total,
        page,
        size,
        averageRating: asNumber(record.averageRating) ?? null,
        distribution: normalizeDistribution(record.distribution),
    }
}

function normalizeDistribution(value: unknown): { star: number; count: number }[] | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    const entries = Object.entries(value as Record<string, unknown>)
    if (entries.length === 0) return null
    return entries
        .map(([key, count]) => ({ star: Number(key), count: asNumber(count) ?? 0 }))
        .filter((item) => Number.isFinite(item.star))
        .sort((a, b) => b.star - a.star)
}

function asString(value: unknown): string | undefined {
    if (value == null) return undefined
    return typeof value === 'string' ? value : String(value)
}

function asNumber(value: unknown): number | undefined {
    if (typeof value === 'number') return value
    if (typeof value === 'string' && value.trim() !== '' && !isNaN(Number(value))) return Number(value)
    return undefined
}

function normalizeReview(raw: unknown): ReviewItemType {
    const record = (raw ?? {}) as Record<string, unknown>
    const user = (record.user ?? record.reviewer ?? record.customer ?? record.userDto ?? {}) as Record<string, unknown>
    const firstName = asString(record.firstName) ?? asString(user.firstName)
    const lastName = asString(record.lastName) ?? asString(user.lastName)
    const joinedName = [firstName, lastName]
        .filter((value) => typeof value === 'string' && value)
        .join(' ')
        .trim()
    const reviewerName =
        asString(record.reviewerName) ??
        asString(record.userName) ??
        (joinedName || null) ??
        asString(record.username) ??
        asString(user.fullName) ??
        asString(user.full_name) ??
        asString(user.name) ??
        asString(user.username) ??
        asString(record.createdBy) ??
        'Khách ẩn danh'
    const createdAtRaw = record.createdAt ?? record.createdDate ?? record.created_date ?? record.reviewDate ?? record.createDate
    const tags = Array.isArray(record.tags) ? record.tags : []
    return {
        id: String(record.id ?? record.reviewId ?? ''),
        bookingId: asString(record.bookingId ?? record.booking_id),
        roomId: asString(record.roomId ?? record.room_id),
        rating: asNumber(record.rating) ?? 0,
        tags: tags.map((tag) => asString(tag) ?? '').filter(Boolean),
        comment: asString(record.comment) ?? '',
        reply: asString(record.reply ?? record.hostReply) ?? null,
        reviewerName: reviewerName || 'Khách ẩn danh',
        numNight: asNumber(record.numNight ?? record.num_night ?? record.nights),
        createdAt: asString(createdAtRaw),
    }
}

export function formatReviewDate(createdAt?: string): string {
    if (!createdAt) return ''
    const parsed = dayjs(createdAt)
    return parsed.isValid() ? parsed.format('MM/YYYY') : createdAt
}

export function normalizeReviewedBookingIds(response: unknown): string[] {
    const result = (response as { data?: { result?: unknown; data?: unknown } })?.data
    const source = result?.result ?? result?.data ?? result
    let rawList: unknown = source
    if (source && typeof source === 'object' && !Array.isArray(source)) {
        const record = source as Record<string, unknown>
        rawList = record.reviewedBookingIds ?? record.ids ?? record.bookingIds ?? pickArray(record)
    }
    const list = pickArray(rawList)
    return list
        .map((item) => {
            if (typeof item === 'string') return item
            const record = (item ?? {}) as Record<string, unknown>
            return asString(record.bookingId ?? record.booking_id ?? record.id)
        })
        .filter((id): id is string => Boolean(id))
}
