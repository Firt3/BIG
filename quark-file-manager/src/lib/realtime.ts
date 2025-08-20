// 实时状态更新系统
export type EventType = 
  | 'cookie_updated'
  | 'file_updated' 
  | 'template_updated'
  | 'config_updated'
  | 'log_added'
  | 'execution_status_changed'
  | 'notification'

export interface RealtimeEvent {
  type: EventType
  data: any
  timestamp: number
}

export interface NotificationData {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  duration?: number
}

// 事件总线系统
class EventBus {
  private listeners: Map<EventType, Set<(data: any) => void>> = new Map()

  subscribe<T = any>(eventType: EventType, callback: (data: T) => void): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set())
    }
    
    this.listeners.get(eventType)!.add(callback)
    
    return () => {
      this.listeners.get(eventType)?.delete(callback)
    }
  }

  emit<T = any>(eventType: EventType, data: T): void {
    const callbacks = this.listeners.get(eventType)
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error(`Error in event listener for ${eventType}:`, error)
        }
      })
    }
  }

  clear(): void {
    this.listeners.clear()
  }
}

export const eventBus = new EventBus()

// 模拟WebSocket连接
class MockWebSocket {
  private connected = false
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private heartbeatInterval: NodeJS.Timeout | null = null

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      // 如果已经连接，直接返回成功
      if (this.connected) {
        resolve()
        return
      }

      // 模拟连接延迟
      setTimeout(() => {
        try {
          // 提高连接成功率到100%（这是模拟环境）
          this.connected = true
          this.reconnectAttempts = 0
          this.startHeartbeat()
          
          eventBus.emit('notification', {
            id: Date.now().toString(),
            type: 'success',
            title: '连接成功',
            message: '实时状态更新已启用',
            duration: 3000
          } as NotificationData)
          
          resolve()
        } catch (error) {
          console.error('连接过程中发生错误:', error)
          reject(new Error('连接失败: ' + (error as Error).message))
        }
      }, 500) // 减少延迟时间
    })
  }

  disconnect(): void {
    this.connected = false
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
    
    eventBus.emit('notification', {
      id: Date.now().toString(),
      type: 'info',
      title: '连接断开',
      message: '实时状态更新已停用',
      duration: 3000
    } as NotificationData)
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.connected) {
        // 模拟心跳检测
        if (Math.random() > 0.95) { // 5%概率断线
          this.handleDisconnect()
        }
      }
    }, 10000) // 每10秒检测一次
  }

  private handleDisconnect(): void {
    this.connected = false
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }

    eventBus.emit('notification', {
      id: Date.now().toString(),
      type: 'warning',
      title: '连接断开',
      message: '正在尝试重新连接...',
      duration: 5000
    } as NotificationData)

    this.attemptReconnect()
  }

  private async attemptReconnect(): Promise<void> {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      eventBus.emit('notification', {
        id: Date.now().toString(),
        type: 'error',
        title: '重连失败',
        message: '无法建立连接，请检查网络状态',
        duration: 0 // 不自动消失
      } as NotificationData)
      return
    }

    this.reconnectAttempts++
    
    setTimeout(async () => {
      try {
        await this.connect()
      } catch (error) {
        this.attemptReconnect()
      }
    }, this.reconnectDelay * this.reconnectAttempts)
  }

  isConnected(): boolean {
    return this.connected
  }

  // 模拟发送消息
  send(message: any): void {
    if (!this.connected) {
      throw new Error('WebSocket未连接')
    }
    
    // 模拟消息发送
    console.log('WebSocket发送消息:', message)
  }
}

export const mockWebSocket = new MockWebSocket()

// 实时状态管理器
class RealtimeManager {
  private isInitialized = false

  async initialize(): Promise<void> {
    if (this.isInitialized) return

    try {
      await mockWebSocket.connect()
      this.setupEventHandlers()
      this.isInitialized = true
      
      // 启动数据同步
      dataSyncManager.startAutoSync()
      
      console.log('实时状态管理器初始化成功')
    } catch (error) {
      console.error('实时状态管理器初始化失败:', error)
      // 不抛出错误，允许应用继续运行
      eventBus.emit('notification', {
        id: Date.now().toString(),
        type: 'warning',
        title: '连接警告',
        message: '实时功能初始化失败，部分功能可能受限',
        duration: 5000
      } as NotificationData)
    }
  }

  private setupEventHandlers(): void {
    // 监听各种事件并广播
    eventBus.subscribe('cookie_updated', (data) => {
      this.broadcastUpdate('cookie_updated', data)
    })

    eventBus.subscribe('file_updated', (data) => {
      this.broadcastUpdate('file_updated', data)
    })

    eventBus.subscribe('template_updated', (data) => {
      this.broadcastUpdate('template_updated', data)
    })

    eventBus.subscribe('config_updated', (data) => {
      this.broadcastUpdate('config_updated', data)
    })

    eventBus.subscribe('log_added', (data) => {
      this.broadcastUpdate('log_added', data)
    })

    eventBus.subscribe('execution_status_changed', (data) => {
      this.broadcastUpdate('execution_status_changed', data)
    })
  }

