import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { 
  Plus, 
  FolderOpen, 
  FileText, 
  Trash2, 
  CheckCircle, 
  Search,
  Download,
  RefreshCw,
  Folder,
  File,
  FileCode,
  Archive,
  Image,
  AlertTriangle,
  Loader2,
  Copy,
  FilePlus
} from 'lucide-react'
import { quarkApi, type QuarkFile, formatFileSize, formatTime, getFileTypeIcon } from '@/lib/quark-api'
import { useNotifications } from '@/hooks/use-realtime'
import { usePersistentState } from '@/hooks/use-persistent-state'
import { CreateFileDialog } from './create-file-dialog'

interface SelectedFile {
  id: string
  name: string
  path: string
  type: 'file' | 'folder'
  selected: boolean
}

export function FileManager() {
  const { notify } = useNotifications()
  const [cookies] = usePersistentState<any[]>('quark-cookies', [])
  
  // 状态管理
  const [currentFiles, setCurrentFiles] = useState<QuarkFile[]>([])
  const [selectedFiles, setSelectedFiles] = usePersistentState<SelectedFile[]>('selected-files', [])
  const [isLoading, setIsLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchResults, setSearchResults] = useState<QuarkFile[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showCreateFileDialog, setShowCreateFileDialog] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [currentFolderId, setCurrentFolderId] = useState('0')
  const [breadcrumb, setBreadcrumb] = useState<{ id: string; name: string }[]>([{ id: '0', name: '根目录' }])
  const [cookieConfigured, setCookieConfigured] = useState(false)

  // 初始化Cookie配置
  useEffect(() => {
    console.log('🔍 检查Cookie配置:', cookies)
    
    if (cookies && cookies.length > 0) {
      console.log('✅ 发现Cookie配置，数量:', cookies.length)
      
      let cookieString = ''
      const validCookies = cookies.filter(c => c && c.status === 'valid')
      if (validCookies.length > 0) {
        console.log('✅ 发现有效Cookie:', validCookies.length, '个')
        cookieString = validCookies
          .map(cookie => `${cookie.name}=${cookie.value}`)
          .join('; ')
      } else {
        const cookieWithValue = cookies.find(c => c && c.value && c.value.includes('='))
        if (cookieWithValue) {
          console.log('✅ 发现完整Cookie字符串')
          cookieString = cookieWithValue.value
        } else {
          const allCookies = cookies.filter(c => c && c.name && c.value)
          if (allCookies.length > 0) {
            console.log('✅ 组合所有Cookie:', allCookies.length, '个')
            cookieString = allCookies
              .map(cookie => `${cookie.name}=${cookie.value}`)
              .join('; ')
          }
        }
      }

      if (cookieString) {
        console.log('🍪 设置Cookie:', cookieString.substring(0, 100) + '...')
        quarkApi.setCookie(cookieString)
        setCookieConfigured(true)
        loadFileList('0')
      } else {
        console.warn('⚠️ 无法提取有效的Cookie字符串')
        setCookieConfigured(false)
      }
    } else {
      console.log('❌ 未发现Cookie配置')
      setCookieConfigured(false)
    }
  }, [cookies])

  // 加载文件列表
  const loadFileList = async (folderId: string = '0') => {
    console.log('📂 开始加载文件列表, folderId:', folderId)
    setIsLoading(true)
    setCurrentFolderId(folderId)
    
    try {
      const response = await quarkApi.getFileList(folderId)
      console.log('📂 API响应:', response)
      
      if (response && response.status === 200 && response.code === 0) {
        const fileList = response.data?.list || []
        console.log('✅ 成功获取文件列表:', fileList.length, '个文件')
        
        setCurrentFiles(fileList)
        notify.success('加载成功', `获取到 ${fileList.length} 个文件`)
      } else {
        console.error('❌ API响应错误:', response)
        notify.error('加载失败', response?.message || '无法获取文件列表')
        setCurrentFiles([])
      }
    } catch (error) {
      console.error('❌ API请求失败:', error)
      notify.error('连接错误', '无法连接到夸克网盘，请检查Cookie配置')
      setCurrentFiles([])
    } finally {
      setIsLoading(false)
    }
  }

  // 搜索文件
  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const response = await quarkApi.searchFiles(searchKeyword)
      if (response.status === 200 && response.code === 0) {
        setSearchResults(response.data.list || [])
        notify.success('搜索完成', `找到 ${response.data.list?.length || 0} 个结果`)
      } else {
        notify.error('搜索失败', response.message || '搜索过程中发生错误')
      }
    } catch (error) {
      notify.error('搜索错误', '搜索功能暂时不可用')
    } finally {
      setIsSearching(false)
    }
  }

  // 进入文件夹
  const enterFolder = (file: QuarkFile) => {
    if (file.dir) {
      setBreadcrumb(prev => [...prev, { id: file.fid, name: file.file_name }])
      loadFileList(file.fid)
    }
  }

  // 返回上级目录
  const goBack = (targetIndex: number) => {
    const newBreadcrumb = breadcrumb.slice(0, targetIndex + 1)
    setBreadcrumb(newBreadcrumb)
    const targetId = newBreadcrumb[newBreadcrumb.length - 1].id
    loadFileList(targetId)
  }

  // 选择/取消选择文件
  const toggleFileSelection = (file: QuarkFile) => {
    const selectedFile: SelectedFile = {
      id: file.fid,
      name: file.file_name,
      path: `/${file.file_name}`,
      type: file.dir ? 'folder' : 'file',
      selected: true
    }

    setSelectedFiles(prev => {
      const exists = prev.find(f => f.id === file.fid)
      if (exists) {
        return prev.filter(f => f.id !== file.fid)
      } else {
        return [...prev, selectedFile]
      }
    })
  }

  // 下载文件
  const downloadFile = async (file: QuarkFile) => {
    if (file.dir) {
      notify.warning('无法下载', '文件夹下载功能暂未实现')
      return
    }

    try {
      const response = await quarkApi.getDownloadUrl(file.fid)
      if (response.status === 200 && response.data) {
        notify.success('下载开始', `正在下载 ${file.file_name}`)
      } else {
        notify.error('下载失败', response.message || '无法获取下载链接')
      }
    } catch (error) {
      notify.error('下载错误', '下载过程中发生错误')
    }
  }

  // 创建文件夹
  const createFolder = async () => {
    if (!newFolderName.trim()) {
      notify.warning('输入错误', '请输入文件夹名称')
      return
    }

    try {
      const response = await quarkApi.createFolder(newFolderName, currentFolderId)
      if (response.status === 200) {
        notify.success('创建成功', `文件夹 "${newFolderName}" 已创建`)
        setNewFolderName('')
        setShowAddDialog(false)
        loadFileList(currentFolderId)
      } else {
        notify.error('创建失败', response.message || '无法创建文件夹')
      }
    } catch (error) {
      notify.error('创建错误', '创建文件夹时发生错误')
    }
  }

  // 复制文件/文件夹的fid
  const copyFid = async (file: QuarkFile) => {
    try {
      await navigator.clipboard.writeText(file.fid)
      notify.success('复制成功', `${file.dir ? '文件夹' : '文件'} "${file.file_name}" 的ID已复制到剪贴板`)
    } catch (error) {
      const textArea = document.createElement('textarea')
      textArea.value = file.fid
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      notify.success('复制成功', `${file.dir ? '文件夹' : '文件'} "${file.file_name}" 的ID已复制到剪贴板`)
    }
  }

  // 删除文件
  const deleteFile = async (file: QuarkFile) => {
    try {
      const response = await quarkApi.deleteFiles([file.fid])
      if (response.status === 200) {
        notify.success('删除成功', `${file.file_name} 已删除`)
        loadFileList(currentFolderId)
        setSelectedFiles(prev => prev.filter(f => f.id !== file.fid))
      } else {
        notify.error('删除失败', response.message || '无法删除文件')
      }
    } catch (error) {
      notify.error('删除错误', '删除过程中发生错误')
    }
  }

  // 获取文件图标
  const getFileIconComponent = (file: QuarkFile) => {
    const iconProps = { className: "w-4 h-4" }
    
    if (file.dir) {
      return <Folder {...iconProps} className="w-4 h-4 text-blue-600" />
    }
    
    const ext = file.file_name.split('.').pop()?.toLowerCase()
    
    switch (ext) {
      case 'txt':
      case 'log':
        return <FileText {...iconProps} className="w-4 h-4 text-gray-600" />
      case 'json':
      case 'js':
      case 'ts':
        return <FileCode {...iconProps} className="w-4 h-4 text-green-600" />
      case 'zip':
      case 'rar':
        return <Archive {...iconProps} className="w-4 h-4 text-orange-600" />
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <Image {...iconProps} className="w-4 h-4 text-purple-600" />
      default:
        return <File {...iconProps} className="w-4 h-4 text-gray-600" />
    }
  }

  // 显示Cookie未配置的提示
  if (!cookieConfigured) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">文件管理</h1>
            <p className="text-gray-600">夸克网盘文件浏览和管理</p>
          </div>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertTriangle className="w-12 h-12 text-yellow-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Cookie配置问题</h3>
            <p className="text-gray-600 text-center mb-4">
              请先在Cookie配置页面添加有效的夸克网盘Cookie，然后返回此页面访问网盘文件。
            </p>
            <div className="space-y-3">
              <Button onClick={() => window.location.hash = '#/cookie-config'}>
                前往配置Cookie
              </Button>
              <Button variant="outline" onClick={() => window.location.hash = '#/setup-guide'}>
                查看配置指南
              </Button>
              <Button variant="outline" onClick={() => loadFileList('0')}>
                重新尝试连接
              </Button>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              <p>调试信息:</p>
              <p>Cookie数量: {cookies.length}</p>
              <p>Cookie配置状态: {cookieConfigured ? '已配置' : '未配置'}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const displayFiles = searchResults.length > 0 ? searchResults : currentFiles

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">文件管理</h1>
          <p className="text-gray-600">夸克网盘文件浏览和管理</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={() => loadFileList(currentFolderId)}>
            <RefreshCw className="w-4 h-4 mr-2" />
            刷新
          </Button>
          <Button onClick={() => setShowCreateFileDialog(true)}>
            <FilePlus className="w-4 h-4 mr-2" />
            创建文件
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                新建文件夹
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>新建文件夹</DialogTitle>
                <DialogDescription>在当前目录下创建新文件夹</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="folderName">文件夹名称</Label>
                  <Input
                    id="folderName"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="输入文件夹名称"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  取消
                </Button>
                <Button onClick={createFolder}>
                  创建
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* 面包屑导航 */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-center space-x-2">
            <FolderOpen className="w-4 h-4 text-gray-500" />
            <div className="flex items-center space-x-1">
              {breadcrumb.map((item, index) => (
                <React.Fragment key={item.id}>
                  <button
                    onClick={() => goBack(index)}
                    className="text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    {item.name}
                  </button>
                  {index < breadcrumb.length - 1 && (
                    <span className="text-gray-400">/</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 搜索栏 */}
      <Card>
        <CardContent className="py-4">
          <div className="flex space-x-3">
            <div className="flex-1">
              <Input
                placeholder="搜索文件和文件夹..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch} disabled={isSearching}>
              {isSearching ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Search className="w-4 h-4 mr-2" />
              )}
              搜索
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 文件列表 */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>
                {searchResults.length > 0 ? '搜索结果' : '文件列表'}
              </CardTitle>
              <CardDescription>
                {searchResults.length > 0 
                  ? `找到 ${searchResults.length} 个匹配项`
                  : `${displayFiles.length} 个项目`
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                  <span className="ml-2 text-gray-600">加载中...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {displayFiles.map((file, index) => (
                    <div key={`${file.fid}-${index}`} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3 flex-1">
                          <input
                            type="checkbox"
                            checked={selectedFiles.some(f => f.id === file.fid)}
                            onChange={() => toggleFileSelection(file)}
                            className="rounded"
                          />
                          {getFileIconComponent(file)}
                          <div className="flex-1">
                            <button
                              onClick={() => file.dir ? enterFolder(file) : downloadFile(file)}
                              className="text-left hover:text-blue-600"
                            >
                              <h3 className="font-medium">{file.file_name}</h3>
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Badge variant={file.dir ? 'default' : 'secondary'}>
                            {file.dir ? '文件夹' : '文件'}
                          </Badge>
                          <div className="flex space-x-1">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => copyFid(file)}
                              title={`复制${file.dir ? '文件夹' : '文件'}ID: ${file.fid}`}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            {!file.dir && (
                              <Button variant="ghost" size="sm" onClick={() => downloadFile(file)}>
                                <Download className="w-4 h-4" />
                              </Button>
                            )}
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>确认删除</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    确定要删除 "{file.file_name}" 吗？此操作无法撤销。
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => deleteFile(file)}>
                                    删除
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="text-gray-500">大小:</span>
                          <span className="ml-2">{formatFileSize(file.size)}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">创建时间:</span>
                          <span className="ml-2">{formatTime(file.created_at)}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">修改时间:</span>
                          <span className="ml-2">{formatTime(file.updated_at)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {!isLoading && displayFiles.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      <FolderOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>此文件夹为空</p>
                      <p className="text-sm mt-2">或者Cookie配置有问题</p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => loadFileList(currentFolderId)}
                      >
                        重新加载
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 侧边栏 */}
        <div className="space-y-6">
          {/* 统计信息 */}
          <Card>
            <CardHeader>
              <CardTitle>统计信息</CardTitle>
              <CardDescription>当前目录统计</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">总项目数</span>
                <span className="font-semibold">{displayFiles.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">文件夹</span>
                <span className="font-semibold text-blue-600">
                  {displayFiles.filter(f => f.dir).length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">文件</span>
                <span className="font-semibold text-green-600">
                  {displayFiles.filter(f => !f.dir).length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">已选择</span>
                <span className="font-semibold text-orange-600">
                  {selectedFiles.length}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* 批量操作 */}
          <Card>
            <CardHeader>
              <CardTitle>批量操作</CardTitle>
              <CardDescription>对选中文件执行操作</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full"
                disabled={selectedFiles.length === 0}
              >
                批量下载 ({selectedFiles.length})
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setSelectedFiles([])}
                disabled={selectedFiles.length === 0}
              >
                清空选择
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  const fileList = selectedFiles.map(f => f.path).join('\n')
                  navigator.clipboard.writeText(fileList)
                  notify.success('复制成功', '文件路径已复制到剪贴板')
                }}
                disabled={selectedFiles.length === 0}
              >
                复制路径列表
              </Button>
            </CardContent>
          </Card>

          {/* Cookie状态 */}
          <Card>
            <CardHeader>
              <CardTitle>连接状态</CardTitle>
              <CardDescription>夸克网盘连接信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-600">Cookie已配置</span>
              </div>
              <div className="text-xs text-gray-500">
                Cookie数量: {cookies.length} 个
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => window.location.hash = '#/cookie-config'}
              >
                管理Cookie
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 创建文件对话框 */}
      <CreateFileDialog
        open={showCreateFileDialog}
        onOpenChange={setShowCreateFileDialog}
        currentFolderId={currentFolderId}
        onFileCreated={() => loadFileList(currentFolderId)}
      />
    </div>
  )
}
