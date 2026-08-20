import { useCallback, useEffect, useRef, useState } from 'react'
import { getAccessToken } from '../utils/tokenStorage.js'

export function useWebSocket(projectId, { onFileUpdate, onCursorMove, onUserJoin, onUserLeave } = {}) {
  const socketRef = useRef(null)
  const [onlineUsers, setOnlineUsers] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!projectId) return

    const token = getAccessToken()
    if (!token) return

    const wsUrl = `${import.meta.env.VITE_WS_BASE_URL}/api/v1/ws/projects/${projectId}?token=${token}`
    const socket = new WebSocket(wsUrl)
    socketRef.current = socket

    socket.onopen = () => setConnected(true)
    socket.onclose = () => setConnected(false)

    socket.onmessage = (event) => {
      let message
      try {
        message = JSON.parse(event.data)
      } catch {
        return
      }

      const { type, payload } = message

      switch (type) {
        case 'presence_sync':
          setOnlineUsers(payload.online_users || [])
          break
        case 'user_join':
          setOnlineUsers((prev) => (prev.some((u) => u.user_id === payload.user_id) ? prev : [...prev, payload]))
          onUserJoin?.(payload)
          break
        case 'user_leave':
          setOnlineUsers((prev) => prev.filter((u) => u.user_id !== payload.user_id))
          onUserLeave?.(payload)
          break
        case 'file_update':
          onFileUpdate?.(payload)
          break
        case 'cursor_move':
          onCursorMove?.(payload)
          break
        default:
          break
      }
    }

    return () => {
      socket.close()
      socketRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  const sendMessage = useCallback((type, payload) => {
    const socket = socketRef.current
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type, payload }))
    }
  }, [])

  const sendTyping = useCallback((fileId, content) => sendMessage('typing', { file_id: fileId, content }), [sendMessage])
  const sendCursorMove = useCallback(
    (fileId, line, column) => sendMessage('cursor_move', { file_id: fileId, line, column }),
    [sendMessage],
  )

  return { onlineUsers, connected, sendTyping, sendCursorMove }
}