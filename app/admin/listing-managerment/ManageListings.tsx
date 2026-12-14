'use client'
import { useState, useEffect, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { useSelector, useDispatch } from 'react-redux'

import ProductListingItem from '@/components/ProductListingItem/ProductListingItem'
import CreateListingButton from './CreateListingButton'
import styles from './ManageListings.module.scss'
import { handleCheckUserTokenExits } from '@/common/FunctionCommon/FunctionCommonForClientComponent'
import { setOpenPopupSignIn } from '@/Redux/slices/SignInSlice'
import { getListings } from '@/Redux/Actions/ListingManagementAction'
import LoadmoreBtn from '@/components/LoadmoreBtn/LoadmoreBtn'
import { setOpenDeleteListing } from '@/Redux/slices/ListingManagementSlice'
import DeletePopup from '@/components/DeletePopup/DeletePopup'
import { deleteListing } from '@/Redux/Actions/ListingManagementAction'
import { handleErrorRTKQuery } from '@/common/FunctionCommon/FunctionCommon'
import { setLoading } from '@/Redux/slices/LoadingSlice'
import { useLazyGetRoomsQuery } from '@/RTK_Query/GetRooms_Query'
import { setListings } from '@/Redux/slices/ListingManagementSlice'
import Loading from '@/app/tools/components/Loading/Loading'
import { DEFAULT_LIMIT, DEFAULT_OFFSET, PAGE_INDEX } from '@/common/ParamsCommon/ParamsCommon'
import type { RootState } from '@/Redux/store';
import { roomObjectType, deleteListingPayloadType } from '@/common/types/RoomTypes'

interface ManageListingsType {
    limit: number,
    offset: number,
    pageIndex: number,
}
interface filterDataType {
    currentPage: number,
    pageIndexParams: number,
    isReset: boolean,
    listRoom: any,
    total: number,
}
interface filterDataQueryType {
    currentPage: number,
    pageSize: number,
    search?: string
}

const subscribeTokenChange = () => () => {}

function ManageListings(props: ManageListingsType) {
    const dispatch = useDispatch()
    const hasToken = useSyncExternalStore(
        subscribeTokenChange,
        handleCheckUserTokenExits,
        () => null
    )
    const [itemDeleted, setItemDeleted] = useState<roomObjectType | null>(null)
    const [countLoading, setLoadingState] = useState(0)
    const [isFirstLoading, setIsFirstLoading] = useState(false)
    const { isLogin } = useSelector((state: RootState) => state.signInSlice)
    const { listings, isShowBtnLoadmore, isOpenDeleteListing } = useSelector((state: RootState) => state.listingManagementSlice)
    const { isLoading } = useSelector((state: RootState) => state.loadingSlice)
    const [isLoadingMoreBtn, setLoadingMoreBtn] = useState(false)
    // const queryString = renderQueryString()
    const { limit, offset, pageIndex } = props
    // const limit = Number(queryString.limit) || DEFAULT_LIMIT
    // const offset = Number(queryString.offset) || DEFAULT_OFFSET
    // const pageIndex = Number(queryString.pageIndex) || PAGE_INDEX
    // console.log('queryString.offset:', queryString.offset)
    const { push } = useRouter()
    const [isReset, setIsRest] = useState(false)
    const [currentPage, setCurrentPage] = useState(pageIndex)
    const [searchValue, setSearchValue] = useState('')
    const [trigger, result] = useLazyGetRoomsQuery()
    const { data, isFetching, error } = result
    // useEffect(() => {

    // }, [countLoading])
    useEffect(() => {
        if (handleCheckUserTokenExits()) {
            handleTriggerQueryData(true)
        } else {
            dispatch(setOpenPopupSignIn(true))
        }
        return () => {
            setIsRest(true)
            dispatch(setListings([]))
        }
    }, [isLogin])

    useEffect(() => {
        return () => {
            setLoadingState(0)
            setLoadingMoreBtn(false)
            setIsFirstLoading(false)
        }
    }, [])

    useEffect(() => {
        if (data && !error) {
            console.log('dataxxx:', data)
            const listRoom:any = data.result.data
            const total:any = data.result.count
            let filterData: filterDataType = {
                // limitParams: limit,
                currentPage: 0,
                pageIndexParams: pageIndex,
                isReset: isReset,
                listRoom,
                total
            }
            if (isReset) { //TH lần đầu tiên mới vào trang
                // let newLimit = limit
                // if (offset > 0) {
                //     try {
                //         newLimit = Number(offset) * Number(pageIndex)
                //     } catch (error) {
                //         //
                //     }
                // }
                // filterData.limitParams = newLimit
                // filterData.offsetParams = DEFAULT_OFFSET
                filterData.currentPage = 1
            } else { //TH có bấm nút loadmore để lấy dữ liệu
                setIsRest(false)
                filterData.isReset = false
            }
            console.log('YYYYYY:', filterData)
            updateDataToStore(filterData)
        }
    }, [JSON.stringify(data)])

    useEffect(() => {
        if (isFetching) {
            dispatch(setLoading(true))
            setIsFirstLoading(true)
        } else {
            dispatch(setLoading(false))
            setLoadingMoreBtn(false)
        }
        if (isFirstLoading && !isFetching) {
            setLoadingState(prev => prev + 1)
        }
    }, [isFetching])

    useEffect(() => {
        // if (error) {
        //     const lang = {}
        //     const isShowError = true
        //     const refetch = handleTriggerQueryData(false)
        //     handleErrorRTKQuery(data, error, refetch, isShowError, lang)
        // }
    }, [error])

    const handleLoadMore = (): void => {
        setIsRest(false)
        setLoadingMoreBtn(true)
        const newPageIndex = currentPage + 1
        setCurrentPage(newPageIndex)
        let filterData: filterDataQueryType = {
            currentPage: newPageIndex,
            pageSize: limit,
        }
        queryToCallAPi(filterData, true)
        // push(`?limit=${limit}&&offset=${offset + limit}&&pageIndex=${newPageIndex}`, { scroll: false })
    }

    const handleTriggerQueryData = (isCache: boolean): void => {
        setIsRest(true)
        setCurrentPage(pageIndex)
        let filterData: filterDataQueryType = {
            currentPage: 1,
            pageSize: DEFAULT_LIMIT
            // limitParams: limit,
            // offsetParams: DEFAULT_OFFSET,
        }
        if (offset !== DEFAULT_OFFSET) {
            // try {
            //     filterData.limitParams = Number(offset) * Number(pageIndex)
            // } catch (error) {
            //     console.log(error)
            // }
        }
        queryToCallAPi(filterData, isCache)
    }

    const queryToCallAPi = (filterData: filterDataQueryType, isCache: boolean) => { //dangcode
        // const { limitParams, offsetParams } = filterData
        const { currentPage, pageSize, search } = filterData

        let payloadFilter: filterDataQueryType = {
            currentPage,
            pageSize,
        }
        if (search) {
            payloadFilter.search = search
        }
        console.log('payloadFilter:', payloadFilter)
        trigger({ data: payloadFilter }, isCache)
    }

    const handleSearch = (): void => {
        setIsRest(true)
        setCurrentPage(pageIndex)
        setLoadingMoreBtn(false)
        const filterData: filterDataQueryType = {
            currentPage: 1,
            pageSize: DEFAULT_LIMIT,
            search: searchValue.trim()
        }
        queryToCallAPi(filterData, false)
    }

    const updateDataToStore = (filterData: filterDataType): void => {
        // const { limitParams, offsetParams, pageIndexParams, isReset, listRoom = [], total = 0 } = filterData
        const { currentPage, pageIndexParams, isReset, listRoom = [], total = 0 } = filterData
        let payloadFilter = {
            // offset: offsetParams,
            // limit: limitParams,
            currentPage: currentPage,
            pageIndex: pageIndexParams,
        }

        const payload = {
            data: payloadFilter,
            listRoom,
            total,
            isReset,
            language: ''
        }
        dispatch(getListings(payload))
    }
    const handleSetOpenConfirmDelete = (value: boolean): void => {
        dispatch(setOpenDeleteListing(value))
        if (!value) {
            setItemDeleted(null)
        }
    }

    const handleConfirmDelete = (): void => {
        if (itemDeleted?.id) {
            const payload: deleteListingPayloadType = {
                data: itemDeleted.id,
                language: '',
                callRTKquery: () => { handleTriggerQueryData(false) }
            }
            dispatch(deleteListing(payload))
        }
    }

    return (
        <div className={styles['manageListings']}>
            <div className={styles['manageListingsContainer']}>
                <p className={styles['titlePage']}>DANH SÁCH PHÒNG</p>
                <div className={styles['searchBar']}>
                    <input
                        type='text'
                        className={styles['searchInput']}
                        placeholder='Tìm kiếm tin đăng...'
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleSearch()
                            }
                        }}
                    />
                    <button
                        type='button'
                        className={styles['searchBtn']}
                        onClick={handleSearch}
                    >
                        Tìm kiếm
                    </button>
                </div>
                <div className={styles['list']}>
                    <div className={styles['listContainer'] + ' ' + styles[listings.length > 1 ? '' : 'emptyContainer']}>
                        <>
                            {
                                hasToken === null ? null : hasToken ? (
                                    <>
                                        <div className={styles['item'] + ' ' + styles[listings.length > 1 ? 'flexQuantityLarge1' : '']}>
                                            <CreateListingButton />
                                        </div>
                                        {
                                            listings.map((el, index) => (
                                                <div key={index} className={styles['item'] + ' ' + styles[listings.length > 1 ? 'flexQuantityLarge1' : '']}>
                                                    <ProductListingItem
                                                        data={el}
                                                        handleSetOpenConfirmDelete={handleSetOpenConfirmDelete}
                                                        setItemDeleted={setItemDeleted}
                                                    />
                                                </div>
                                            ))
                                        }
                                        {
                                            isShowBtnLoadmore && listings.length > 0 ?
                                                <LoadmoreBtn handleLoadMore={handleLoadMore} isLoading={isLoadingMoreBtn} text='Xem thêm' />
                                                : ''
                                        }
                                    </>
                                ) : (
                                    <p className={styles['emptyData']}>Không có dữ liệu</p>
                                )
                            }
                        </>
                    </div>
                </div>
            </div>
            <DeletePopup
                isOpen={isOpenDeleteListing}
                title={'Bạn có muốn xóa phòng này không ?'}
                subtitle=''
                setOpenPopup={handleSetOpenConfirmDelete}
                handleOk={handleConfirmDelete}
                isLoading={isLoading}
                textOk='Xóa'
                textCancel='Hủy'
            />
            {countLoading === 0 && isLoading ? <Loading /> : <></>}
        </div>
    )
}

export default ManageListings
