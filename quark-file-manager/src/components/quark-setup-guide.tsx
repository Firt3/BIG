import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  AlertTriangle, 
  CheckCircle, 
  ExternalLink, 
  Copy, 
  Globe,
  Shield,
  Key,
  Info
} from 'lucide-react'

export function QuarkSetupGuide() {
  const [copiedStep, setCopiedStep] = useState<number | null>(null)

  const copyToClipboard = (text: string, stepIndex: number) => {
    navigator.clipboard.writeText(text)
    setCopiedStep(stepIndex)
    setTimeout(() => setCopiedStep(null), 2000)
  }

  const setupSteps = [
    {
      title: '1. 打开夸克网盘',
      description: '在浏览器中访问夸克网盘官网',
      action: 'https://pan.quark.cn',
      actionText: '访问夸克网盘',
      icon: <Globe className="w-5 h-5" />
    },
    {
      title: '2. 登录账户',
      description: '使用您的夸克账户登录',
      action: '确保登录状态正常，能够正常访问网盘文件',
      actionText: '登录提示',
      icon: <Shield className="w-5 h-5" />
    },
    {
      title: '3. 获取Cookie',
      description: '打开浏览器开发者工具获取Cookie',
      action: `1. 按F12打开开发者工具
2. 切换到Network(网络)标签
3. 刷新页面
4. 找到任意请求，查看Request Headers
5. 复制Cookie字段的值`,
      actionText: '复制步骤',
      icon: <Key className="w-5 h-5" />
    },
    {
      title: '4. 配置Cookie',
      description: '在本应用的Cookie配置页面添加获取的Cookie',
      action: '将获取的Cookie信息添加到Cookie配置页面',
      actionText: '前往配置',
      icon: <CheckCircle className="w-5 h-5" />
    }
  ]

  const importantCookies = [
    { name: '__pus', description: '用户会话标识' },
    { name: '__puus', description: '用户认证信息' },
    { name: 'q_c1', description: '客户端标识' },
    { name: 'session_token', description: '会话令牌' },
    { name: 'csrf_token', description: 'CSRF保护令牌' }
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">夸克网盘配置指南</h1>
          <p className="text-gray-600">如何获取和配置夸克网盘访问权限</p>
        </div>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>重要说明：</strong>由于浏览器安全限制，直接访问夸克网盘API可能遇到CORS跨域问题。
          本应用已集成代理服务来解决此问题，但仍需要有效的Cookie来进行身份验证。
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 配置步骤 */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>配置步骤</CardTitle>
              <CardDescription>按照以下步骤获取夸克网盘访问权限</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {setupSteps.map((step, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      {step.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{step.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                      <div className="mt-3">
                        {step.title.includes('夸克网盘') ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => window.open(step.action, '_blank')}
                          >
                            <ExternalLink className="w-4 h-4 mr-2" />
                            {step.actionText}
                          </Button>
                        ) : step.title.includes('Cookie配置') ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => window.location.hash = '#/cookie-config'}
                          >
                            {step.actionText}
                          </Button>
                        ) : (
                          <div className="bg-gray-50 p-3 rounded text-xs font-mono whitespace-pre-line">
                            {step.action}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="ml-2"
                              onClick={() => copyToClipboard(step.action, index)}
                            >
                              {copiedStep === index ? (
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* 重要Cookie说明 */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>重要Cookie字段</CardTitle>
              <CardDescription>需要特别关注的Cookie字段</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {importantCookies.map((cookie, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded">
                    <div>
                      <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                        {cookie.name}
                      </code>
                      <p className="text-xs text-gray-600 mt-1">{cookie.description}</p>
                    </div>
                    <Badge variant="outline">必需</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>技术说明</CardTitle>
              <CardDescription>关于CORS和代理的技术细节</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>CORS限制：</strong>浏览器的同源策略阻止直接访问夸克网盘API。
                  本应用使用CORS代理服务来解决此问题。
                </AlertDescription>
              </Alert>
              
              <div className="text-sm space-y-2">
                <p><strong>当前策略：</strong></p>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>优先尝试真实API调用（通过代理）</li>
                  <li>如果代理不可用，自动切换到其他代理</li>
                  <li>所有代理都失败时，使用模拟数据（开发环境）</li>
                  <li>支持多个公共CORS代理服务</li>
                </ul>
              </div>

              <div className="bg-blue-50 p-3 rounded text-sm">
                <p className="font-medium text-blue-900">生产环境建议：</p>
                <p className="text-blue-800">
                  部署自己的CORS代理服务器，或使用服务端API来避免浏览器限制。
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>常见问题</CardTitle>
          <CardDescription>配置过程中可能遇到的问题和解决方案</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border-l-4 border-yellow-400 pl-4">
              <h4 className="font-medium">Q: Cookie获取后很快失效怎么办？</h4>
              <p className="text-sm text-gray-600 mt-1">
                A: 夸克网盘的Cookie有时效性，建议定期更新。可以在Cookie配置页面设置过期提醒。
              </p>
            </div>
            
            <div className="border-l-4 border-blue-400 pl-4">
              <h4 className="font-medium">Q: 显示"网络请求失败，使用模拟数据"是什么意思？</h4>
              <p className="text-sm text-gray-600 mt-1">
                A: 这表示无法连接到真实的夸克网盘API，应用回退到模拟数据模式。请检查网络连接和Cookie配置。
              </p>
            </div>
            
            <div className="border-l-4 border-green-400 pl-4">
              <h4 className="font-medium">Q: 如何验证Cookie是否有效？</h4>
              <p className="text-sm text-gray-600 mt-1">
                A: 在Cookie配置页面，有效的Cookie会显示绿色"有效"标识。也可以在文件管理页面测试是否能正常加载文件列表。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}