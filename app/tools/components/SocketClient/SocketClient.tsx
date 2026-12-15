"use client"

import { useEffect } from "react"
import { useAppSelector } from "@/Redux/store"
import { activateSocket, deactivateSocket, subscribeNotificationsHandler } from "@/Services/socket"

export default function SocketClient() {
    // tokenUserLogin được khởi tạo từ localStorage nên khi refresh trang vẫn còn giá trị.
    // Theo dõi nó để: login xong (không cần F5) hoặc refresh trang khi đã login là subscribe ngay
    const tokenUserLogin = useAppSelector((state) => state.signInSlice?.tokenUserLogin)

    useEffect(() => {
        activateSocket()
        return () => {
            deactivateSocket()
        }
    }, [])

    useEffect(() => {
        if (tokenUserLogin) subscribeNotificationsHandler()
    }, [tokenUserLogin])

    return null
}
