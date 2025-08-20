                              import { proxyManager } from './cors-proxy'
import { backendProxyManager, autoEnableBackendProxy } from './backend-proxy'

export interface QuarkFile {
  fid: string
  file_name: string
  size: number
  format_type: string
  status: number
  created_at: number
  updated_at: number
  dir: boolean
  file_type: number
  thumbnail?: string
  obj_category?: string
}

export interface QuarkFileListResponse {
  status: number
  code: number
  message: string
  data: {
    list: QuarkFile[]
    total: number
  }
  metadata: {
    _extra: any
  }
}

export interface QuarkApiResponse<T = any> {
  status: number
  code: number
  message: string
  data: T
  metadata?: {
    _extra: any
  }
}

export class QuarkAPI {
  private baseUrl = 'https://drive-pc.quark.cn/1/clouddrive'
  private cookie = ''

  constructor(cookie?: string) {
    if (cookie) {
      this.cookie = cookie
    } else {
      this.loadCookieFromStorage()
    }
    this.initializeProxy()
  }

  private loadCookieFromStorage() {
    try {
      const storedCookies = localStorage.getItem('quark-cookies')
      if (storedCookies) {
        const cookies = JSON.parse(storedCookies)
        const validCookies = cookies.filter((c: any) => c.status === 'valid')
        if (validCookies.length > 0) {
          const cookieString = validCookies.map((cookie: any) => cookie.value).join('; ')
          this.cookie = cookieString
          console.log('从存储中加载Cookie成功，Cookie长度:', this.cookie.length)
        }
      }
    } catch (error) {
      console.error('加载Cookie配置失败:', error)
    }
  }

  private async initializeProxy() {
    try {
      await autoEnableBackendProxy()
    } catch (error) {
      console.log('后端代理初始化失败，将使用CORS代理')
    }
  }

  setCookie(cookie: string) {
    this.cookie = cookie
  }

  getCookie(): string {
    return this.cookie
  }

