import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { 
  Save, 
  RotateCcw, 
  Eye, 
  Calendar, 
  User, 
  Hash, 
  FileText,
  Settings
} from 'lucide-react'

export function TemplateEditor() {
  const [template, setTemplate] = useState(`// 夸克文件处理模板
// 支持的变量：
// {{timestamp}} - 当前时间戳
// {{date}} - 当前日期 (YYYY-MM-DD)
// {{time}} - 当前时间 (HH:mm:ss)
// {{filename}} - 文件名
// {{filepath}} - 文件路径

/* 
 * 文件处理记录
 * 处理时间: {{timestamp}}
 * 处理日期: {{date}} {{time}}
 * 文件路径: {{filepath}}
 * 文件名称: {{filename}}
 */

console.log('文件处理开始 - {{date}} {{time}}');
`)

  const variables = [
    { name: '{{timestamp}}', description: '当前时间戳', icon: Hash },
    { name: '{{date}}', description: '当前日期 (YYYY-MM-DD)', icon: Calendar },
    { name: '{{time}}', description: '当前时间 (HH:mm:ss)', icon: Calendar },
    { name: '{{filename}}', description: '文件名', icon: FileText },
    { name: '{{filepath}}', description: '完整文件路径', icon: FileText },
    { name: '{{user}}', description: '当前用户名', icon: User },
  ]

  const insertVariable = (variable: string) => {
    setTemplate(prev => prev + variable)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">模板编辑器</h1>
          <p className="text-gray-600">配置文件内容插入模板</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Eye className="w-4 h-4 mr-2" />
            预览
          </Button>
          <Button variant="outline">
            <RotateCcw className="w-4 h-4 mr-2" />
            重置
          </Button>
          <Button>
            <Save className="w-4 h-4 mr-2" />
            保存模板
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>模板内容</CardTitle>
              <CardDescription>编辑要插入到文件中的内容模板</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="min-h-[400px] font-mono text-sm"
                placeholder="在此输入模板内容..."
              />
              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <span>行数: {template.split('\n').length}</span>
                <span>字符数: {template.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                插入设置
              </CardTitle>
              <CardDescription>配置内容插入的位置和方式</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">插入位置</label>
                  <select className="w-full mt-1 p-2 border rounded-md">
                    <option>文件开头</option>
                    <option>文件结尾</option>
                    <option>指定标记处</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">插入方式</label>
                  <select className="w-full mt-1 p-2 border rounded-md">
                    <option>追加内容</option>
                    <option>替换内容</option>
                    <option>插入新行</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">编码格式</label>
                  <select className="w-full mt-1 p-2 border rounded-md">
                    <option>UTF-8</option>
                    <option>GBK</option>
                    <option>ASCII</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>可用变量</CardTitle>
              <CardDescription>点击插入到模板中</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {variables.map((variable) => {
                const Icon = variable.icon
                return (
                  <div
                    key={variable.name}
                    className="p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => insertVariable(variable.name)}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <Icon className="w-4 h-4 text-blue-600" />
                      <code className="text-sm font-mono bg-blue-50 px-2 py-1 rounded">
                        {variable.name}
                      </code>
                    </div>
                    <p className="text-xs text-gray-600">{variable.description}</p>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>预览结果</CardTitle>
              <CardDescription>模板变量替换后的效果</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-3 bg-gray-50 rounded-md">
                <pre className="text-xs font-mono whitespace-pre-wrap">
{template
  .replace(/\{\{timestamp\}\}/g, Date.now().toString())
  .replace(/\{\{date\}\}/g, new Date().toISOString().split('T')[0])
  .replace(/\{\{time\}\}/g, new Date().toTimeString().split(' ')[0])
  .replace(/\{\{filename\}\}/g, 'example.txt')
  .replace(/\{\{filepath\}\}/g, 'C:\\Users\\Documents\\example.txt')
  .replace(/\{\{user\}\}/g, 'Administrator')
}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}