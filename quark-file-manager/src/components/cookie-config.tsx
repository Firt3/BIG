import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Plus, Edit, Trash2, Copy, CheckCircle, AlertTriangle, Upload, Download } from 'lucide-react'
import { useNotifications } from '@/hooks/use-realtime'
import { usePersistentState } from '@/hooks/use-persistent-state'

interface Cookie {
  id: number
  domain: string
  name: string
  value: string
  expires: string
  status: 'valid' | 'expired' | 'invalid'
  httpOnly?: boolean
  secure?: boolean
  sameSite?: 'Strict' | 'Lax' | 'None'
}

export function CookieConfig() {
  const { notify } = useNotifications()
  const [cookies, setCookies] = usePersistentState<Cookie[]>('quark-cookies', [])

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCookie, setEditingCookie] = useState<Cookie | null>(null)
  const [newCookie, setNewCookie] = useState<Partial<Cookie>>({
    domain: 'pan.quark.cn',
    name: '',
    value: '',
    expires: '',
    httpOnly: false,
    secure: true,
    sameSite: 'Lax'
  })

  // 解析Cookie字符串中的expires时间
  const parseCookieExpires = (cookieValue: string): string => {
    try {
      // 尝试从Cookie值中提取expires信息
      const expiresMatch = cookieValue.match(/expires=([^;]+)/i)
      if (expiresMatch) {
        const expiresStr = expiresMatch[1].trim()
        const expiresDate = new Date(expiresStr)
        if (!isNaN(expiresDate.getTime())) {
          return expiresDate.toISOString().split('T')[0] // 返回YYYY-MM-DD格式
        }
      }
      
      // 尝试从Max-Age计算expires
      const maxAgeMatch = cookieValue.match(/max-age=(\d+)/i)
      if (maxAgeMatch) {
        const maxAge = parseInt(maxAgeMatch[1])
        const expiresDate = new Date(Date.now() + maxAge * 1000)
        return expiresDate.toISOString().split('T')[0]
      }
      
      // 如果没有找到expires信息，默认设置为30天后
      const defaultExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      return defaultExpires.toISOString().split('T')[0]
    } catch (error) {
      console.error('解析Cookie expires失败:', error)
      // 默认30天后过期
      const defaultExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      return defaultExpires.toISOString().split('T')[0]
    }
  }

  // 验证Cookie是否有效
  const validateCookie = (cookie: Partial<Cookie>): boolean => {
    if (!cookie.name || !cookie.value || !cookie.domain) {
      return false
    }
    
    // 检查过期时间
    if (cookie.expires) {
      const expireDate = new Date(cookie.expires)
      if (expireDate < new Date()) {
        return false
      }
    }
    
    return true
  }

  // 添加Cookie
  const handleAddCookie = () => {
    if (!validateCookie(newCookie)) {
      notify.error('验证失败', 'Cookie信息不完整或格式错误')
      return
    }

    const cookie: Cookie = {
      id: Date.now(),
      domain: newCookie.domain!,
      name: newCookie.name!,
      value: newCookie.value!,
      expires: newCookie.expires!,
      status: validateCookie(newCookie) ? 'valid' : 'invalid',
      httpOnly: newCookie.httpOnly || false,
      secure: newCookie.secure || false,
      sameSite: newCookie.sameSite || 'Lax'
    }

    setCookies(prev => [...prev, cookie])
    setNewCookie({
      domain: 'pan.quark.cn',
      name: '',
      value: '',
      expires: '',
      httpOnly: false,
      secure: true,
      sameSite: 'Lax'
    })
    setIsAddDialogOpen(false)
    notify.success('添加成功', `Cookie "${cookie.name}" 已添加`)
  }

  // 编辑Cookie
  const handleEditCookie = (cookie: Cookie) => {
    setEditingCookie(cookie)
    setNewCookie(cookie)
    setIsAddDialogOpen(true)
  }

  // 更新Cookie
  const handleUpdateCookie = () => {
    if (!editingCookie || !validateCookie(newCookie)) {
      notify.error('验证失败', 'Cookie信息不完整或格式错误')
      return
    }

    const updatedCookie: Cookie = {
      ...editingCookie,
      domain: newCookie.domain!,
      name: newCookie.name!,
      value: newCookie.value!,
      expires: newCookie.expires!,
      status: validateCookie(newCookie) ? 'valid' : 'invalid',
      httpOnly: newCookie.httpOnly || false,
      secure: newCookie.secure || false,
      sameSite: newCookie.sameSite || 'Lax'
    }

    setCookies(prev => prev.map(c => c.id === editingCookie.id ? updatedCookie : c))
    setEditingCookie(null)
    setNewCookie({
      domain: 'pan.quark.cn',
      name: '',
      value: '',
      expires: '',
      httpOnly: false,
      secure: true,
      sameSite: 'Lax'
    })
    setIsAddDialogOpen(false)
    notify.success('更新成功', `Cookie "${updatedCookie.name}" 已更新`)
  }

  // 删除Cookie
  const handleDeleteCookie = (id: number) => {
    const cookie = cookies.find(c => c.id === id)
    setCookies(prev => prev.filter(c => c.id !== id))
    notify.success('删除成功', `Cookie "${cookie?.name}" 已删除`)
  }

  // 复制Cookie值
  const handleCopyCookie = (cookie: Cookie) => {
    navigator.clipboard.writeText(cookie.value)
    notify.success('复制成功', `Cookie "${cookie.name}" 的值已复制到剪贴板`)
  }


  // 导入Cookie
  const handleImportCookies = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,.txt'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const content = e.target?.result as string
            const importedCookies = JSON.parse(content) as Cookie[]
            setCookies(prev => [...prev, ...importedCookies.map(c => ({ ...c, id: Date.now() + Math.random() }))])
            notify.success('导入成功', `已导入 ${importedCookies.length} 个Cookie`)
          } catch (error) {
            notify.error('导入失败', '文件格式错误')
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  // 导出Cookie
  const handleExportCookies = () => {
    const dataStr = JSON.stringify(cookies, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'quark-cookies.json'
    link.click()
    URL.revokeObjectURL(url)
    notify.success('导出成功', 'Cookie配置已导出')
  }

  const validCookiesCount = cookies.filter(c => c.status === 'valid').length
  const expiredCookiesCount = cookies.filter(c => c.status === 'expired').length

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cookie配置</h1>
          <p className="text-gray-600">管理夸克浏览器Cookie数据</p>
          <div className="flex items-center space-x-4 mt-2">
            <Badge variant="default" className="bg-green-100 text-green-800">
              有效: {validCookiesCount}
            </Badge>
            <Badge variant="destructive">
              过期: {expiredCookiesCount}
            </Badge>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={handleImportCookies}>
            <Upload className="w-4 h-4 mr-2" />
            导入
          </Button>
          <Button variant="outline" onClick={handleExportCookies}>
            <Download className="w-4 h-4 mr-2" />
            导出
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingCookie(null)}>
                <Plus className="w-4 h-4 mr-2" />
                添加Cookie
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingCookie ? '编辑Cookie' : '添加Cookie'}</DialogTitle>
                <DialogDescription>
                  {editingCookie ? '修改Cookie信息' : '添加新的Cookie配置'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="domain">域名</Label>
                  <Input
                    id="domain"
                    value={newCookie.domain || ''}
                    onChange={(e) => setNewCookie(prev => ({ ...prev, domain: e.target.value }))}
                    placeholder="pan.quark.cn"
                  />
                </div>
                <div>
                  <Label htmlFor="name">名称</Label>
                  <Input
                    id="name"
                    value={newCookie.name || ''}
                    onChange={(e) => setNewCookie(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="session_token"
                  />
                </div>
                <div>
                  <Label htmlFor="value">值</Label>
                  <Textarea
                    id="value"
                    value={newCookie.value || ''}
                    onChange={(e) => {
                      const value = e.target.value
                      const expires = parseCookieExpires(value)
                      setNewCookie(prev => ({ 
                        ...prev, 
                        value,
                        expires: expires
                      }))
                    }}
                    placeholder="Cookie值（支持完整Cookie字符串，会自动解析expires时间）"
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    粘贴完整Cookie字符串时会自动解析expires时间
                  </p>
                </div>
                <div>
                  <Label htmlFor="expires">过期时间</Label>
                  <Input
                    id="expires"
                    type="date"
                    value={newCookie.expires || ''}
                    onChange={(e) => setNewCookie(prev => ({ ...prev, expires: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="sameSite">SameSite</Label>
                  <Select 
                    value={newCookie.sameSite || 'Lax'} 
                    onValueChange={(value: 'Strict' | 'Lax' | 'None') => 
                      setNewCookie(prev => ({ ...prev, sameSite: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Strict">Strict</SelectItem>
                      <SelectItem value="Lax">Lax</SelectItem>
                      <SelectItem value="None">None</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newCookie.httpOnly || false}
                      onChange={(e) => setNewCookie(prev => ({ ...prev, httpOnly: e.target.checked }))}
                    />
                    <span className="text-sm">HttpOnly</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={newCookie.secure || false}
                      onChange={(e) => setNewCookie(prev => ({ ...prev, secure: e.target.checked }))}
                    />
                    <span className="text-sm">Secure</span>
                  </label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={editingCookie ? handleUpdateCookie : handleAddCookie}>
                  {editingCookie ? '更新' : '添加'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Cookie列表 */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Cookie数据</CardTitle>
              <CardDescription>当前配置的Cookie信息</CardDescription>
            </CardHeader>
            <CardContent>
              {cookies.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>暂无Cookie配置</p>
                  <p className="text-sm">点击"添加Cookie"开始配置</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cookies.map((cookie) => (
                    <div key={cookie.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium">{cookie.name}</h3>
                          <Badge 
                            variant={cookie.status === 'valid' ? 'default' : 'destructive'}
                            className={cookie.status === 'valid' ? 'bg-green-100 text-green-800' : ''}
                          >
                            {cookie.status === 'valid' ? '有效' : cookie.status === 'expired' ? '已过期' : '无效'}
                          </Badge>
                          {cookie.httpOnly && (
                            <Badge variant="outline" className="text-xs">HttpOnly</Badge>
                          )}
                          {cookie.secure && (
                            <Badge variant="outline" className="text-xs">Secure</Badge>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleCopyCookie(cookie)}>
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditCookie(cookie)}>
                            <Edit className="w-4 h-4" />
                          </Button>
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
                                  确定要删除Cookie "{cookie.name}" 吗？此操作无法撤销。
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>取消</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteCookie(cookie.id)}>
                                  删除
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">域名:</span>
                          <p className="font-mono">{cookie.domain}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">过期时间:</span>
                          <p>{cookie.expires}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">SameSite:</span>
                          <p>{cookie.sameSite}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">状态:</span>
                          <p className={cookie.status === 'valid' ? 'text-green-600' : 'text-red-600'}>
                            {cookie.status === 'valid' ? '有效' : cookie.status === 'expired' ? '已过期' : '无效'}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-gray-500">值:</span>
                          <p className="font-mono text-xs bg-gray-50 p-2 rounded mt-1 truncate">
                            {cookie.value}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}