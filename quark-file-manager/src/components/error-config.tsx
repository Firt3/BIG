import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { 
  Save, 
  RotateCcw, 
  AlertTriangle, 
  Settings, 
  Bell,
  RefreshCw,
  Mail,
  MessageSquare
} from 'lucide-react'

export function ErrorConfig() {
  const [config, setConfig] = useState({
    retryEnabled: true,
    maxRetries: 3,
    retryDelay: 1000,
    logLevel: 'error',
    notificationEnabled: true,
    emailNotification: false,
    webhookNotification: false,
    stopOnError: false,
    backupEnabled: true,
    emailAddress: '',
    webhookUrl: ''
  })

  const handleConfigChange = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">错误处理配置</h1>
          <p className="text-gray-600">配置异常情况的处理策略和通知方式</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <RotateCcw className="w-4 h-4 mr-2" />
            重置配置
          </Button>
          <Button>
            <Save className="w-4 h-4 mr-2" />
            保存配置
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 重试机制配置 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <RefreshCw className="w-5 h-5 mr-2" />
              重试机制
            </CardTitle>
            <CardDescription>配置失败时的重试策略</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">启用重试</label>
              <Switch
                checked={config.retryEnabled}
                onCheckedChange={(checked) => handleConfigChange('retryEnabled', checked)}
              />
            </div>
            
            {config.retryEnabled && (
              <>
                <div>
                  <label className="text-sm font-medium">最大重试次数</label>
                  <Input
                    type="number"
                    value={config.maxRetries}
                    onChange={(e) => handleConfigChange('maxRetries', parseInt(e.target.value))}
                    className="mt-1"
                    min="1"
                    max="10"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">重试间隔 (毫秒)</label>
                  <Input
                    type="number"
                    value={config.retryDelay}
                    onChange={(e) => handleConfigChange('retryDelay', parseInt(e.target.value))}
                    className="mt-1"
                    min="100"
                    step="100"
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">遇到错误时停止</label>
              <Switch
                checked={config.stopOnError}
                onCheckedChange={(checked) => handleConfigChange('stopOnError', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* 日志配置 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="w-5 h-5 mr-2" />
              日志配置
            </CardTitle>
            <CardDescription>设置日志记录的详细程度</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">日志级别</label>
              <select
                value={config.logLevel}
                onChange={(e) => handleConfigChange('logLevel', e.target.value)}
                className="w-full mt-1 p-2 border rounded-md"
              >
                <option value="error">仅错误</option>
                <option value="warning">警告及以上</option>
                <option value="info">信息及以上</option>
                <option value="debug">调试模式</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">启用文件备份</label>
              <Switch
                checked={config.backupEnabled}
                onCheckedChange={(checked) => handleConfigChange('backupEnabled', checked)}
              />
            </div>

            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">建议设置</p>
                  <p>启用文件备份可以在处理失败时恢复原始文件</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 通知配置 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="w-5 h-5 mr-2" />
              通知设置
            </CardTitle>
            <CardDescription>配置错误发生时的通知方式</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">启用通知</label>
              <Switch
                checked={config.notificationEnabled}
                onCheckedChange={(checked) => handleConfigChange('notificationEnabled', checked)}
              />
            </div>

            {config.notificationEnabled && (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <label className="text-sm font-medium">邮件通知</label>
                  </div>
                  <Switch
                    checked={config.emailNotification}
                    onCheckedChange={(checked) => handleConfigChange('emailNotification', checked)}
                  />
                </div>

                {config.emailNotification && (
                  <div>
                    <label className="text-sm font-medium">邮箱地址</label>
                    <Input
                      type="email"
                      value={config.emailAddress}
                      onChange={(e) => handleConfigChange('emailAddress', e.target.value)}
                      placeholder="your@email.com"
                      className="mt-1"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4" />
                    <label className="text-sm font-medium">Webhook通知</label>
                  </div>
                  <Switch
                    checked={config.webhookNotification}
                    onCheckedChange={(checked) => handleConfigChange('webhookNotification', checked)}
                  />
                </div>

                {config.webhookNotification && (
                  <div>
                    <label className="text-sm font-medium">Webhook URL</label>
                    <Input
                      type="url"
                      value={config.webhookUrl}
                      onChange={(e) => handleConfigChange('webhookUrl', e.target.value)}
                      placeholder="https://your-webhook-url.com"
                      className="mt-1"
                    />
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* 错误处理规则 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              错误处理规则
            </CardTitle>
            <CardDescription>针对不同错误类型的处理策略</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">文件不存在</p>
                  <p className="text-xs text-gray-500">跳过处理并记录警告</p>
                </div>
                <Badge variant="outline">跳过</Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">权限不足</p>
                  <p className="text-xs text-gray-500">尝试提升权限后重试</p>
                </div>
                <Badge className="bg-yellow-100 text-yellow-800">重试</Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Cookie过期</p>
                  <p className="text-xs text-gray-500">停止处理并发送通知</p>
                </div>
                <Badge variant="destructive">停止</Badge>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">网络错误</p>
                  <p className="text-xs text-gray-500">等待后重试，最多3次</p>
                </div>
                <Badge className="bg-blue-100 text-blue-800">重试</Badge>
              </div>
            </div>

            <Button variant="outline" className="w-full">
              自定义错误规则
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* 配置预览 */}
      <Card>
        <CardHeader>
          <CardTitle>配置预览</CardTitle>
          <CardDescription>当前错误处理配置的JSON格式预览</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-gray-50 p-4 rounded-lg overflow-auto">
            {JSON.stringify(config, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}