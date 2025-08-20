// API接口定义和数据管理
export interface CookieData {
  id: number
  domain: string
  name: string
  value: string
  expires: string
  status: 'valid' | 'expired'
}

export interface FileConfig {
  id: number
  path: string
  status: 'accessible' | 'permission_denied' | 'not_found'
  lastModified: string
  size: string
}

export interface TemplateConfig {
  content: string
  insertPosition: 'start' | 'end' | 'marker'
  insertMode: 'append' | 'replace' | 'newline'
  encoding: 'utf-8' | 'gbk' | 'ascii'
  marker?: string
}

export interface ErrorConfig {
  retryEnabled: boolean
  maxRetries: number
  retryDelay: number
  logLevel: 'error' | 'warning' | 'info' | 'debug'
  notificationEnabled: boolean
  emailNotification: boolean
  webhookNotification: boolean
  stopOnError: boolean
  backupEnabled: boolean
  emailAddress: string
  webhookUrl: string
}

export interface ExecutionStatus {
  isRunning: boolean
  isPaused: boolean
  progress: number
  currentFile: string
  totalFiles: number
  processedFiles: number
  successFiles: number
  failedFiles: number
  startTime: Date | null
  estimatedTime: number
}

export interface LogEntry {
  id: number
  timestamp: string
  level: 'success' | 'error' | 'warning' | 'info'
  message: string
  details: string
}

// 本地存储键名
const STORAGE_KEYS = {
  COOKIES: 'quark_cookies',
  FILES: 'quark_files',
  TEMPLATE: 'quark_template',
  ERROR_CONFIG: 'quark_error_config',
  LOGS: 'quark_logs'
}

// Cookie数据管理
export class CookieAPI {
  static getCookies(): CookieData[] {
    const data = localStorage.getItem(STORAGE_KEYS.COOKIES)
    return data ? JSON.parse(data) : [
      {
        id: 1,
        domain: 'pan.quark.cn',
        name: 'session_token',
        value: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        expires: '2024-02-20',
        status: 'valid'
      },
      {
        id: 2,
        domain: 'pan.quark.cn',
        name: 'user_id',
        value: '12345678',
        expires: '2024-02-20',
        status: 'valid'
      }
    ]
  }

  static saveCookies(cookies: CookieData[]): void {
    localStorage.setItem(STORAGE_KEYS.COOKIES, JSON.stringify(cookies))
  }

  static addCookie(cookie: Omit<CookieData, 'id'>): CookieData {
    const cookies = this.getCookies()
    const newCookie = { ...cookie, id: Date.now() }
    cookies.push(newCookie)
    this.saveCookies(cookies)
    return newCookie
  }

  static updateCookie(id: number, updates: Partial<CookieData>): void {
    const cookies = this.getCookies()
    const index = cookies.findIndex(c => c.id === id)
    if (index !== -1) {
      cookies[index] = { ...cookies[index], ...updates }
      this.saveCookies(cookies)
    }
  }

  static deleteCookie(id: number): void {
    const cookies = this.getCookies().filter(c => c.id !== id)
    this.saveCookies(cookies)
  }

  static validateCookies(): Promise<{ valid: boolean; message: string }> {
    return new Promise((resolve) => {
      // 模拟Cookie验证
      setTimeout(() => {
        const cookies = this.getCookies()
        const validCookies = cookies.filter(c => c.status === 'valid')
        if (validCookies.length === 0) {
          resolve({ valid: false, message: '没有有效的Cookie' })
        } else {
          resolve({ valid: true, message: `验证成功，${validCookies.length}个有效Cookie` })
        }
      }, 1000)
    })
  }
}

// 文件配置管理
export class FileAPI {
  static getFiles(): FileConfig[] {
    const data = localStorage.getItem(STORAGE_KEYS.FILES)
    return data ? JSON.parse(data) : [
      {
        id: 1,
        path: 'C:\\Users\\Documents\\project\\config.json',
        status: 'accessible',
        lastModified: '2024-01-20 10:30:00',
        size: '2.5KB'
      },
      {
        id: 2,
        path: 'C:\\Users\\Documents\\project\\data.txt',
        status: 'accessible',
        lastModified: '2024-01-19 15:45:00',
        size: '1.2KB'
      }
    ]
  }

