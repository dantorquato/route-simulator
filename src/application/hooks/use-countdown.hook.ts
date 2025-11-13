import { useCallback, useRef, useState } from 'react'

type CountdownRef = {
    timer?: NodeJS.Timer
    target?: number | null
}

export function useCountdown() {
    const [countdown, setCountdown] = useState('')
    const countdownRef = useRef<CountdownRef>({ timer: undefined, target: null })

    const formatCountdown = useCallback((targetTimestamp: number) => {
        const remainingMs = targetTimestamp - Date.now()
        if (remainingMs <= 0) {
            return '0s'
        }

        const totalSeconds = Math.floor(remainingMs / 1000)
        const minutes = Math.floor(totalSeconds / 60)
        const seconds = totalSeconds % 60

        if (minutes === 0) {
            return `${seconds}s`
        }

        return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
    }, [])

    const clearCountdown = useCallback(() => {
        if (countdownRef.current.timer) {
            clearInterval(countdownRef.current.timer)
        }
        countdownRef.current = { timer: undefined, target: null }
        setCountdown('')
    }, [])

    const startCountdown = useCallback(
        (durationMs: number) => {
            const targetTimestamp = Date.now() + durationMs
            countdownRef.current.target = targetTimestamp
            setCountdown(formatCountdown(targetTimestamp))

            if (countdownRef.current.timer) {
                clearInterval(countdownRef.current.timer)
            }

            countdownRef.current.timer = setInterval(() => {
                if (!countdownRef.current.target) {
                    clearCountdown()
                    return
                }

                const remaining = countdownRef.current.target - Date.now()
                if (remaining <= 0) {
                    setCountdown('preparando...')
                    if (countdownRef.current.timer) {
                        clearInterval(countdownRef.current.timer)
                        countdownRef.current.timer = undefined
                    }
                    countdownRef.current.target = null
                    return
                }

                setCountdown(formatCountdown(countdownRef.current.target))
            }, 1000)
        },
        [clearCountdown, formatCountdown],
    )

    return {
        countdown,
        startCountdown,
        clearCountdown,
    }
}
