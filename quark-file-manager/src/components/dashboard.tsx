import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
<<<<<<< HEAD
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
=======
>>>>>>> 78e3c3bfbab2b7c223c85fb2bba6bb3f16c06f6c
import { 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Clock,
  FileText,
  Cookie,
  AlertTriangle,
  Activity,
  Users,
  Settings,
  TrendingUp,
  Wifi,
<<<<<<< HEAD
  WifiOff,
  Trash2
=======
  WifiOff
>>>>>>> 78e3c3bfbab2b7c223c85fb2bba6bb3f16c06f6c
} from 'lucide-react'
import { quarkApi } from '@/lib/quark-api'
import { useNotifications } from '@/hooks/use-realtime'
import { usePersistentState } from '@/hooks/use-persistent-state'

interface DashboardStats {
  totalFiles: number
  processedFiles: number
  failedFiles: number
  lastRun: string
  cookieStatus: 'valid' | 'expired' | 'invalid'
  cookieExpiry: string
  connectionStatus: 'connected' | 'disconnected' | 'checking'
}

interface CreationHistory {
  id: string
  timestamp: number
  status: 'running' | 'success' | 'error'
  results: Array<{
    name: string
    success: boolean
    error?: string
  }>
  totalTime?: number
}

export function Dashboard() {
  const { notify } = useNotifications()
  const [stats, setStats] = useState<DashboardStats>({
    totalFiles: 0,
    processedFiles: 0,
    failedFiles: 0,
    lastRun: '暂无记录',
    cookieStatus: 'invalid',
    cookieExpiry: '未知',
    connectionStatus: 'disconnected'
  })
  
  const [cookies] = usePersistentState<any[]>('quark-cookies', [])
  const [creationHistory, setCreationHistory] = useState<CreationHistory[]>([])
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [isInitializing, setIsInitializing] = useState(true)
<<<<<<< HEAD
  
  // 对话框状态
  const [showActivityClearDialog, setShowActivityClearDialog] = useState(false)
  const [showFileDataClearDialog, setShowFileDataClearDialog] = useState(false)
=======
>>>>>>> 78e3c3bfbab2b7c223c85fb2bba6bb3f16c06f6c

  // 检查Cookie状态
  const checkCookieStatus = async () => {
    console.log('开始检查Cookie状态...')
    try {
      const validCookies = cookies.filter(c => c.status === 'valid')
      if (validCookies.length === 0) {
        console.log('没有有效的Cookie')
        setStats(prev => ({ 
          ...prev, 
          cookieStatus: 'invalid',
          connectionStatus: 'disconnected'
        }))
        return
      }

      // 设置Cookie到API实例 - 直接使用Cookie值，不添加名称
      const cookieString = validCookies.map(c => c.value).join('; ')
      quarkApi.setCookie(cookieString)
      console.log('设置Cookie到API实例:', cookieString.substring(0, 50) + '...')

      setStats(prev => ({ ...prev, connectionStatus: 'checking' }))
      
      const isValid = await quarkApi.validateCookie()
      console.log('Cookie验证结果:', isValid)
      
      const nearestExpiry = validCookies.reduce((nearest, cookie) => {
        const cookieExpiry = new Date(cookie.expires)
        const nearestExpiry = new Date(nearest)
        return cookieExpiry < nearestExpiry ? cookie.expires : nearest
      }, validCookies[0]?.expires || '')

      setStats(prev => ({
        ...prev,
        cookieStatus: isValid ? 'valid' : 'expired',
        cookieExpiry: nearestExpiry,
        connectionStatus: isValid ? 'connected' : 'disconnected'
      }))
    } catch (error) {
      console.error('检查Cookie状态失败:', error)
      setStats(prev => ({ 
        ...prev, 
        cookieStatus: 'invalid',
        connectionStatus: 'disconnected'
      }))
    }
  }


  // 统计创建历史
  const updateStatsFromHistory = () => {
    if (creationHistory.length === 0) return

    const totalFiles = creationHistory.reduce((sum, history) => sum + history.results.length, 0)
    const processedFiles = creationHistory.reduce((sum, history) => 
      sum + history.results.filter(r => r.success).length, 0)
    const failedFiles = creationHistory.reduce((sum, history) => 
      sum + history.results.filter(r => !r.success).length, 0)
    
    const lastRun = creationHistory.length > 0 
      ? new Date(creationHistory[0].timestamp).toLocaleString('zh-CN')
      : '暂无记录'

    setStats(prev => ({
      ...prev,
      totalFiles,
      processedFiles,
      failedFiles,
      lastRun
    }))

    // 设置最近活动
    const recentActivities = creationHistory.slice(0, 5).map(history => ({
      id: history.id,
      type: 'file_creation',
      message: `创建了 ${history.results.length} 个文件`,
      timestamp: history.timestamp,
      status: history.status,
      success: history.results.filter(r => r.success).length,
      failed: history.results.filter(r => !r.success).length
    }))
    
    setRecentActivity(recentActivities)
  }

  // 刷新所有数据
  const refreshData = async () => {
    setIsRefreshing(true)
    try {
      await checkCookieStatus()
      updateStatsFromHistory()
      notify.success('刷新成功', '数据已更新')
    } catch (error) {
      notify.error('刷新失败', '请检查网络连接')
    } finally {
      setIsRefreshing(false)
    }
  }

  // 验证Cookie
  const validateCookie = async () => {
    setIsRefreshing(true)
    try {
      await checkCookieStatus()
      if (stats.cookieStatus === 'valid') {
        notify.success('验证成功', 'Cookie状态正常')
      } else {
        notify.error('验证失败', '请检查Cookie配置')
      }
    } catch (error) {
      notify.error('验证失败', '请检查Cookie配置')
    } finally {
      setIsRefreshing(false)
    }
  }

<<<<<<< HEAD
  // 清除活动记录
  const clearActivityRecords = () => {
    setShowActivityClearDialog(true)
  }

  // 执行清除活动记录
  const executeClearActivityRecords = () => {
    localStorage.removeItem('creation-history')
    setCreationHistory([])
    setRecentActivity([])
    setStats(prev => ({
      ...prev,
      totalFiles: 0,
      processedFiles: 0,
      failedFiles: 0,
      lastRun: '暂无记录'
    }))
    notify.success('清除成功', '所有活动记录已清除')
    setShowActivityClearDialog(false)
  }

  // 清除文件数据
  const clearFileData = () => {
    setShowFileDataClearDialog(true)
  }

  // 执行清除文件数据
  const executeClearFileData = () => {
    // 清除文件配置
    localStorage.removeItem('folderConfig')
    // 清除模板数据
    localStorage.removeItem('file-templates')
    notify.success('清除成功', '所有文件数据已清除')
    setShowFileDataClearDialog(false)
  }

=======
>>>>>>> 78e3c3bfbab2b7c223c85fb2bba6bb3f16c06f6c

  // 获取Cookie状态颜色
  const getCookieStatusColor = () => {
    switch (stats.cookieStatus) {
      case 'valid': return 'bg-green-100 text-green-800'
      case 'expired': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // 获取连接状态图标
  const getConnectionIcon = () => {
    switch (stats.connectionStatus) {
      case 'connected': return <Wifi className="h-4 w-4 text-green-600" />
      case 'checking': return <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />
      default: return <WifiOff className="h-4 w-4 text-red-600" />
    }
  }

  // 加载创建历史
  const loadCreationHistory = () => {
    try {
      const savedHistory = localStorage.getItem('creation-history')
      if (savedHistory) {
        const history = JSON.parse(savedHistory)
        setCreationHistory(history)
        return history
      }
    } catch (error) {
      console.error('加载创建历史失败:', error)
    }
    return []
  }

  // 组件挂载时初始化数据
  useEffect(() => {
    console.log('仪表板组件挂载，开始初始化...')
    const history = loadCreationHistory()
    updateStatsFromHistory()
    
    // 立即检查Cookie状态
    const initializeData = async () => {
      setIsInitializing(true)
      console.log('开始初始化数据...')
      
      try {
        // 确保有Cookie数据再检查
        if (cookies.length > 0) {
          console.log('发现Cookie数据，开始验证...')
          await checkCookieStatus()
        } else {
          console.log('没有Cookie数据，跳过验证')
          setStats(prev => ({ 
            ...prev, 
            cookieStatus: 'invalid',
            connectionStatus: 'disconnected'
          }))
        }
      } catch (error) {
        console.error('初始化失败:', error)
      } finally {
        setIsInitializing(false)
      }
    }
    
    // 延迟一点执行，确保Cookie数据已加载
    setTimeout(initializeData, 100)
  }, [])

  // 监听Cookie变化 - 添加防抖，避免频繁检查
  useEffect(() => {
    if (isInitializing) return
    
    const timeoutId = setTimeout(() => {
      console.log('Cookie配置发生变化，重新检查状态...')
      checkCookieStatus()
    }, 1000) // 1秒防抖

    return () => clearTimeout(timeoutId)
  }, [cookies, isInitializing])

  // 监听创建历史变化
  useEffect(() => {
    updateStatsFromHistory()
  }, [creationHistory])
<<<<<<< HEAD
=======
  
>>>>>>> 78e3c3bfbab2b7c223c85fb2bba6bb3f16c06f6c

  // 定期检查创建历史更新
  useEffect(() => {
    const interval = setInterval(() => {
      const currentHistory = localStorage.getItem('creation-history')
      if (currentHistory) {
        try {
          const parsedHistory = JSON.parse(currentHistory)
          // 比较历史记录是否有变化
          if (JSON.stringify(parsedHistory) !== JSON.stringify(creationHistory)) {
            console.log('检测到创建历史更新，重新加载...')
            setCreationHistory(parsedHistory)
          }
        } catch (error) {
          console.error('检查创建历史更新失败:', error)
        }
      }
    }, 2000) // 每2秒检查一次

    return () => clearInterval(interval)
  }, [creationHistory])

  // 定期刷新连接状态 - 延长间隔，减少频率
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('定期检查Cookie状态...')
      // 只有在当前状态为已连接时才进行定期检查
      if (cookies.length > 0 && !isInitializing && stats.connectionStatus === 'connected') {
        checkCookieStatus()
      }
    }, 10 * 60 * 1000) // 改为每10分钟检查一次

    return () => clearInterval(interval)
  }, [cookies.length, isInitializing, stats.connectionStatus])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">仪表板</h1>
          <p className="text-gray-600">夸克文件批量处理器状态概览</p>
            <div className="flex items-center space-x-2 mt-2">
              {getConnectionIcon()}
              <span className="text-sm text-gray-600">
                {isInitializing ? '初始化中...' :
                 stats.connectionStatus === 'connected' ? '已连接' : 
                 stats.connectionStatus === 'checking' ? '检查中...' : '未连接'}
              </span>
            </div>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshData}
            disabled={isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            刷新状态
          </Button>
<<<<<<< HEAD
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowActivityClearDialog(true)}
            className="text-red-600 border-red-200 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            清除活动记录
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowFileDataClearDialog(true)}
            className="text-amber-600 border-amber-200 hover:bg-amber-50"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            清除文件数据
          </Button>
