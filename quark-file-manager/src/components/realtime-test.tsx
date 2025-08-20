import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  useRealtimeConnection, 
  useNotifications, 
  useDataSync, 
  useRealtimeStatus,
  useRealtimeEvent
} from '@/hooks/use-realtime'
import { eventBus } from '@/lib/realtime'
import { 
  Wifi, 
  WifiOff, 
  Bell, 
  RefreshCw, 
  TestTube,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info
} from 'lucide-react'

export function RealtimeTest() {
  const { isConnected, isConnecting, connect, disconnect } = useRealtimeConnection()
  const { notifications, removeNotification, clearAll, notify } = useNotifications()
  const { lastSyncTime, isSyncing, forceSync } = useDataSync()
  const realtimeStatus = useRealtimeStatus()
  const [testMessage, setTestMessage] = useState('')

  // 监听测试事件
  useRealtimeEvent('cookie_updated', (data) => {
    console.log('收到Cookie更新事件:', data)
  })

  useRealtimeEvent('file_updated', (data) => {
    console.log('收到文件更新事件:', data)
  })

  const handleTestEvent = (eventType: string) => {
    const testData = {
      test: true,
      timestamp: new Date().toISOString(),
      message: testMessage || `测试${eventType}事件`
    }

    switch (eventType) {
      case 'cookie':
        eventBus.emit('cookie_updated', testData)
        break
      case 'file':
        eventBus.emit('file_updated', testData)
        break
      case 'template':
        eventBus.emit('template_updated', testData)
        break
      case 'log':
        eventBus.emit('log_added', testData)
        break
      case 'execution':
        eventBus.emit('execution_status_changed', testData)
        break
    }
  }

  const handleTestNotification = (type: 'success' | 'error' | 'warning' | 'info') => {
    const messages = {
      success: { title: '成功测试', message: '这是一个成功通知测试' },
      error: { title: '错误测试', message: '这是一个错误通知测试' },
      warning: { title: '警告测试', message: '这是一个警告通知测试' },
      info: { title: '信息测试', message: '这是一个信息通知测试' }
    }

    const notifyFunctions = {
      success: notify.success,
      error: notify.error,
      warning: notify.warning,
      info: notify.info
    }

    notifyFunctions[type](messages[type].title, messages[type].message)
  }

  const getStatusIcon = (connected: boolean) => {
    return connected ? (
      <Wifi className="w-4 h-4 text-green-600" />
    ) : (
      <WifiOff className="w-4 h-4 text-red-600" />
    )
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-600" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case 'info':
        return <Info className="w-4 h-4 text-blue-600" />
      default:
        return <Bell className="w-4 h-4 text-gray-600" />
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <TestTube className="w-6 h-6 mr-2" />
            实时功能测试
          </h1>
          <p className="text-gray-600">测试实时状态更新和通知系统</p>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusIcon(isConnected)}
          <Badge variant={isConnected ? "default" : "destructive"}>
            {isConnected ? '已连接' : '未连接'}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 连接状态测试 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Wifi className="w-5 h-5 mr-2" />
              连接状态测试
            </CardTitle>
            <CardDescription>测试WebSocket连接功能</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">连接状态:</span>
                <p className="font-medium">{isConnected ? '已连接' : '未连接'}</p>
              </div>
              <div>
                <span className="text-gray-500">连接中:</span>
                <p className="font-medium">{isConnecting ? '是' : '否'}</p>
              </div>
              <div>
                <span className="text-gray-500">消息计数:</span>
                <p className="font-medium">{realtimeStatus.messageCount}</p>
              </div>
              <div>
                <span className="text-gray-500">错误计数:</span>
                <p className="font-medium">{realtimeStatus.errorCount}</p>
              </div>
            </div>
            
            {realtimeStatus.lastActivity && (
              <div className="text-sm">
                <span className="text-gray-500">最后活动:</span>
                <p className="font-medium">{realtimeStatus.lastActivity.toLocaleString()}</p>
              </div>
            )}

            <div className="flex space-x-2">
              <Button 
                onClick={connect} 
                disabled={isConnected || isConnecting}
                size="sm"
              >
                连接
              </Button>
              <Button 
                onClick={disconnect} 
                disabled={!isConnected}
                variant="outline"
                size="sm"
              >
                断开
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 数据同步测试 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <RefreshCw className="w-5 h-5 mr-2" />
              数据同步测试
            </CardTitle>
            <CardDescription>测试自动数据同步功能</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm">
              <span className="text-gray-500">最后同步:</span>
              <p className="font-medium">
                {lastSyncTime ? lastSyncTime.toLocaleString() : '未同步'}
              </p>
            </div>
            
            <div className="text-sm">
              <span className="text-gray-500">同步状态:</span>
              <p className="font-medium">{isSyncing ? '同步中...' : '空闲'}</p>
            </div>

            <Button 
              onClick={forceSync} 
              disabled={isSyncing}
              size="sm"
              className="w-full"
            >
              {isSyncing ? '同步中...' : '强制同步'}
            </Button>
          </CardContent>
        </Card>

        {/* 事件测试 */}
        <Card>
          <CardHeader>
            <CardTitle>事件系统测试</CardTitle>
            <CardDescription>测试各种实时事件的发送和接收</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="测试消息内容"
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
            />
            
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={() => handleTestEvent('cookie')} 
                variant="outline" 
                size="sm"
              >
                Cookie事件
              </Button>
              <Button 
                onClick={() => handleTestEvent('file')} 
                variant="outline" 
                size="sm"
              >
                文件事件
              </Button>
              <Button 
                onClick={() => handleTestEvent('template')} 
                variant="outline" 
                size="sm"
              >
                模板事件
              </Button>
              <Button 
                onClick={() => handleTestEvent('log')} 
                variant="outline" 
                size="sm"
              >
                日志事件
              </Button>
              <Button 
                onClick={() => handleTestEvent('execution')} 
                variant="outline" 
                size="sm"
                className="col-span-2"
              >
                执行状态事件
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 通知测试 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="w-5 h-5 mr-2" />
              通知系统测试
            </CardTitle>
            <CardDescription>测试各种类型的通知</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={() => handleTestNotification('success')} 
                variant="outline" 
                size="sm"
                className="text-green-600"
              >
                成功通知
              </Button>
              <Button 
                onClick={() => handleTestNotification('error')} 
                variant="outline" 
                size="sm"
                className="text-red-600"
              >
                错误通知
              </Button>
              <Button 
                onClick={() => handleTestNotification('warning')} 
                variant="outline" 
                size="sm"
                className="text-yellow-600"
              >
                警告通知
              </Button>
              <Button 
                onClick={() => handleTestNotification('info')} 
                variant="outline" 
                size="sm"
                className="text-blue-600"
              >
                信息通知
              </Button>
            </div>

            <div className="flex justify-between">
              <span className="text-sm text-gray-500">
                当前通知: {notifications.length}
              </span>
              <Button 
                onClick={clearAll} 
                variant="ghost" 
                size="sm"
                disabled={notifications.length === 0}
              >
                清空全部
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 通知列表 */}
      {notifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>实时通知</CardTitle>
            <CardDescription>当前活跃的通知列表</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {notifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className="flex items-start justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-start space-x-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1">
                      <h4 className="text-sm font-medium">{notification.title}</h4>
                      <p className="text-xs text-gray-600">{notification.message}</p>
                    </div>
                  </div>
                  <Button
                    onClick={() => removeNotification(notification.id)}
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}