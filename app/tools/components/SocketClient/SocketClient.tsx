"use client"

import { useEffect } from "react"
import { activateSocket, deactivateSocket } from "@/Services/socket"

export default function SocketClient() {
    useEffect(() => {
        activateSocket()
        return () => {
            deactivateSocket()
        }
    }, [])

    return null
}
