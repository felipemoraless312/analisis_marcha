"use client"

import { useCallback, useEffect, useRef, useState } from "react"

interface UseTimerReturn {
  seconds: number
  isRunning: boolean
  start: () => void
  pause: () => void
  resume: () => void
  reset: () => void
  setSeconds: (s: number) => void
}

export function useTimer(onTick?: (seconds: number) => void): UseTimerReturn {
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const onTickRef = useRef(onTick)
  onTickRef.current = onTick

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const start = useCallback(() => {
    clearTimer()
    setSeconds(0)
    setIsRunning(true)
  }, [clearTimer])

  const pause = useCallback(() => {
    clearTimer()
    setIsRunning(false)
  }, [clearTimer])

  const resume = useCallback(() => {
    setIsRunning(true)
  }, [])

  const reset = useCallback(() => {
    clearTimer()
    setSeconds(0)
    setIsRunning(false)
  }, [clearTimer])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          const next = prev + 1
          onTickRef.current?.(next)
          return next
        })
      }, 1000)
    } else {
      clearTimer()
    }

    return clearTimer
  }, [isRunning, clearTimer])

  return {
    seconds,
    isRunning,
    start,
    pause,
    resume,
    reset,
    setSeconds,
  }
}
