'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import dayjs from 'dayjs'
import viVN from 'antd/locale/vi_VN'
import 'dayjs/locale/vi'
import { Alert, ConfigProvider, Pagination, Spin } from 'antd'
import { CiLocationOn, CiUser, CiCalendar } from 'react-icons/ci'
import { LiaBathSolid } from 'react-icons/lia'
import { IoHeart, IoHeartOutline } from 'react-icons/io5'
import { HiOutlineArrowsUpDown, HiChevronDown, HiCheck } from 'react-icons/hi2'
import SliderImg from '@/components/RoomItem/SliderImg'
import { bathroom_type, bed_size } from '@/common/ParamsCommon/ParamsCommon'
import { useGetFavoriteRoomsQuery, useRemoveFavoriteRoomMutation } from '@/RTK_Query/FavoriteRooms_Query'
import type { favoriteRoomType } from '@/Services/FavoriteRoomService'
import styles from './page.module.scss'

const PRIMARY = '#5b21b6'

type SortKey = 'default' | 'PRICE_ASC' | 'PRICE_DESC'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default', label: 'Mặc định' },
  { value: 'PRICE_ASC', label: 'Giá từ thấp đến cao' },
  { value: 'PRICE_DESC', label: 'Giá từ cao đến thấp' },
]

function formatPrice(value: number): string {
  return `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`
}

