import { useCallback, useEffect, useRef } from 'react'

/**
 * Returns a debounced version of the given async callback.
 * Used to autosave file content without firing a request on every keystroke.
 */
export function useDebouncedCallback(callback, delayMs) {
  const timeoutRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  return useCallback(
    (...args) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => {
        callback(...args)
      }, delayMs)
    },
    [callback, delayMs],
  )
}