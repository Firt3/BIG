import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, FileText, FileCode, File, Image, Archive } from 'lucide-react'
import { quarkApi } from '@/lib/quark-api'
import { useNotifications } from '@/hooks/use-realtime'

interface CreateFileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentFolderId: string
  onFileCreated: () => void
}

interface FileTemplate {
  name: string
  extension: string
  content: string
  icon: React.ReactNode
  description: string
}

const fileTemplates: FileTemplate[] = [
  {
    name: '文本文件',
    extension: 'txt',
    content: '',
    icon: <FileText className="w-4 h-4" />,
    description: '纯文本文件'
  },
  {
    name: 'Markdown文档',
    extension: 'md',
    content: '# 新文档\n\n这是一个Markdown文档。\n\n## 内容\n\n在这里添加您的内容...',
    icon: <FileText className="w-4 h-4" />,
    description: 'Markdown格式文档'
  },
  {
    name: 'JSON文件',
    extension: 'json',
    content: '{\n  "name": "新文件",\n  "version": "1.0.0",\n  "description": ""\n}',
    icon: <FileCode className="w-4 h-4" />,
    description: 'JSON数据文件'
  },
  {
    name: 'HTML文件',
    extension: 'html',
    content: '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <title>新页面</title>\n</head>\n<body>\n    <h1>欢迎</h1>\n    <p>这是一个新的HTML页面。</p>\n</body>\n</html>',
    icon: <FileCode className="w-4 h-4" />,
    description: 'HTML网页文件'
  },
  {
    name: 'CSS文件',
    extension: 'css',
    content: '/* 样式表 */\nbody {\n    font-family: Arial, sans-serif;\n    margin: 0;\n    padding: 20px;\n    background-color: #f5f5f5;\n}\n\nh1 {\n    color: #333;\n    text-align: center;\n}',
    icon: <FileCode className="w-4 h-4" />,
    description: 'CSS样式文件'
  },
  {
    name: 'JavaScript文件',
    extension: 'js',
    content: '// JavaScript文件\nconsole.log("Hello, World!");\n\n// 在这里添加您的代码...',
    icon: <FileCode className="w-4 h-4" />,
    description: 'JavaScript脚本文件'
  }
]

export function CreateFileDialog({ open, onOpenChange, currentFolderId, onFileCreated }: CreateFileDialogProps) {
  const { notify } = useNotifications()
  const [fileName, setFileName] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState<FileTemplate | null>(null)
  const [fileContent, setFileContent] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [customExtension, setCustomExtension] = useState('')

  // 重置表单
  const resetForm = () => {
    setFileName('')
    setSelectedTemplate(null)
    setFileContent('')
    setCustomExtension('')
  }

  // 处理模板选择
  const handleTemplateSelect = (templateName: string) => {
    const template = fileTemplates.find(t => t.name === templateName)
    if (template) {
      setSelectedTemplate(template)
      setFileContent(template.content)
      // 如果文件名为空，设置默认文件名
      if (!fileName) {
        setFileName(`新文件.${template.extension}`)
      }
    } else if (templateName === 'custom') {
      setSelectedTemplate(null)
      setFileContent('')
    }
  }

  // 获取最终文件名
  const getFinalFileName = () => {
    if (!fileName) return ''
    
    // 如果选择了模板且文件名没有扩展名，自动添加扩展名
    if (selectedTemplate && !fileName.includes('.')) {
      return `${fileName}.${selectedTemplate.extension}`
    }
    
    // 如果是自定义类型且有自定义扩展名
    if (!selectedTemplate && customExtension && !fileName.includes('.')) {
      return `${fileName}.${customExtension}`
    }
    
    return fileName
  }

  // 创建文件
  const handleCreateFile = async () => {
    const finalFileName = getFinalFileName()
    
    if (!finalFileName.trim()) {
      notify.warning('输入错误', '请输入文件名')
      return
    }

    setIsCreating(true)
    try {
      const response = await quarkApi.createFile(
        finalFileName,
        currentFolderId,
        fileContent,
        selectedTemplate?.extension
      )
      
      if (response.status === 200 && response.code === 0) {
        notify.success('创建成功', `文件 "${finalFileName}" 已创建`)
        resetForm()
        onOpenChange(false)
        onFileCreated()
      } else {
        notify.error('创建失败', response.message || '无法创建文件')
      }
    } catch (error) {
      console.error('创建文件失败:', error)
      notify.error('创建错误', '创建文件时发生错误')
    } finally {
      setIsCreating(false)
    }
  }

  // 处理对话框关闭
  const handleClose = () => {
    if (!isCreating) {
      resetForm()
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <File className="w-5 h-5" />
            <span>创建新文件</span>
          </DialogTitle>
          <DialogDescription>
            在当前目录下创建新文件，可以选择模板或自定义内容
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* 文件名输入 */}
          <div className="space-y-2">
            <Label htmlFor="fileName">文件名</Label>
            <Input
              id="fileName"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="输入文件名"
              disabled={isCreating}
            />
            {getFinalFileName() !== fileName && (
              <p className="text-sm text-gray-500">
                最终文件名: {getFinalFileName()}
              </p>
            )}
          </div>

          {/* 文件模板选择 */}
          <div className="space-y-2">
            <Label>文件类型</Label>
            <Select onValueChange={handleTemplateSelect} disabled={isCreating}>
              <SelectTrigger>
                <SelectValue placeholder="选择文件类型或模板" />
              </SelectTrigger>
              <SelectContent>
                {fileTemplates.map((template) => (
                  <SelectItem key={template.name} value={template.name}>
                    <div className="flex items-center space-x-2">
                      {template.icon}
                      <div>
                        <div className="font-medium">{template.name}</div>
                        <div className="text-xs text-gray-500">{template.description}</div>
                      </div>
                    </div>
                  </SelectItem>
                ))}
                <SelectItem value="custom">
                  <div className="flex items-center space-x-2">
                    <File className="w-4 h-4" />
                    <div>
                      <div className="font-medium">自定义类型</div>
                      <div className="text-xs text-gray-500">自定义文件类型和内容</div>
                    </div>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 自定义扩展名 */}
          {!selectedTemplate && (
            <div className="space-y-2">
              <Label htmlFor="customExtension">文件扩展名（可选）</Label>
              <Input
                id="customExtension"
                value={customExtension}
                onChange={(e) => setCustomExtension(e.target.value)}
                placeholder="例如: txt, json, md"
                disabled={isCreating}
              />
            </div>
          )}

          {/* 文件内容编辑 */}
          <div className="space-y-2">
            <Label htmlFor="fileContent">文件内容</Label>
            <Textarea
              id="fileContent"
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              placeholder="输入文件内容（可选）"
              rows={8}
              disabled={isCreating}
              className="font-mono text-sm"
            />
            <p className="text-xs text-gray-500">
              提示: 可以留空创建空文件，或输入初始内容
            </p>
          </div>

          {/* 模板信息显示 */}
          {selectedTemplate && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-2">
                {selectedTemplate.icon}
                <span className="font-medium text-blue-900">{selectedTemplate.name}</span>
              </div>
              <p className="text-sm text-blue-700">{selectedTemplate.description}</p>
              <p className="text-xs text-blue-600 mt-1">
                扩展名: .{selectedTemplate.extension}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={isCreating}
          >
            取消
          </Button>
          <Button 
            onClick={handleCreateFile}
            disabled={isCreating || !fileName.trim()}
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                创建中...
              </>
            ) : (
              '创建文件'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}