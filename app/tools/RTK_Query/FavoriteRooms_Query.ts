import { isAxiosError } from 'axios'
import { getRoomsApi } from './GetRooms_Query'
import { CACHE_TIME } from '@/common/ParamsCommon/ParamsCommon'
import { getFavoriteRooms, type FavoriteRoomsRequest, type FavoriteRoomsResult } from '@/Services/FavoriteRoomService'
import { Service } from '@/Services/UserServices'
import type { likeActionType } from '@/common/types/RoomTypes'

function toApiError(error: unknown) {
    return {
        status: isAxiosError(error) ? error.response?.status ?? 500 : 500,
        data: isAxiosError(error) ? error.response?.data ?? error.message : 'Invalid favorite rooms response',
    }
}

export const favoriteRoomsApi = getRoomsApi.injectEndpoints({
    endpoints: (builder) => ({
        getFavoriteRooms: builder.query<FavoriteRoomsResult, FavoriteRoomsRequest>({
            queryFn: async (request) => {
                try {
                    return { data: await getFavoriteRooms(request) }
                } catch (error) {
                    return { error: toApiError(error) }
                }
            },
            keepUnusedDataFor: CACHE_TIME,
            providesTags: [{ type: 'favouriteRoomsListApi', id: 'FAVOURITE_ROOMS_LIST' }],
        }),
        removeFavoriteRoom: builder.mutation<unknown, likeActionType>({
            queryFn: async (payload) => {
                try {
                    const res = await Service.userRemoveLikeApi(payload)
                    return { data: res.data }
                } catch (error) {
                    return { error: toApiError(error) }
                }
            },
            invalidatesTags: (result, error) => (error ? [] : [{ type: 'favouriteRoomsListApi', id: 'FAVOURITE_ROOMS_LIST' }]),
        }),
    }),
})

export const { useGetFavoriteRoomsQuery, useRemoveFavoriteRoomMutation } = favoriteRoomsApi