function SortDropdown({ value, onChange }: { value: SortKey; onChange: (next: SortKey) => void }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const current = SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0]

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div className={styles.sortWrap} ref={rootRef}>
      <button
        type='button'
        className={`${styles.sort} ${open ? styles.sortOpen : ''}`}
        aria-haspopup='listbox'
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <HiOutlineArrowsUpDown className={styles.sortIcon} aria-hidden='true' />
        <span className={styles.sortLabel}>Sắp xếp</span>
        <span className={styles.sortValue}>{current?.label}</span>
        <HiChevronDown className={`${styles.sortChevron} ${open ? styles.sortChevronUp : ''}`} aria-hidden='true' />
      </button>
      {open && (
        <div className={styles.sortMenu} role='listbox' aria-label='Tùy chọn sắp xếp'>
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type='button'
              role='option'
              aria-selected={option.value === value}
              className={`${styles.sortItem} ${option.value === value ? styles.sortItemOn : ''}`}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              <span>{option.label}</span>
              {option.value === value && <HiCheck aria-hidden='true' />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function FavCard({ room, disabled, onRemove }: { room: favoriteRoomType; disabled: boolean; onRemove: () => void }) {
  return (
    <div className={styles.card}>
      <div className={styles.img}>
        <div className={styles.roomSlider}>
          <SliderImg data={room.images ?? []} href={`/room-detail/${room.id}`} alt={room.name || 'Ảnh phòng'} />
        </div>
        <button type='button' aria-label='Bỏ yêu thích' className={styles.heart} disabled={disabled} onClick={onRemove}>
          <IoHeart />
        </button>
      </div>
      <div className={styles.cbody}>
        <Link href={`/room-detail/${room.id}`} className={styles.roomName}>{room.name}</Link>
        <div className={styles.pr}>{formatPrice(room.price)} <span>/ đêm</span></div>
        <div className={styles.bed}>{bed_size.find((item) => item.code === room.bed_size)?.name ?? room.bed_size}</div>
        <div className={styles.addr}><CiLocationOn />{room.address}</div>
        <div className={styles.hr} />
        <div className={styles.meta}>
          {room.date_available != null && <span className={styles.mi}><CiCalendar />Có từ {dayjs(room.date_available).format('DD/MM/YYYY')}</span>}
          {room.bathroom_type && <span className={styles.mi}><LiaBathSolid />{bathroom_type.find((item) => item.code === room.bathroom_type)?.name ?? room.bathroom_type}</span>}
          <span className={styles.mi}><CiUser />Tối đa {room.max_guests} khách</span>
        </div>
        <div className={styles.house}><b>Nhà:</b> {room.num_bedroom} phòng ngủ · {room.num_bathroom} phòng tắm</div>
      </div>
    </div>
  )
}

function FavoritesContent() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)
  const [sort, setSort] = useState<SortKey>('default')
  const { data: cachedResult, currentData: listResult, isFetching, error: listError, refetch } = useGetFavoriteRoomsQuery({
    page,
    pageSize,
    sort: sort === 'default' ? undefined : sort,
  })
  const [removeRoom, { isLoading: isRemoving, error: removeError }] = useRemoveFavoriteRoomMutation()

  const rooms = useMemo(() => listResult?.data ?? [], [listResult])
  const total = listResult?.count ?? cachedResult?.count ?? 0

  const handleSortChange = (next: SortKey) => {
    setSort(next)
    setPage(1)
  }

  const handleRemove = (id: string) => {
    const wasLastOnPage = rooms.length === 1 && page >= Math.ceil(total / pageSize)
    removeRoom({ room_id: id })
      .unwrap()
      .then(() => {
        if (wasLastOnPage && page > 1) setPage(page - 1)
      })
      .catch(() => {
        // lỗi đã hiển thị qua removeError
      })
  }

  const listErrorMessage = listError
    ? 'status' in listError && listError.status === 401
      ? 'Vui lòng đăng nhập để xem danh sách phòng đã thích.'
      : 'Không thể tải danh sách phòng đã thích. Vui lòng thử lại.'
    : ''
  const removeFailed = Boolean(removeError)
  const showEmpty = !isFetching && !listErrorMessage && rooms.length === 0

  return (
    <main className={styles.page}>
      <div className={styles.body}>
        <div className={styles.toolbar}>
          <div>
            <h2 className={styles.pageTitle}>Phòng đã thích</h2>
            <div className={styles.sub}>
              {total > 0 ? `${total} chỗ nghỉ đã lưu · Cập nhật ${dayjs().format('DD/MM/YYYY')}` : 'Danh sách trống'}
            </div>
          </div>
          {total > 0 && (
            <div className={styles.toolbarRight}>
              <SortDropdown value={sort} onChange={handleSortChange} />
            </div>
          )}
        </div>

        {listErrorMessage && (
          <Alert
            className={styles.favAlert}
            type='error'
            showIcon
            title={listErrorMessage}
            action={<button type='button' onClick={() => void refetch()} disabled={isFetching}>Thử lại</button>}
          />
        )}
        {removeFailed && (
          <Alert className={styles.favAlert} type='error' showIcon title='Không thể bỏ yêu thích phòng này. Vui lòng thử lại.' />
        )}

        {showEmpty ? (
          <div className={styles.emptyWrap}>
            <div className={styles.bigHeart}><IoHeartOutline aria-hidden='true' /></div>
            <h3>Chưa có phòng nào được lưu</h3>
            <p>Nhấn vào biểu tượng trái tim ở góc ảnh phòng để lưu lại những chỗ nghỉ bạn thích. Danh sách của bạn sẽ xuất hiện tại đây.</p>
            <Link href='/search' className={styles.cta}>Khám phá chỗ nghỉ</Link>
          </div>
        ) : (
          <>
            {rooms.length > 0 && (
              <div className={styles.mChips} role='tablist' aria-label='Sắp xếp'>
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type='button'
                    aria-pressed={sort === option.value}
                    className={`${styles.mChip} ${sort === option.value ? styles.mChipOn : ''}`}
                    onClick={() => handleSortChange(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}

            {isFetching && rooms.length === 0 ? (
              <div className={styles.loading} role='status'><Spin /><p>Đang tải danh sách phòng...</p></div>
            ) : (
              <div className={styles.grid} aria-busy={isFetching}>
                {rooms.map((room) => (
                  <FavCard key={room.id} room={room} disabled={isRemoving} onRemove={() => handleRemove(room.id)} />
                ))}
              </div>
            )}

            {total > 0 && (
              <ConfigProvider locale={viVN} theme={{ token: { colorPrimary: PRIMARY, borderRadius: 10 } }}>
                <div className={styles.pageNav}>
                  <Pagination
                    current={page}
                    pageSize={pageSize}
                    total={total}
                    showSizeChanger
                    pageSizeOptions={[12, 24, 48]}
                    disabled={isFetching}
                    showTotal={(totalCount) => `Tổng ${totalCount} chỗ nghỉ`}
                    onChange={(nextPage, nextSize) => {
                      setPage(nextSize === pageSize ? nextPage : 1)
                      setPageSize(nextSize)
                    }}
                  />
                </div>
              </ConfigProvider>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default function Page() {
  return <FavoritesContent />
}