  static saveFiles(files: FileConfig[]): void {
    localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(files))
  }

  static addFile(file: Omit<FileConfig, 'id'>): FileConfig {
    const files = this.getFiles()
    const newFile = { ...file, id: Date.now() }
    files.push(newFile)
    this.saveFiles(files)
    return newFile
  }

  static updateFile(id: number, updates: Partial<FileConfig>): void {
    const files = this.getFiles()
    const index = files.findIndex(f => f.id === id)
    if (index !== -1) {
      files[index] = { ...files[index], ...updates }
      this.saveFiles(files)
    }
  }

  static deleteFile(id: number): void {
    const files = this.getFiles().filter(f => f.id !== id)
    this.saveFiles(files)
  }

  static validatePath(path: string): Promise<{ valid: boolean; status: FileConfig['status']; message: string }> {
    return new Promise((resolve) => {
      // 模拟文件路径验证
      setTimeout(() => {
        if (path.includes('error.log')) {
          resolve({ valid: false, status: 'permission_denied', message: '权限不足' })
        } else if (path.includes('backup.json')) {
          resolve({ valid: false, status: 'not_found', message: '文件不存在' })
        } else {
          resolve({ valid: true, status: 'accessible', message: '文件可访问' })
        }
      }, 500)
    })
  }
}

// 模板配置管理
export class TemplateAPI {
  static getTemplate(): TemplateConfig {
    const data = localStorage.getItem(STORAGE_KEYS.TEMPLATE)
    return data ? JSON.parse(data) : {
      content: `// 夸克文件处理模板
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

console.log('文件处理开始 - {{date}} {{time}}');`,
      insertPosition: 'start',
      insertMode: 'append',
      encoding: 'utf-8'
    }
  }

  static saveTemplate(template: TemplateConfig): void {
    localStorage.setItem(STORAGE_KEYS.TEMPLATE, JSON.stringify(template))
  }

  static previewTemplate(template: TemplateConfig, filename: string = 'example.txt'): string {
    const now = new Date()
    return template.content
      .replace(/\{\{timestamp\}\}/g, Date.now().toString())
      .replace(/\{\{date\}\}/g, now.toISOString().split('T')[0])
      .replace(/\{\{time\}\}/g, now.toTimeString().split(' ')[0])
      .replace(/\{\{filename\}\}/g, filename)
      .replace(/\{\{filepath\}\}/g, `C:\\Users\\Documents\\${filename}`)
      .replace(/\{\{user\}\}/g, 'Administrator')
  }
}

// 错误配置管理
export class ErrorConfigAPI {
  static getConfig(): ErrorConfig {
    const data = localStorage.getItem(STORAGE_KEYS.ERROR_CONFIG)
    return data ? JSON.parse(data) : {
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
    }
  }

  static saveConfig(config: ErrorConfig): void {
    localStorage.setItem(STORAGE_KEYS.ERROR_CONFIG, JSON.stringify(config))
  }
}

// 日志管理
export class LogAPI {
  static getLogs(): LogEntry[] {
    const data = localStorage.getItem(STORAGE_KEYS.LOGS)
    return data ? JSON.parse(data) : [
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
      }
    ]
  }

  static saveLogs(logs: LogEntry[]): void {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs))
  }

  static addLog(log: Omit<LogEntry, 'id' | 'timestamp'>): LogEntry {
    const logs = this.getLogs()
    const newLog = {
      ...log,
      id: Date.now(),
      timestamp: new Date().toLocaleString('zh-CN')
    }
    logs.unshift(newLog) // 新日志添加到开头
    // 保持最多1000条日志
    if (logs.length > 1000) {
      logs.splice(1000)
    }
    this.saveLogs(logs)
    return newLog
  }

  static clearLogs(): void {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify([]))
  }

  static exportLogs(): string {
    const logs = this.getLogs()
    return JSON.stringify(logs, null, 2)
  }
}

// 脚本执行控制
export class ExecutionAPI {
  private static executionStatus: ExecutionStatus = {
    isRunning: false,
    isPaused: false,
    progress: 0,
    currentFile: '',
    totalFiles: 0,
    processedFiles: 0,
    successFiles: 0,
    failedFiles: 0,
    startTime: null,
    estimatedTime: 0
  }

