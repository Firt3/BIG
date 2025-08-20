import { useState, useEffect, useCallback } from 'react'
import { 
  eventBus, 
  realtimeManager, 
  notificationManager, 
  dataSyncManager,
  type EventType,
  type NotificationData 
} from '@/lib/realtime'

// 实时连接状态Hook
export function useRealtimeConnection() {
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)

  const connect = useCallback(async () => {
    if (isConnecting) return
    
    setIsConnecting(true)
    try {
      await realtimeManager.initialize()
      setIsConnected(true)
      dataSyncManager.startAutoSync()
      console.log('连接成功')
    } catch (error) {
      console.error('连接失败:', error)
      setIsConnected(false)
    } finally {
      setIsConnecting(false)
    }
  }, [isConnecting])

  const disconnect = useCallback(() => {
    try {
      realtimeManager.destroy()
      dataSyncManager.stopAutoSync()
      setIsConnected(false)
      console.log('连接已断开')
    } catch (error) {
      console.error('断开连接失败:', error)
    }
  }, [])

  useEffect(() => {
    // 定期检查连接状态
    const checkInterval = setInterval(() => {
      const currentStatus = realtimeManager.getConnectionStatus()
      if (currentStatus !== isConnected) {
        setIsConnected(currentStatus)
      }
    }, 2000)

    return () => {
      clearInterval(checkInterval)
    }
  }, [isConnected])

  return {
    isConnected,
    isConnecting,
    connect,
    disconnect
  }
}

// 事件监听Hook
export function useRealtimeEvent<T = any>(
  eventType: EventType,
  callback: (data: T) => void,
  deps: React.DependencyList = []
) {
  useEffect(() => {
    const unsubscribe = eventBus.subscribe(eventType, callback)
    return unsubscribe
  }, [eventType, ...deps])
}

// 通知系统Hook
export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationData[]>([])

  useEffect(() => {
    const unsubscribe = notificationManager.subscribe(setNotifications)
    return unsubscribe
  }, [])

  const removeNotification = useCallback((id: string) => {
    notificationManager.removeNotification(id)
  }, [])

  const clearAll = useCallback(() => {
    notificationManager.clearAll()
  }, [])

  const addNotification = {
    success: useCallback((title: string, message: string, duration?: number) => {
      notificationManager.success(title, message, duration)
    }, []),
    error: useCallback((title: string, message: string, duration?: number) => {
      notificationManager.error(title, message, duration)
    }, []),
    warning: useCallback((title: string, message: string, duration?: number) => {
      notificationManager.warning(title, message, duration)
    }, []),
    info: useCallback((title: string, message: string, duration?: number) => {
      notificationManager.info(title, message, duration)
    }, [])
  }

  return {
    notifications,
    removeNotification,
    clearAll,
    notify: addNotification
  }
}

// 数据同步Hook
export function useDataSync() {
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  const forceSync = useCallback(async () => {
    setIsSyncing(true)
    try {
      await dataSyncManager.forceSync()
      setLastSyncTime(new Date())
    } catch (error) {
      console.error('手动同步失败:', error)
    } finally {
      setIsSyncing(false)
    }
  }, [])

  // 监听同步事件
  useRealtimeEvent('cookie_updated', () => {
    setLastSyncTime(new Date())
  })

  useRealtimeEvent('file_updated', () => {
    setLastSyncTime(new Date())
  })

  return {
    lastSyncTime,
    isSyncing,
    forceSync
  }
}

// 实时状态监控Hook
export function useRealtimeStatus() {
  const [status, setStatus] = useState({
    connected: false,
    lastActivity: null as Date | null,
    messageCount: 0,
    errorCount: 0
  })

  useEffect(() => {
    let messageCount = 0
    let errorCount = 0

    // 监听所有事件类型
    const eventTypes: EventType[] = [
      'cookie_updated',
      'file_updated', 
      'template_updated',
      'config_updated',
      'log_added',
      'execution_status_changed',
      'notification'
    ]

    const unsubscribes = eventTypes.map(eventType => 
      eventBus.subscribe(eventType, (data) => {
        messageCount++
        setStatus(prev => ({
          ...prev,
          lastActivity: new Date(),
          messageCount: messageCount
        }))

        // 如果是错误通知，增加错误计数
        if (eventType === 'notification' && data.type === 'error') {
          errorCount++
          setStatus(prev => ({
            ...prev,
            errorCount: errorCount
          }))
        }
      })
    )

    // 定期更新连接状态
    const statusInterval = setInterval(() => {
      setStatus(prev => ({
        ...prev,
        connected: realtimeManager.getConnectionStatus()
      }))
    }, 2000)

    return () => {
      unsubscribes.forEach(unsubscribe => unsubscribe())
      clearInterval(statusInterval)
    }
  }, [])

  return status
}

// 自动保存Hook
export function useAutoSave<T>(
  data: T,
  saveFunction: (data: T) => Promise<void> | void,
  delay = 2000
) {
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  useEffect(() => {
    if (!data) return

    const timeoutId = setTimeout(async () => {
      setIsSaving(true)
      try {
        await saveFunction(data)
        setLastSaved(new Date())
        
        // 发送保存成功通知
        eventBus.emit('notification', {
          id: Date.now().toString(),
          type: 'success',
          title: '自动保存',
          message: '配置已自动保存',
          duration: 2000
        } as NotificationData)
      } catch (error) {
        console.error('自动保存失败:', error)
        eventBus.emit('notification', {
          id: Date.now().toString(),
          type: 'error',
          title: '保存失败',
          message: '自动保存失败，请手动保存',
          duration: 5000
        } as NotificationData)
      } finally {
        setIsSaving(false)
      }
    }, delay)

    return () => clearTimeout(timeoutId)
  }, [data, saveFunction, delay])

  return {
    isSaving,
    lastSaved
  }
}

// 实时验证Hook
export function useRealtimeValidation<T>(
  data: T,
  validateFunction: (data: T) => Promise<{ valid: boolean; message: string }>,
  delay = 1000
) {
  const [validationResult, setValidationResult] = useState<{
    valid: boolean
    message: string
    isValidating: boolean
  }>({
    valid: true,
    message: '',
    isValidating: false
  })

  useEffect(() => {
    if (!data) return

    setValidationResult(prev => ({ ...prev, isValidating: true }))

    const timeoutId = setTimeout(async () => {
      try {
        const result = await validateFunction(data)
        setValidationResult({
          valid: result.valid,
          message: result.message,
          isValidating: false
        })
      } catch (error) {
        setValidationResult({
          valid: false,
          message: '验证过程中发生错误',
          isValidating: false
        })
      }
    }, delay)

    return () => clearTimeout(timeoutId)
  }, [data, validateFunction, delay])

  return validationResult
}