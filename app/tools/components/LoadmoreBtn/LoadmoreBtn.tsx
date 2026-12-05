'use client'
import WavyLoading from '@/app/tools/components/LoadmoreBtn/WavyLoading'
import styles from './LoadmoreBtn.module.scss'

interface LoadmoreBtnProps {
    isLoading:boolean,
    handleLoadMore: () => void,
    text?: string
}
function LoadmoreBtn(props: LoadmoreBtnProps) {
    const { handleLoadMore, isLoading = false, text = 'Load more' } = props
    const handleLoad = () => {
        handleLoadMore()
    }
    return (
        <div className={styles['loadmoreBtn']}>
            <div className={styles['loadmoreBtnContainer']}>
                <button
                    className={styles['btnItem']}
                    onClick={isLoading ? () => { } : handleLoad}
                >
                    {isLoading ? <WavyLoading /> : text}
                </button>
            </div>
        </div>
    )
}

export default LoadmoreBtn