  private static listeners: ((status: ExecutionStatus) => void)[] = []

  static getStatus(): ExecutionStatus {
    return { ...this.executionStatus }
  }

  static subscribe(callback: (status: ExecutionStatus) => void): () => void {
    this.listeners.push(callback)
    return () => {
      const index = this.listeners.indexOf(callback)
      if (index > -1) {
        this.listeners.splice(index, 1)
      }
    }
  }

  private static notifyListeners(): void {
    this.listeners.forEach(callback => callback(this.getStatus()))
  }

  static async startExecution(): Promise<void> {
    const files = FileAPI.getFiles().filter(f => f.status === 'accessible')
    
    this.executionStatus = {
      ...this.executionStatus,
      isRunning: true,
      isPaused: false,
      progress: 0,
      totalFiles: files.length,
      processedFiles: 0,
      successFiles: 0,
      failedFiles: 0,
      startTime: new Date()
    }

    LogAPI.addLog({
      level: 'info',
      message: `开始批量处理文件，共${files.length}个文件`,
      details: 'Cookie验证成功，模板加载完成'
    })

    this.notifyListeners()

    // 模拟文件处理过程
    for (let i = 0; i < files.length; i++) {
      if (!this.executionStatus.isRunning) break

      // 等待暂停状态
      while (this.executionStatus.isPaused && this.executionStatus.isRunning) {
        await new Promise(resolve => setTimeout(resolve, 100))
      }

      if (!this.executionStatus.isRunning) break

      const file = files[i]
      this.executionStatus.currentFile = file.path
      this.notifyListeners()

      // 模拟处理时间
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))

      if (!this.executionStatus.isRunning) break

      // 模拟处理结果
      const success = Math.random() > 0.1 // 90%成功率
      
      if (success) {
        this.executionStatus.successFiles++
        LogAPI.addLog({
          level: 'success',
          message: `成功处理文件: ${file.path}`,
          details: `插入内容长度: ${Math.floor(Math.random() * 200 + 50)}字符, 处理耗时: ${(Math.random() * 2 + 0.5).toFixed(2)}秒`
        })
      } else {
        this.executionStatus.failedFiles++
        LogAPI.addLog({
          level: 'error',
          message: `文件处理失败: ${file.path}`,
          details: '错误原因: 模拟处理失败'
        })
      }

      this.executionStatus.processedFiles++
      this.executionStatus.progress = (this.executionStatus.processedFiles / this.executionStatus.totalFiles) * 100
      this.notifyListeners()
    }

    this.executionStatus.isRunning = false
    this.executionStatus.currentFile = ''
    
    LogAPI.addLog({
      level: 'info',
      message: `批量处理完成`,
      details: `总计: ${this.executionStatus.totalFiles}个文件, 成功: ${this.executionStatus.successFiles}个, 失败: ${this.executionStatus.failedFiles}个`
    })

    this.notifyListeners()
  }

  static pauseExecution(): void {
    this.executionStatus.isPaused = !this.executionStatus.isPaused
    LogAPI.addLog({
      level: 'info',
      message: this.executionStatus.isPaused ? '执行已暂停' : '执行已恢复',
      details: `当前进度: ${Math.round(this.executionStatus.progress)}%`
    })
    this.notifyListeners()
  }

  static stopExecution(): void {
    this.executionStatus.isRunning = false
    this.executionStatus.isPaused = false
    this.executionStatus.currentFile = ''
    LogAPI.addLog({
      level: 'warning',
      message: '执行已停止',
      details: `已处理: ${this.executionStatus.processedFiles}/${this.executionStatus.totalFiles}个文件`
    })
    this.notifyListeners()
  }

  static resetExecution(): void {
    this.executionStatus = {
      isRunning: false,
      isPaused: false,
      progress: 0,
      currentFile: '',
      totalFiles: 0,
      processedFiles: 0,
      successFiles: 0,
      failedFiles: 0,
      startTime: null,
      estimatedTime: 0
    }
    this.notifyListeners()
  }
}