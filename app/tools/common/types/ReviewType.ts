export interface ReviewItemType {
    id: string
    bookingId?: string
    roomId?: string
    rating: number
    tags: string[]
    comment: string
    reply?: string | null
    reviewerName: string
    numNight?: number
    createdAt?: string
}

export interface ReviewSummaryType {
    average: number
    total: number
    distribution: {
        star: number
        count: number
    }[]
}

export interface ReviewPageType {
    reviews: ReviewItemType[]
    total: number
    page: number
    size: number
    averageRating: number | null
    distribution: {
        star: number
        count: number
    }[] | null
}

export interface CreateReviewPayloadType {
    bookingId: string
    rating: number
    tags: string[]
    comment: string
}

export interface ReviewResponseCommonType {
    code: number
    message: string
    result: unknown
}
