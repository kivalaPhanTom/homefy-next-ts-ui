'use client'

import { Suspense, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useSearchParams } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import { Form, Button } from 'antd'
import type { FormInstance } from 'antd'
import { TfiLock } from 'react-icons/tfi'
import { MdCheckCircleOutline, MdErrorOutline } from 'react-icons/md'
import { Service } from '@/Services/UserServices'
import { Notification } from '@/common/FunctionCommon/Notification'
import { setOpenPopupSignIn } from '@/Redux/slices/SignInSlice'
import { setOpenPopup } from '@/Redux/slices/ForgotPasswordSlice'
import PasswordInput from '@/components/Controlls/PasswordInput/PasswordInput'
import WavyLoading from '@/components/WavyLoading/WavyLoading'
import logo from '@/assets/Homefy-logo.webp'
import type { RootState } from '@/Redux/store'
import styles from './page.module.scss'

type ResetStatus = 'form' | 'success' | 'invalid'

const RESET_PASSWORD_ERROR_MESSAGES: Record<number, string> = {
    1009: 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu gửi lại email.'
}

function ResetPasswordContent() {
    const dispatch = useDispatch()
    const router = useRouter()
    const searchParams = useSearchParams()
    const token = searchParams.get('token') ?? ''
    const { isLoading: isGlobalLoading } = useSelector((state: RootState) => state.loadingSlice)
    const [form] = Form.useForm()
    const [isLoading, setIsLoading] = useState(false)
    const [status, setStatus] = useState<ResetStatus>(token ? 'form' : 'invalid')

    const isSubmitLoading = isLoading || isGlobalLoading

    const onFinish = async (values: { password: string }): Promise<void> => {
        setIsLoading(true)
        try {
            const res = await Service.resetPasswordApi({
                token: token,
                newPassword: values.password
            })
            if (res.data.code === 200) {
                setStatus('success')
            } else {
                Notification.openNotificationError(RESET_PASSWORD_ERROR_MESSAGES[res.data.code] ?? res.data.message)
            }
        } catch (error) {
            const data = (error as { response?: { data?: { code?: number; message?: string } } })?.response?.data
            if (data?.code === 1009) {
                setStatus('invalid')
            } else {
                Notification.openNotificationError(
                    RESET_PASSWORD_ERROR_MESSAGES[data?.code ?? -1] ?? data?.message ?? 'Đặt lại mật khẩu thất bại. Vui lòng thử lại'
                )
            }
        } finally {
            setIsLoading(false)
        }
    }

    const handleGoToSignIn = (): void => {
        dispatch(setOpenPopupSignIn(true))
        router.push('/')
    }

    const handleResendEmail = (): void => {
        dispatch(setOpenPopup(true))
        router.push('/')
    }

    const handleBackToHome = (): void => {
        router.push('/')
    }

    return (
        <main className={styles['page']}>
            <div className={styles['card']}>
                {status === 'form' && (
                    <Form onFinish={onFinish} form={form}>
                        <div className={styles['logo']}>
                            <div className={styles['logoContainer']}>
                                <Image src={logo} alt='logo' />
                            </div>
                        </div>
                        <div className={styles['header']}>
                            <p className={styles['title']}>Đặt lại mật khẩu</p>
                            <p className={styles['description']}>Nhập mật khẩu mới cho tài khoản của bạn</p>
                        </div>
                        <PasswordInput
                            name='password'
                            placeholder='Mật khẩu mới'
                            prefix={<TfiLock className={styles['iconInputControl']} />}
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập mật khẩu mới'
                                },
                            ]}
                        />
                        <div className={styles['confirmInput']}>
                            <PasswordInput
                                name='confirmPassword'
                                dependencies={['password']}
                                placeholder='Xác nhận mật khẩu mới'
                                prefix={<TfiLock className={styles['iconInputControl']} />}
                                rules={[
                                    {
                                        required: true,
                                        message: 'Vui lòng xác nhận mật khẩu mới'
                                    },
                                    ({ getFieldValue }: FormInstance) => ({
                                        validator(_: unknown, value: string) {
                                            if (!value || getFieldValue('password') === value) {
                                                return Promise.resolve()
                                            }
                                            return Promise.reject(new Error('Mật khẩu xác nhận không khớp'))
                                        },
                                    }),
                                ]}
                            />
                        </div>
                        <div className={styles['btnArea']}>
                            <div className={styles['submitBtn']}>
                                <Button type='primary' htmlType='submit'>{isSubmitLoading ? <WavyLoading /> : 'Xác nhận đặt lại mật khẩu'}</Button>
                            </div>
                        </div>
                        <p className={styles['textBackToSignIn']}>Đã nhớ mật khẩu? <span onClick={handleGoToSignIn}>Đăng nhập</span></p>
                    </Form>
                )}

                {status === 'success' && (
                    <div className={styles['stateContainer']}>
                        <div className={styles['iconState']}>
                            <MdCheckCircleOutline className={styles['iconSuccess']} />
                        </div>
                        <div className={styles['header']}>
                            <p className={styles['title']}>Đặt lại mật khẩu thành công</p>
                            <p className={styles['description']}>Mật khẩu của bạn đã được thay đổi. Bạn có thể đăng nhập bằng mật khẩu mới.</p>
                        </div>
                        <div className={styles['btnArea']}>
                            <div className={styles['submitBtn']}>
                                <Button type='primary' onClick={handleGoToSignIn}>Đăng nhập ngay</Button>
                            </div>
                        </div>
                    </div>
                )}

                {status === 'invalid' && (
                    <div className={styles['stateContainer']}>
                        <div className={styles['iconState']}>
                            <MdErrorOutline className={styles['iconError']} />
                        </div>
                        <div className={styles['header']}>
                            <p className={styles['title']}>Liên kết không hợp lệ</p>
                            <p className={styles['description']}>Đường dẫn đặt lại mật khẩu không tồn tại, không hợp lệ hoặc đã hết hạn (hiệu lực 15 phút). Vui lòng yêu cầu gửi lại email đặt lại mật khẩu.</p>
                        </div>
                        <div className={styles['btnArea']}>
                            <div className={styles['submitBtn']}>
                                <Button type='primary' onClick={handleBackToHome}>Về trang chủ</Button>
                            </div>
                        </div>
                        <p className={styles['textBackToSignIn']}>Chưa nhận được hướng dẫn? <span onClick={handleResendEmail}>Gửi lại email đặt lại mật khẩu</span></p>
                    </div>
                )}
            </div>
        </main>
    )
}

function ResetPasswordPage() {
    return (
        <Suspense fallback={<main className={styles['page']} />}>
            <ResetPasswordContent />
        </Suspense>
    )
}

export default ResetPasswordPage