  private async realRequest(url: string, options: RequestInit = {}): Promise<any> {
    const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`
    
    // 过滤Cookie中的非ASCII字符
    const sanitizeCookie = (cookie: string): string => {
      if (!cookie) return ''
      // 移除或替换非ASCII字符
      return cookie.replace(/[^\x00-\x7F]/g, '')
    }
    
    const requestOptions: RequestInit = {
      ...options,
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Content-Type': 'application/json',
        'Cookie': sanitizeCookie(this.cookie),
        'Origin': 'https://pan.quark.cn',
        'Referer': 'https://pan.quark.cn/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36',
        ...options.headers
      }
    }

    try {
      if (backendProxyManager.shouldUseProxy()) {
        console.log('使用后端代理发送请求，Cookie长度:', this.cookie.length)
        
        if (!this.cookie) {
          console.error('❌ Cookie为空，请先配置有效的Cookie')
          throw new Error('Cookie未配置，请先在Cookie配置页面添加有效的Cookie')
        }
        
        const response = await backendProxyManager.proxyRequest(fullUrl, requestOptions)
        
        if (!response.ok) {
          const errorText = await response.text()
          console.error(`后端代理响应错误: ${response.status}`, errorText)
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        const data = await response.json()
        return data
      }

      console.log('使用CORS代理发送请求')
      const proxyUrl = proxyManager.buildUrl(fullUrl)
      console.log('使用代理URL:', proxyUrl)
      
      const response = await fetch(proxyUrl, requestOptions)
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('API请求失败:', error)
      throw error
    }
  }

  async validateCookie(): Promise<boolean> {
    try {
      const response = await this.getFileList('0')
      return response.status === 200 && response.code === 0
    } catch (error) {
      console.error('Cookie验证失败:', error)
      return false
    }
  }

  async getUserInfo(): Promise<QuarkApiResponse> {
    return this.realRequest('/user')
  }

  async getFileList(
    pdir_fid: string = '0',
    _page: number = 1,
    _size: number = 50,
    _sort: string = 'file_type:asc,updated_at:desc'
  ): Promise<QuarkFileListResponse> {
    const params = new URLSearchParams({
      pr: 'ucpro',
      fr: 'pc',
      uc_param_str: '',
      pdir_fid,
      _page: _page.toString(),
      _size: _size.toString(),
      _sort
    })

    return this.realRequest(`/file/sort?${params.toString()}`)
  }

  async searchFiles(
    keyword: string,
    pdir_fid: string = '0',
    _page: number = 1,
    _size: number = 50
  ): Promise<QuarkFileListResponse> {
    const params = new URLSearchParams({
      pr: 'ucpro',
      fr: 'pc',
      uc_param_str: '',
      keyword,
      pdir_fid,
      _page: _page.toString(),
      _size: _size.toString()
    })

    return this.realRequest(`/file/search?${params.toString()}`)
  }

  async createFolder(dir_name: string, pdir_fid: string = '0'): Promise<QuarkApiResponse> {
    const params = new URLSearchParams({
      pr: 'ucpro',
      fr: 'pc',
      uc_param_str: ''
    })

    return this.realRequest(`/file?${params.toString()}`, {
      method: 'POST',
      body: JSON.stringify({
        pdir_fid,
        file_name: dir_name,
        dir_path: '',
        dir_init_lock: false
      })
    })
  }

  async createFile(
    file_name: string, 
    pdir_fid: string = '0',
    file_content: string = '',
    file_type?: string
  ): Promise<QuarkApiResponse> {
    const requestBody = {
      pdir_fid,
      file_name,
      dir_path: '',
      dir_init_lock: false
    }

    const params = new URLSearchParams({
      pr: 'ucpro',
      fr: 'pc',
      uc_param_str: ''
    })

    console.log('创建文件请求:', {
      url: `/file?${params.toString()}`,
      body: requestBody,
      cookieLength: this.cookie.length
    })

    return this.realRequest(`/file?${params.toString()}`, {
      method: 'POST',
      body: JSON.stringify(requestBody)
    })
  }

  async renameFile(fid: string, file_name: string): Promise<QuarkApiResponse> {
    return this.realRequest('/file/rename', {
      method: 'POST',
      body: JSON.stringify({
        pr: 'ucpro',
        fr: 'pc',
        uc_param_str: '',
        fid,
        file_name
      })
    })
  }

  async deleteFiles(fids: string[]): Promise<QuarkApiResponse> {
    const requestBody = {
      pr: 'ucpro',
      fr: 'pc',
      uc_param_str: '',
      action_type: 1,
      filelist: fids,
      exclude_fids: []
    }
    
    return this.realRequest('/file/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json;charset=UTF-8'
      },
      body: JSON.stringify(requestBody)
    })
  }

  async moveFiles(fids: string[], to_pdir_fid: string): Promise<QuarkApiResponse> {
    return this.realRequest('/file/move', {
      method: 'POST',
      body: JSON.stringify({
        pr: 'ucpro',
        fr: 'pc',
        uc_param_str: '',
        action_type: 1,
        filelist: fids,
        to_pdir_fid,
        exclude_fids: []
      })
    })
  }

  async copyFiles(fids: string[], to_pdir_fid: string): Promise<QuarkApiResponse> {
    return this.realRequest('/file/copy', {
      method: 'POST',
      body: JSON.stringify({
        pr: 'ucpro',
        fr: 'pc',
        uc_param_str: '',
        action_type: 1,
        filelist: fids,
        to_pdir_fid,
        exclude_fids: []
      })
    })
  }

  async getDownloadUrl(fid: string): Promise<QuarkApiResponse> {
    return this.realRequest('/file/download', {
      method: 'POST',
      body: JSON.stringify({
        pr: 'ucpro',
        fr: 'pc',
        uc_param_str: '',
        fids: [fid]
      })
    })
  }

  async getFileDetail(fid: string): Promise<QuarkApiResponse> {
    const params = new URLSearchParams({
      pr: 'ucpro',
      fr: 'pc',
      uc_param_str: '',
      fid
    })

    return this.realRequest(`/file/info?${params.toString()}`)
  }

  async getStorageInfo(): Promise<QuarkApiResponse> {
    const params = new URLSearchParams({
      pr: 'ucpro',
      fr: 'pc',
      uc_param_str: ''
    })

    return this.realRequest(`/capacity?${params.toString()}`)
  }

  async batchProcessFiles(
    fileIds: string[],
    template: string,
    position: 'start' | 'end' | 'marker' = 'end',
    marker?: string
  ): Promise<{
    success: boolean
    results: Array<{
      fileId: string
      fileName: string
      success: boolean
      error?: string
      bytesAdded?: number
    }>
    summary: {
      total: number
      success: number
      failed: number
      totalBytesAdded: number
    }
  }> {
    const results: Array<{
      fileId: string
      fileName: string
      success: boolean
      error?: string
      bytesAdded?: number
    }> = []

    let successCount = 0
    let totalBytesAdded = 0

    for (const fileId of fileIds) {
      try {
        const fileDetail = await this.getFileDetail(fileId)
        if (fileDetail.status !== 200) {
          throw new Error(`获取文件详情失败: ${fileDetail.message}`)
        }

        const fileName = fileDetail.data.file_name
        console.log(`处理文件: ${fileName} (${fileId})`)

        const downloadResponse = await this.getDownloadUrl(fileId)
        if (downloadResponse.status !== 200) {
          throw new Error(`获取下载链接失败: ${downloadResponse.message}`)
        }

        const processedContent = this.processFileContent('', template, position, marker)
        const bytesAdded = new Blob([processedContent]).size

        results.push({
          fileId,
          fileName,
          success: true,
          bytesAdded
        })

        successCount++
        totalBytesAdded += bytesAdded

      } catch (error) {
        console.error(`处理文件 ${fileId} 失败:`, error)
        results.push({
          fileId,
          fileName: `文件${fileId}`,
          success: false,
          error: error instanceof Error ? error.message : '未知错误'
        })
      }
    }

    return {
      success: successCount > 0,
      results,
      summary: {
        total: fileIds.length,
        success: successCount,
        failed: fileIds.length - successCount,
        totalBytesAdded
      }
    }
  }

  private processFileContent(
    originalContent: string,
    template: string,
    position: 'start' | 'end' | 'marker',
    marker?: string
  ): string {
    const processedTemplate = this.processTemplate(template)

    switch (position) {
      case 'start':
        return processedTemplate + '\n' + originalContent
      case 'end':
        return originalContent + '\n' + processedTemplate
      case 'marker':
        if (!marker) {
          throw new Error('使用标记位置时必须提供标记内容')
        }
        const markerIndex = originalContent.indexOf(marker)
        if (markerIndex === -1) {
          throw new Error(`未找到标记: ${marker}`)
        }
        return originalContent.slice(0, markerIndex) + 
               processedTemplate + '\n' + 
               originalContent.slice(markerIndex)
      default:
        return originalContent + '\n' + processedTemplate
    }
  }

  private processTemplate(template: string): string {
    const now = new Date()
    const variables: Record<string, string> = {
      '{{timestamp}}': now.toISOString(),
      '{{date}}': now.toLocaleDateString('zh-CN'),
      '{{time}}': now.toLocaleTimeString('zh-CN'),
      '{{datetime}}': now.toLocaleString('zh-CN'),
      '{{year}}': now.getFullYear().toString(),
      '{{month}}': (now.getMonth() + 1).toString().padStart(2, '0'),
      '{{day}}': now.getDate().toString().padStart(2, '0'),
      '{{hour}}': now.getHours().toString().padStart(2, '0'),
      '{{minute}}': now.getMinutes().toString().padStart(2, '0'),
      '{{second}}': now.getSeconds().toString().padStart(2, '0')
    }

    let processedTemplate = template
    for (const [variable, value] of Object.entries(variables)) {
      processedTemplate = processedTemplate.replace(new RegExp(variable, 'g'), value)
    }

    return processedTemplate
  }
}

export const quarkApi = new QuarkAPI()

export function createQuarkAPI(cookie: string): QuarkAPI {
  return new QuarkAPI(cookie)
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleString('zh-CN')
}

export function getFileTypeIcon(file: QuarkFile): string {
  if (file.dir) return '📁'
  
  const ext = file.file_name.split('.').pop()?.toLowerCase()
  
  const iconMap: Record<string, string> = {
    'txt': '📄', 'doc': '📄', 'docx': '📄', 'pdf': '📕', 'rtf': '📄',
    'xls': '📊', 'xlsx': '📊', 'csv': '📊',
    'ppt': '📊', 'pptx': '📊',
    'jpg': '🖼️', 'jpeg': '🖼️', 'png': '🖼️', 'gif': '🖼️', 'bmp': '🖼️', 'svg': '🖼️', 'webp': '🖼️',
    'mp4': '🎬', 'avi': '🎬', 'mkv': '🎬', 'mov': '🎬', 'wmv': '🎬', 'flv': '🎬', 'webm': '🎬',
    'mp3': '🎵', 'wav': '🎵', 'flac': '🎵', 'aac': '🎵', 'ogg': '🎵',
    'zip': '📦', 'rar': '📦', '7z': '📦', 'tar': '📦', 'gz': '📦',
    'js': '📜', 'ts': '📜', 'html': '📜', 'css': '📜', 'json': '📜', 'xml': '📜', 'py': '📜', 'java': '📜', 'cpp': '📜', 'c': '📜', 'php': '📜', 'go': '📜', 'rs': '📜', 'swift': '📜', 'kt': '📜'
  }
  
  return iconMap[ext || ''] || '📄'
}