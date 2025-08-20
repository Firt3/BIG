import { useState, useEffect, useCallback } from 'react'
import { 
  CookieAPI, 
  FileAPI, 
  TemplateAPI, 
  ErrorConfigAPI, 
  LogAPI, 
  ExecutionAPI,
  type CookieData,
  type FileConfig,
  type TemplateConfig,
  type ErrorConfig,
  type LogEntry,
  type ExecutionStatus
} from '@/lib/api'

// Cookie数据Hook
export function useCookies() {
  const [cookies, setCookies] = useState<CookieData[]>([])
  const [loading, setLoading] = useState(false)

  const loadCookies = useCallback(() => {
    setCookies(CookieAPI.getCookies())
  }, [])

  const addCookie = useCallback(async (cookie: Omit<CookieData, 'id'>) => {
    setLoading(true)
    try {
      const newCookie = CookieAPI.addCookie(cookie)
      setCookies(prev => [...prev, newCookie])
      return newCookie
    } finally {
      setLoading(false)
    }
  }, [])

  const updateCookie = useCallback(async (id: number, updates: Partial<CookieData>) => {
    setLoading(true)
    try {
      CookieAPI.updateCookie(id, updates)
      setCookies(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteCookie = useCallback(async (id: number) => {
    setLoading(true)
    try {
      CookieAPI.deleteCookie(id)
      setCookies(prev => prev.filter(c => c.id !== id))
    } finally {
      setLoading(false)
    }
  }, [])

  const validateCookies = useCallback(async () => {
    setLoading(true)
    try {
      return await CookieAPI.validateCookies()
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCookies()
  }, [loadCookies])

  return {
    cookies,
    loading,
    addCookie,
    updateCookie,
    deleteCookie,
    validateCookies,
    refresh: loadCookies
  }
}

// 文件配置Hook
export function useFiles() {
  const [files, setFiles] = useState<FileConfig[]>([])
  const [loading, setLoading] = useState(false)

  const loadFiles = useCallback(() => {
    setFiles(FileAPI.getFiles())
  }, [])

  const addFile = useCallback(async (file: Omit<FileConfig, 'id'>) => {
    setLoading(true)
    try {
      const newFile = FileAPI.addFile(file)
      setFiles(prev => [...prev, newFile])
      return newFile
    } finally {
      setLoading(false)
    }
  }, [])

  const updateFile = useCallback(async (id: number, updates: Partial<FileConfig>) => {
    setLoading(true)
    try {
      FileAPI.updateFile(id, updates)
      setFiles(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f))
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteFile = useCallback(async (id: number) => {
    setLoading(true)
    try {
      FileAPI.deleteFile(id)
      setFiles(prev => prev.filter(f => f.id !== id))
    } finally {
      setLoading(false)
    }
  }, [])

  const validatePath = useCallback(async (path: string) => {
    setLoading(true)
    try {
      return await FileAPI.validatePath(path)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadFiles()
  }, [loadFiles])

  return {
    files,
    loading,
    addFile,
    updateFile,
    deleteFile,
    validatePath,
    refresh: loadFiles
  }
}

// 模板配置Hook
export function useTemplate() {
  const [template, setTemplate] = useState<TemplateConfig | null>(null)
  const [loading, setLoading] = useState(false)

  const loadTemplate = useCallback(() => {
    setTemplate(TemplateAPI.getTemplate())
  }, [])

  const saveTemplate = useCallback(async (newTemplate: TemplateConfig) => {
    setLoading(true)
    try {
      TemplateAPI.saveTemplate(newTemplate)
      setTemplate(newTemplate)
    } finally {
      setLoading(false)
    }
  }, [])

  const previewTemplate = useCallback((filename?: string) => {
    if (!template) return ''
    return TemplateAPI.previewTemplate(template, filename)
  }, [template])

  useEffect(() => {
    loadTemplate()
  }, [loadTemplate])

  return {
    template,
    loading,
    saveTemplate,
    previewTemplate,
    refresh: loadTemplate
  }
}

// 错误配置Hook
export function useErrorConfig() {
  const [config, setConfig] = useState<ErrorConfig | null>(null)
  const [loading, setLoading] = useState(false)

  const loadConfig = useCallback(() => {
    setConfig(ErrorConfigAPI.getConfig())
  }, [])

  const saveConfig = useCallback(async (newConfig: ErrorConfig) => {
    setLoading(true)
    try {
      ErrorConfigAPI.saveConfig(newConfig)
      setConfig(newConfig)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  return {
    config,
    loading,
    saveConfig,
    refresh: loadConfig
  }
}

// 日志Hook
export function useLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(false)

  const loadLogs = useCallback(() => {
    setLogs(LogAPI.getLogs())
  }, [])

  const addLog = useCallback(async (log: Omit<LogEntry, 'id' | 'timestamp'>) => {
    const newLog = LogAPI.addLog(log)
    setLogs(prev => [newLog, ...prev])
    return newLog
  }, [])

  const clearLogs = useCallback(async () => {
    setLoading(true)
    try {
      LogAPI.clearLogs()
      setLogs([])
    } finally {
      setLoading(false)
    }
  }, [])

  const exportLogs = useCallback(() => {
    return LogAPI.exportLogs()
  }, [])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  return {
    logs,
    loading,
    addLog,
    clearLogs,
    exportLogs,
    refresh: loadLogs
  }
}

// 执行状态Hook
export function useExecution() {
  const [status, setStatus] = useState<ExecutionStatus>(ExecutionAPI.getStatus())

  const startExecution = useCallback(async () => {
    await ExecutionAPI.startExecution()
  }, [])

  const pauseExecution = useCallback(() => {
    ExecutionAPI.pauseExecution()
  }, [])

  const stopExecution = useCallback(() => {
    ExecutionAPI.stopExecution()
  }, [])

  const resetExecution = useCallback(() => {
    ExecutionAPI.resetExecution()
  }, [])

  useEffect(() => {
    const unsubscribe = ExecutionAPI.subscribe(setStatus)
    return unsubscribe
  }, [])

  return {
    status,
    startExecution,
    pauseExecution,
    stopExecution,
    resetExecution
  }
}