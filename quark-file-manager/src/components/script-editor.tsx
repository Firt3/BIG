import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  FolderPlus, 
  Play, 
  Save, 
  Settings, 
  Folder, 
  CheckCircle, 
  XCircle, 
  Clock,
  RefreshCw,
  Trash2,
  Plus
} from 'lucide-react'
import { quarkApi } from '@/lib/quark-api'
import { useNotifications } from '@/hooks/use-realtime'

interface FolderConfig {
  targetPath: string
  folderName: string
  batchMode: boolean
  count: number
  startNumber: number
  prefix: string
  suffix: string
  createInAllSubfolders: boolean
  skipIfExists: boolean
}

interface CreationResult {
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

export function ScriptEditor() {
  const { notify } = useNotifications()
  const [config, setConfig] = useState<FolderConfig>({
    targetPath: '0',
    folderName: '新建文件夹',
    batchMode: false,
    prefix: '',
    suffix: '',
    count: 5,
    startNumber: 1,
    createInAllSubfolders: false,
    skipIfExists: true
  })
  
  const [isCreating, setIsCreating] = useState(false)
  const [creationHistory, setCreationHistory] = useState<CreationResult[]>([])

  // 保存创建历史到localStorage
  const saveCreationHistory = (history: CreationResult[]) => {
    localStorage.setItem('creation-history', JSON.stringify(history))
    setCreationHistory(history)
  }

  // 加载创建历史
  useEffect(() => {
    const savedHistory = localStorage.getItem('creation-history')
    if (savedHistory) {
      try {
        setCreationHistory(JSON.parse(savedHistory))
      } catch (error) {
        console.error('加载创建历史失败:', error)
      }
    }
  }, [])

  // 检查文件是否存在
  const checkFileExists = async (fileName: string, parentFolderId: string): Promise<boolean> => {
    try {
      const response = await quarkApi.getFileList(parentFolderId)
      if (response.status === 200 && response.code === 0) {
        return response.data.list.some(file => file.file_name === fileName)
      }
      return false
    } catch (error) {
      console.error('检查文件存在性失败:', error)
      return false
    }
  }

  // 获取直接子文件夹（不递归）
  const getAllSubfolders = async (parentFolderId: string): Promise<string[]> => {
    try {
      const response = await quarkApi.getFileList(parentFolderId)
      if (response.status === 200 && response.code === 0) {
        const subfolders = response.data.list
          .filter(file => file.dir)
          .map(folder => folder.fid)
        
        // 只返回直接子文件夹，不递归
        return [parentFolderId, ...subfolders]
      }
      return [parentFolderId]
    } catch (error) {
      console.error('获取子文件夹失败:', error)
      return [parentFolderId]
    }
  }

  // 在指定文件夹中创建文件
  const createFileInFolder = async (fileName: string, folderId: string, folderPath: string = ''): Promise<{ name: string; success: boolean; error?: string }> => {
    const fullName = folderPath ? `${folderPath}/${fileName}` : fileName
    
    try {
      // 如果启用了跳过重名文件检查
      if (config.skipIfExists) {
        const exists = await checkFileExists(fileName, folderId)
        if (exists) {
          return { 
            name: fullName, 
            success: false, 
            error: '文件已存在，已跳过' 
          }
        }
      }

      const result = await quarkApi.createFile(fileName, folderId)
      
      if (result.status === 200 && result.code === 0) {
        return { name: fullName, success: true }
      } else {
        return { name: fullName, success: false, error: result.message }
      }
    } catch (error) {
      return { 
        name: fullName, 
        success: false, 
        error: error instanceof Error ? error.message : '未知错误' 
      }
    }
  }

  // 创建文件夹
  const createFolders = async () => {
    setIsCreating(true)
    const startTime = Date.now()
    
    const creationId = `create_${Date.now()}`
    const newCreation: CreationResult = {
      id: creationId,
      timestamp: startTime,
      status: 'running',
      results: []
    }
    
    const updatedHistory = [newCreation, ...creationHistory]
    saveCreationHistory(updatedHistory)
    
    try {
      let results: Array<{ name: string; success: boolean; error?: string }> = []
      
      // 获取目标文件夹列表
      let targetFolders: string[] = []
      
      if (config.createInAllSubfolders) {
        notify.info('扫描中', '正在扫描所有子文件夹...')
        const allFolders = await getAllSubfolders(config.targetPath)
        // 排除根目录，只保留子文件夹
        targetFolders = allFolders.filter(folderId => folderId !== config.targetPath)
        notify.info('扫描完成', `找到 ${targetFolders.length} 个子文件夹`)
      } else {
        // 只在目标路径中创建
        targetFolders = [config.targetPath]
      }

      // 生成要创建的文件名列表
      let fileNames: string[] = []
      if (config.batchMode) {
        fileNames = Array.from({ length: config.count }, (_, i) => {
          const num = config.startNumber + i
          return `${config.prefix}${config.folderName}${num}${config.suffix}`
        })
      } else {
        fileNames = [`${config.prefix}${config.folderName}${config.suffix}`]
      }

      // 在每个目标文件夹中创建文件
      for (const folderId of targetFolders) {
        // 获取文件夹路径信息用于显示
        let folderPath = ''
        if (folderId !== config.targetPath) {
          try {
            const folderInfo = await quarkApi.getFileDetail(folderId)
            if (folderInfo.status === 200) {
              folderPath = folderInfo.data.file_name
            }
          } catch (error) {
            folderPath = `文件夹${folderId}`
          }
        }

        for (const fileName of fileNames) {
          const result = await createFileInFolder(fileName, folderId, folderPath)
          results.push(result)
          
          // 添加延迟避免请求过快
          await new Promise(resolve => setTimeout(resolve, 300))
        }
      }
      
      const endTime = Date.now()
      const totalTime = endTime - startTime
      
      const finalCreation: CreationResult = {
        ...newCreation,
        status: results.every(r => r.success) ? 'success' : 'error',
        results,
        totalTime
      }
      
      const updatedHistory = [finalCreation, ...creationHistory.filter(c => c.id !== creationId)]
      saveCreationHistory(updatedHistory)
      
      const successCount = results.filter(r => r.success).length
      const failCount = results.length - successCount
      const skippedCount = results.filter(r => !r.success && r.error?.includes('已存在')).length
      
      if (failCount === 0) {
        notify.success('创建成功', `成功创建 ${successCount} 个文件`)
      } else if (skippedCount > 0) {
        notify.warning('部分跳过', `成功: ${successCount}, 跳过: ${skippedCount}, 失败: ${failCount - skippedCount}`)
      } else {
        notify.warning('部分失败', `成功: ${successCount}, 失败: ${failCount}`)
      }
      
    } catch (error) {
      const finalCreation: CreationResult = {
        ...newCreation,
        status: 'error',
        results: [{ 
          name: '创建操作', 
          success: false, 
          error: error instanceof Error ? error.message : '未知错误' 
        }]
      }
      
      const updatedHistory = [finalCreation, ...creationHistory.filter(c => c.id !== creationId)]
      saveCreationHistory(updatedHistory)
      
      notify.error('创建失败', '文件创建过程中发生错误')
    } finally {
      setIsCreating(false)
    }
  }

  // 保存配置
  const saveConfig = () => {
    localStorage.setItem('folderConfig', JSON.stringify(config))
    notify.success('保存成功', '配置已保存到本地')
  }

  // 加载配置
  useEffect(() => {
    const saved = localStorage.getItem('folderConfig')
    if (saved) {
      try {
        setConfig(JSON.parse(saved))
      } catch (error) {
        console.error('加载配置失败:', error)
      }
    }
  }, [])

  // 获取预览名称
  const getPreviewNames = () => {
    let names: string[] = []
    
    if (config.batchMode) {
      names = Array.from({ length: Math.min(config.count, 3) }, (_, i) => {
        const num = config.startNumber + i
        return `${config.prefix}${config.folderName}${num}${config.suffix}`
      })
    } else {
      names = [`${config.prefix}${config.folderName}${config.suffix}`]
    }
    
    return names
  }

  // 获取预览描述
  const getPreviewDescription = () => {
    let description = []
    
    if (config.createInAllSubfolders) {
      description.push('仅在子文件夹中创建')
    } else {
      description.push('仅在目标路径中创建')
    }
    
    if (config.skipIfExists) {
      description.push('跳过重名文件')
    } else {
      description.push('覆盖重名文件')
    }
    
    return description.join(' • ')
  }

  // 清空历史记录
  const clearHistory = () => {
    saveCreationHistory([])
    notify.success('清空成功', '历史记录已清空')
  }

  return (
    <div className="p-6 space-y-6">
      {/* 头部区域 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">文件批量创建</h1>
          <p className="text-gray-600">简单快捷的夸克网盘文件批量创建工具，支持在多个文件夹中批量创建</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={saveConfig}>
            <Save className="w-4 h-4 mr-2" />
            保存配置
          </Button>
          <Button 
            onClick={createFolders} 
            disabled={isCreating}
            className="bg-green-600 hover:bg-green-700"
          >
            {isCreating ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                创建中...
              </>
            ) : (
              <>
                <FolderPlus className="w-4 h-4 mr-2" />
                开始创建
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 左侧配置面板 */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                创建配置
              </CardTitle>
              <CardDescription>
                配置文件创建参数
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 目标路径 */}
              <div className="space-y-2">
                <Label htmlFor="targetPath">目标路径 *</Label>
                <Input
                  id="targetPath"
                  value={config.targetPath}
                  onChange={(e) => setConfig(prev => ({ ...prev, targetPath: e.target.value }))}
                  placeholder="输入文件夹ID"
                />
                <p className="text-xs text-muted-foreground">
                  输入夸克网盘的文件夹ID，0表示根目录
                </p>
              </div>

              <Separator />

              {/* 批量模式开关 */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>批量创建</Label>
                  <p className="text-sm text-muted-foreground">
                    一次创建多个文件
                  </p>
                </div>
                <Switch
                  checked={config.batchMode}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, batchMode: checked }))}
                />
              </div>

              {/* 文件名称 */}
              <div className="space-y-2">
                <Label htmlFor="folderName">基础名称</Label>
                <Input
                  id="folderName"
                  value={config.folderName}
                  onChange={(e) => setConfig(prev => ({ ...prev, folderName: e.target.value }))}
                  placeholder="输入文件名称"
                />
              </div>

              {/* 前缀和后缀 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prefix">前缀</Label>
                  <Input
                    id="prefix"
                    value={config.prefix}
                    onChange={(e) => setConfig(prev => ({ ...prev, prefix: e.target.value }))}
                    placeholder="前缀"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="suffix">后缀</Label>
                  <Input
                    id="suffix"
                    value={config.suffix}
                    onChange={(e) => setConfig(prev => ({ ...prev, suffix: e.target.value }))}
                    placeholder="后缀"
                  />
                </div>
              </div>

              {/* 批量模式配置 */}
              {config.batchMode && (
                <>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="count">创建数量</Label>
                      <Input
                        id="count"
                        type="number"
                        min="1"
                        max="50"
                        value={config.count}
                        onChange={(e) => setConfig(prev => ({ ...prev, count: parseInt(e.target.value) || 1 }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="startNumber">起始编号</Label>
                      <Input
                        id="startNumber"
                        type="number"
                        min="0"
                        value={config.startNumber}
                        onChange={(e) => setConfig(prev => ({ ...prev, startNumber: parseInt(e.target.value) || 1 }))}
                      />
                    </div>
                  </div>
                </>
              )}

              <Separator />

              {/* 高级选项 */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">高级选项</Label>
                
                {/* 在所有子文件夹中创建 */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm">在所有子文件夹中创建</Label>
                    <p className="text-xs text-muted-foreground">
                      仅在目标路径下的子文件夹中创建，不在根目录创建
                    </p>
                  </div>
                  <Switch
                    checked={config.createInAllSubfolders}
                    onCheckedChange={(checked) => setConfig(prev => ({ ...prev, createInAllSubfolders: checked }))}
                  />
                </div>

                {/* 跳过重名文件 */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm">跳过重名文件</Label>
                    <p className="text-xs text-muted-foreground">
                      如果文件夹中已存在同名文件则跳过创建
                    </p>
                  </div>
                  <Switch
                    checked={config.skipIfExists}
                    onCheckedChange={(checked) => setConfig(prev => ({ ...prev, skipIfExists: checked }))}
                  />
                </div>
              </div>

              {/* 命名预览 */}
              <div className="space-y-2">
                <Label>预览</Label>
                <div className="p-3 bg-muted rounded-md space-y-3">
                  <div className="space-y-2">
                    {getPreviewNames().map((name, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <Folder className="h-4 w-4 text-blue-500" />
                        <span className="font-mono">{name}</span>
                      </div>
                    ))}
                    {config.batchMode && config.count > 3 && (
                      <div className="text-xs text-muted-foreground">
                        ... 还有 {config.count - 3} 个文件
                      </div>
                    )}
                  </div>
                  
                  <div className="pt-2 border-t border-muted-foreground/20">
                    <div className="text-xs text-muted-foreground">
                      {getPreviewDescription()}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 右侧创建历史 */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    创建历史
                  </CardTitle>
                  <CardDescription>
                    查看文件创建的历史记录和结果
                  </CardDescription>
                </div>
                {creationHistory.length > 0 && (
                  <Button variant="outline" size="sm" onClick={clearHistory}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    清空历史
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {creationHistory.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FolderPlus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">暂无创建记录</p>
                  <p className="text-sm">点击"开始创建"按钮创建文件</p>
                </div>
              ) : (
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {creationHistory.map((creation) => (
                      <div key={creation.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            {creation.status === 'running' && (
                              <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />
                            )}
                            {creation.status === 'success' && (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            )}
                            {creation.status === 'error' && (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="font-medium">
                              {new Date(creation.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={
                              creation.status === 'success' ? 'default' :
                              creation.status === 'error' ? 'destructive' : 'secondary'
                            }>
                              {creation.status === 'running' ? '创建中' :
                               creation.status === 'success' ? '成功' : '失败'}
                            </Badge>
                            {creation.totalTime && (
                              <Badge variant="outline">
                                {creation.totalTime}ms
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {creation.results.length > 0 && (
                          <div className="space-y-2">
                            {creation.results.map((result, index) => (
                              <div key={index} className="flex items-center gap-2 text-sm">
                                {result.success ? (
                                  <CheckCircle className="h-3 w-3 text-green-500" />
                                ) : (
                                  <XCircle className="h-3 w-3 text-red-500" />
                                )}
                                <span className="font-mono">{result.name}</span>
                                {result.error && (
                                  <span className="text-red-500 text-xs">
                                    - {result.error}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}