  private broadcastUpdate(type: EventType, data: any): void {
    if (mockWebSocket.isConnected()) {
      try {
        mockWebSocket.send({
          type,
          data,
          timestamp: Date.now()
        })
      } catch (error) {
        console.error('广播更新失败:', error)
      }
    }
  }

  destroy(): void {
    mockWebSocket.disconnect()
    eventBus.clear()
    this.isInitialized = false
  }

  getConnectionStatus(): boolean {
    return mockWebSocket.isConnected()
  }
}

export const realtimeManager = new RealtimeManager()

// 通知系统
class NotificationManager {
  private notifications: NotificationData[] = []
  private listeners: Set<(notifications: NotificationData[]) => void> = new Set()

  constructor() {
    // 监听通知事件
    eventBus.subscribe('notification', (notification: NotificationData) => {
      this.addNotification(notification)
    })
  }

  subscribe(callback: (notifications: NotificationData[]) => void): () => void {
    this.listeners.add(callback)
    callback([...this.notifications]) // 立即发送当前通知
    
    return () => {
      this.listeners.delete(callback)
    }
  }

  private addNotification(notification: NotificationData): void {
    this.notifications.unshift(notification)
    
    // 限制通知数量
    if (this.notifications.length > 50) {
      this.notifications.splice(50)
    }
    
    this.notifyListeners()
    
    // 自动移除通知
    if (notification.duration && notification.duration > 0) {
      setTimeout(() => {
        this.removeNotification(notification.id)
      }, notification.duration)
    }
  }

  removeNotification(id: string): void {
    const index = this.notifications.findIndex(n => n.id === id)
    if (index > -1) {
      this.notifications.splice(index, 1)
      this.notifyListeners()
    }
  }

  clearAll(): void {
    this.notifications = []
    this.notifyListeners()
  }

  private notifyListeners(): void {
    this.listeners.forEach(callback => {
      try {
        callback([...this.notifications])
      } catch (error) {
        console.error('通知监听器错误:', error)
      }
    })
  }

  // 便捷方法
  success(title: string, message: string, duration = 3000): void {
    eventBus.emit('notification', {
      id: Date.now().toString(),
      type: 'success',
      title,
      message,
      duration
    } as NotificationData)
  }

  error(title: string, message: string, duration = 0): void {
    eventBus.emit('notification', {
      id: Date.now().toString(),
      type: 'error',
      title,
      message,
      duration
    } as NotificationData)
  }

  warning(title: string, message: string, duration = 5000): void {
    eventBus.emit('notification', {
      id: Date.now().toString(),
      type: 'warning',
      title,
      message,
      duration
    } as NotificationData)
  }

  info(title: string, message: string, duration = 3000): void {
    eventBus.emit('notification', {
      id: Date.now().toString(),
      type: 'info',
      title,
      message,
      duration
    } as NotificationData)
  }
}

export const notificationManager = new NotificationManager()

// 数据同步管理器
class DataSyncManager {
  private syncInterval: NodeJS.Timeout | null = null
  private lastSyncTime = 0

  startAutoSync(intervalMs = 30000): void { // 默认30秒同步一次
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
    }

    this.syncInterval = setInterval(() => {
      this.performSync()
    }, intervalMs)

    // 立即执行一次同步
    this.performSync()
  }

  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
  }

  private async performSync(): Promise<void> {
    try {
      const currentTime = Date.now()
      
      // 模拟数据同步
      if (currentTime - this.lastSyncTime > 60000) { // 1分钟内有变化
        // 模拟检测到远程数据变化
        if (Math.random() > 0.8) { // 20%概率有变化
          eventBus.emit('notification', {
            id: Date.now().toString(),
            type: 'info',
            title: '数据同步',
            message: '检测到远程数据更新，正在同步...',
            duration: 2000
          } as NotificationData)

          // 模拟同步延迟
          setTimeout(() => {
            eventBus.emit('cookie_updated', { synced: true })
            eventBus.emit('file_updated', { synced: true })
            
            notificationManager.success('同步完成', '数据已更新到最新版本')
          }, 1000)
        }
      }
      
      this.lastSyncTime = currentTime
    } catch (error) {
      console.error('数据同步失败:', error)
      notificationManager.error('同步失败', '无法同步远程数据')
    }
  }

  forceSync(): Promise<void> {
    return this.performSync()
  }
}

export const dataSyncManager = new DataSyncManager()