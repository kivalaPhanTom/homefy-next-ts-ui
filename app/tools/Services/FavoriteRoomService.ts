import { homefyInstanceGet } from './configAxios'

export interface favoriteRoomImageType {
    id: string
    path: string
    roomId: string
}

export interface favoriteRoomType {
    id: string
    code: string
    name: string
    address: string
    price: number
    date_available: number | null
    num_bedroom: number
    num_bathroom: number
    bathroom_type: string
    bed_size: string
    description: string
    lat: number | null
    lon: number | null
    max_guests: number
    furnitures: string[]
    images: favoriteRoomImageType[]
    hasLike: boolean
}

export interface FavoriteRoomsRequest {
    page: number
    pageSize: number
    sort?: 'PRICE_ASC' | 'PRICE_DESC'
}

export interface FavoriteRoomsResult {
    data: favoriteRoomType[]
    count: number
}

interface FavoriteRoomsResponse {
    code: number
    message: string
    result: FavoriteRoomsResult
}

export async function getFavoriteRooms(request: FavoriteRoomsRequest) {
    let url = `room/favorite/rooms?page=${request.page}&size=${request.pageSize}`
    if (request.sort) {
        url += `&sort=${request.sort}`
    }
    const { data } = await homefyInstanceGet.get<FavoriteRoomsResponse>(url)
    if (!Array.isArray(data.result?.data) || !Number.isFinite(data.result?.count) || data.result.count < 0) {
        throw new Error('Invalid favorite rooms response')
    }
    return data.result
}
