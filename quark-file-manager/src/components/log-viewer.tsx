import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Info,
  XCircle
} from 'lucide-react'

export function LogViewer() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('all')

  const logs = [
    {
      id: 1,
      timestamp: '2024-01-20 11:30:25',
      level: 'success',
      message: '成功处理文件: C:\\Users\\Documents\\config.json',
      details: '插入内容长度: 156字符, 处理耗时: 0.02秒'
    },
    {
      id: 2,
      timestamp: '2024-01-20 11:30:23',
      level: 'success',
      message: '成功处理文件: C:\\Users\\Documents\\data.txt',
      details: '插入内容长度: 89字符, 处理耗时: 0.01秒'
    },
    {
      id: 3,
      timestamp: '2024-01-20 11:30:20',
      level: 'error',
      message: '文件处理失败: C:\\Users\\Documents\\logs\\error.log',
      details: '错误原因: 权限不足，无法写入文件'
    },
    {
      id: 4,
      timestamp: '2024-01-20 11:30:18',
      level: 'warning',
      message: '文件不存在: C:\\Users\\Documents\\temp\\backup.json',
      details: '跳过处理，建议检查文件路径配置'
    },
    {
      id: 5,
      timestamp: '2024-01-20 11:30:15',
      level: 'info',
      message: '开始批量处理文件，共4个文件',
      details: 'Cookie验证成功，模板加载完成'
    }
  ]

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'success':
        return <Badge className="bg-green-100 text-green-800">成功</Badge>
      case 'error':
        return <Badge variant="destructive">错误</Badge>
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-800">警告</Badge>
      case 'info':
        return <Badge variant="outline">信息</Badge>
      default:
        return <Badge variant="secondary">未知</Badge>
    }
  }

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-600" />
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />
      case 'info':
        return <Info className="w-4 h-4 text-blue-600" />
      default:
        return <Info className="w-4 h-4 text-gray-400" />
    }
  }

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesLevel = selectedLevel === 'all' || log.level === selectedLevel
    return matchesSearch && matchesLevel
  })

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">操作日志</h1>
          <p className="text-gray-600">查看文件处理的详细记录</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            刷新
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            导出日志
          </Button>
          <Button variant="outline" size="sm">
            <Trash2 className="w-4 h-4 mr-2" />
            清空日志
          </Button>
        </div>
      </div>

      {/* 过滤控制 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            日志过滤
          </CardTitle>
          <CardDescription>筛选和搜索日志记录</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="搜索日志内容..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="md:w-48">
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                <option value="all">所有级别</option>
                <option value="success">成功</option>
                <option value="error">错误</option>
                <option value="warning">警告</option>
                <option value="info">信息</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 日志列表 */}
      <Card>
        <CardHeader>
          <CardTitle>日志记录</CardTitle>
          <CardDescription>
            显示 {filteredLogs.length} 条记录，共 {logs.length} 条
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredLogs.map((log) => (
              <div key={log.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    {getLevelIcon(log.level)}
                    <div className="flex-1">
                      <p className="font-medium text-sm">{log.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{log.timestamp}</p>
                    </div>
                  </div>
                  {getLevelBadge(log.level)}
                </div>
                <div className="ml-7">
                  <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                    {log.details}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 统计信息 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">成功</p>
                <p className="text-lg font-semibold text-green-600">
                  {logs.filter(l => l.level === 'success').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">错误</p>
                <p className="text-lg font-semibold text-red-600">
                  {logs.filter(l => l.level === 'error').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">警告</p>
                <p className="text-lg font-semibold text-yellow-600">
                  {logs.filter(l => l.level === 'warning').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Info className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">信息</p>
                <p className="text-lg font-semibold text-blue-600">
                  {logs.filter(l => l.level === 'info').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}