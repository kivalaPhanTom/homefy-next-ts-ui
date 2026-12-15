import Link from 'next/link'
import styles from './RoomItem.module.scss'
import { CiLocationOn } from "react-icons/ci";
import { CiCalendar } from "react-icons/ci";
import { LiaBathSolid } from "react-icons/lia";
import { CiUser } from "react-icons/ci";
import { IoBedOutline } from "react-icons/io5";
import SliderImg from '@/app/tools/components/RoomItem/SliderImg';
import { formatNumber, renderTextDayMonthValue } from '@/common/FunctionCommon/FunctionCommon'
import { bathroom_type, bed_size } from '@/common/ParamsCommon/ParamsCommon'

function renderBedSizeName(code: string): string {
    let result = ''
    for (let i = 0; i < bed_size.length; i++) {
        if (code === bed_size[i].code) {
            result = bed_size[i].name
            break
        }
    }
    return result
}

function renderBathroomTypeName(code: string): string {
    let result = ''
    for (let i = 0; i < bathroom_type.length; i++) {
        if (code === bathroom_type[i].code) {
            result = bathroom_type[i].name
            break
        }
    }
    return result
}
interface imageObj {
    id: string;
    path: string;
}
interface dataDetail {
    id: string;
    code: string;
    address: string;
    bed_size: string;
    bathroom_type: string;
    date_available: string;
    images: imageObj[];
    num_bathroom: number;
    num_bedroom: number;
    price: number;
    max_guests: number;
}
interface RoomItemProps {
    data: dataDetail;
}
const RoomItem = (props: RoomItemProps) => {
    const { data } = props

    return (
        <div className={styles['main']}>

            <div className={styles['container']}>
                <div className={styles['showImg']}>
                    <div className={styles['slice']}>
                        <SliderImg
                            data={data.images ? data.images : []}
                        />
                    </div>
                    <Link href={`/room-detail/${data.id}`} className={styles['linkRoomImg']}>

                    </Link>
                    <div className={styles['type']}>
                        <Link href={`/room-detail/${data.id}`} className={styles['linkRoom']}>
                            <div className={styles['typeBtn']}>
                                <p>{data.code}</p>
                            </div>
                        </Link>

                    </div>
                </div>
                <div className={styles['detail']}>
                    <div>
                        <Link href={`/room-detail/${data.id}`} className={styles['roomElement']}>
                            <div className={styles['first']}>
                                <p><span className={styles['price']}>{formatNumber(data.price)}đ</span> / <span className={styles['price']}>đêm</span></p>
                                <p className={styles['typeRoom']}>{data.bed_size ? renderBedSizeName(data.bed_size) : ''}</p>
                                <div className={styles['divAddress']}>
                                    <CiLocationOn className={styles['locationIcon']} />
                                    <p>{data.address}</p>
                                </div>
                            </div>
                            <div className={styles['line']}></div>
                            <div className={styles['second']}>
                                <div className={styles['flexItem']}>
                                    <CiCalendar className={styles['iconItem']} />
                                    <p className={styles['itemLabel']}>{data.date_available ? <>Có từ <span>{renderTextDayMonthValue(data.date_available)}</span></> : 'Chưa khả dụng'}  </p>
                                </div>
                                {data.max_guests ? (
                                    <div className={styles['flexItem']}>
                                        <CiUser className={styles['iconItem']} />
                                        <p className={styles['itemLabel']}>Tối đa <span>{formatNumber(data.max_guests)}</span> khách</p>
                                    </div>
                                ) : null}
                                {data.bathroom_type ? (
                                    <div className={styles['flexItem']}>
                                        <LiaBathSolid className={styles['iconItem']} />
                                        <p className={styles['itemLabel']}>{renderBathroomTypeName(data.bathroom_type)}</p>
                                    </div>
                                ) : null}
                            </div>
                            <div className={styles['line']}></div>
                            <div className={styles['third']}>
                                <p className={styles['theHouse']}>Nhà:</p>
                                <div className={styles['houseInfo']}>
                                    <div className={styles['flexItem']}>
                                        <IoBedOutline className={styles['iconItem']} />
                                        <p className={styles['itemLabel']}>{formatNumber(data.num_bedroom)} phòng ngủ</p>
                                    </div>
                                    <div className={styles['flexItem']}>
                                        <LiaBathSolid className={styles['iconItem']} />
                                        <p className={styles['itemLabel']}>{formatNumber(data.num_bathroom)} phòng tắm</p>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};


export default RoomItem;