=======
>>>>>>> 78e3c3bfbab2b7c223c85fb2bba6bb3f16c06f6c
        </div>
      </div>

      {/* 状态卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总文件数</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalFiles}</div>
            <p className="text-xs text-muted-foreground">已处理文件总数</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">处理成功</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.processedFiles}</div>
            <p className="text-xs text-muted-foreground">成功处理文件</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">处理失败</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.failedFiles}</div>
            <p className="text-xs text-muted-foreground">失败文件数量</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">最后运行</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold">{stats.lastRun}</div>
            <p className="text-xs text-muted-foreground">上次执行时间</p>
          </CardContent>
        </Card>
      </div>

      {/* 详细信息面板 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cookie状态 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Cookie className="w-5 h-5 mr-2" />
              Cookie状态
            </CardTitle>
            <CardDescription>夸克浏览器Cookie连接状态</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">连接状态</span>
              <Badge className={getCookieStatusColor()}>
                {stats.cookieStatus === 'valid' ? '有效' : 
                 stats.cookieStatus === 'expired' ? '已过期' : '无效'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Cookie数量</span>
              <span className="text-sm text-gray-600">{cookies.length} 个</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">有效期</span>
              <span className="text-sm text-gray-600">
                {stats.cookieExpiry !== '未知' 
                  ? new Date(stats.cookieExpiry).toLocaleDateString('zh-CN')
                  : '未知'
                }
              </span>
            </div>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={validateCookie}
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              重新验证Cookie
            </Button>
          </CardContent>
        </Card>


        {/* 系统状态 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              系统状态
            </CardTitle>
            <CardDescription>当前系统运行状态</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">API状态</span>
              <Badge variant={stats.connectionStatus === 'connected' ? 'default' : 'destructive'}>
                {stats.connectionStatus === 'connected' ? '正常' : '异常'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">代理状态</span>
              <Badge variant="outline">已启用</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">最后检查</span>
              <span className="text-sm text-gray-600">
                {new Date().toLocaleTimeString('zh-CN')}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 最近活动 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            最近活动
          </CardTitle>
          <CardDescription>最近的文件处理活动记录</CardDescription>
        </CardHeader>
        <CardContent>
          {recentActivity.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">暂无活动记录</p>
              <p className="text-sm">开始使用脚本编辑器创建文件后，活动记录将显示在这里</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    {activity.status === 'success' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : activity.status === 'error' ? (
                      <XCircle className="h-5 w-5 text-red-600" />
                    ) : (
                      <RefreshCw className="h-5 w-5 text-blue-600 animate-spin" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-xs text-green-600">成功: {activity.success}</span>
                      <span className="text-xs text-red-600">失败: {activity.failed}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(activity.timestamp).toLocaleString('zh-CN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
<<<<<<< HEAD
      {/* 清除活动记录确认对话框 */}
      <AlertDialog open={showActivityClearDialog} onOpenChange={setShowActivityClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认清除活动记录</AlertDialogTitle>
            <AlertDialogDescription>
              此操作将清除所有创建历史记录和活动统计数据。此操作不可恢复，确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={executeClearActivityRecords} className="bg-red-600 hover:bg-red-700">
              确认清除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 清除文件数据确认对话框 */}
      <AlertDialog open={showFileDataClearDialog} onOpenChange={setShowFileDataClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认清除文件数据</AlertDialogTitle>
            <AlertDialogDescription>
              此操作将清除所有文件配置和模板数据。此操作不可恢复，确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={executeClearFileData} className="bg-amber-600 hover:bg-amber-700">
              确认清除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
=======
>>>>>>> 78e3c3bfbab2b7c223c85fb2bba6bb3f16c06f6c
    </div>
  )
}
