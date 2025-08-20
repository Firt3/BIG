// 后端代理配置
export interface BackendProxyConfig {
  enabled: boolean
  serverUrl: string
  timeout: number
}

// 默认后端代理配置
export const defaultBackendProxyConfig: BackendProxyConfig = {
  enabled: false, // 默认关闭，需要手动启用
  serverUrl: 'http://localhost:3001',
  timeout: 10000
}

// 清理和验证Cookie值
function sanitizeCookieValue(cookieValue: string): string {
  if (!cookieValue) return ''
  
  // 移除可能导致Headers构造失败的字符
  return cookieValue
    .replace(/[\r\n]/g, '') // 移除换行符
    .replace(/[\x00-\x1F\x7F]/g, '') // 移除控制字符
    .trim()
}

// 验证Header值是否有效
function isValidHeaderValue(value: string): boolean {
  if (!value) return false
  
  // 检查是否包含无效字符
  const invalidChars = /[\r\n\x00-\x1F\x7F]/
  return !invalidChars.test(value)
}

// Cookie接口定义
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

// 获取当前有效的Cookie
function getCurrentCookie(): string {
  try {
    console.log('🔍 开始获取Cookie...')
    
    // 1. 从localStorage获取Cookie配置（正确的键名）
    const cookiesData = localStorage.getItem('quark-cookies')
    if (cookiesData) {
      console.log('📦 从localStorage找到Cookie数据')
      const cookies: Cookie[] = JSON.parse(cookiesData)
      
      // 过滤出有效的Cookie
      const validCookies = cookies.filter(cookie => cookie.status === 'valid')
      console.log(`✅ 找到 ${validCookies.length} 个有效Cookie`)
      
      if (validCookies.length > 0) {
        // 生成Cookie字符串 - 直接使用Cookie值，不添加名称
        const cookieString = validCookies.map(cookie => cookie.value).join('; ')
        console.log('🍪 生成Cookie字符串，长度:', cookieString.length)
        return cookieString
      }
    }

    // 2. 从sessionStorage获取Cookie
    const sessionCookie = sessionStorage.getItem('quark-cookies')
    if (sessionCookie) {
      console.log('📦 从sessionStorage找到Cookie数据')
      try {
        const cookies: Cookie[] = JSON.parse(sessionCookie)
        const validCookies = cookies.filter(cookie => cookie.status === 'valid')
        if (validCookies.length > 0) {
          const cookieString = validCookies.map(cookie => cookie.value).join('; ')
          console.log('🍪 从sessionStorage生成Cookie字符串，长度:', cookieString.length)
          return cookieString
        }
      } catch (e) {
        // 如果不是JSON格式，直接返回
        console.log('🍪 从sessionStorage获取原始Cookie，长度:', sessionCookie.length)
        return sessionCookie
      }
    }

    // 3. 检查是否有原始Cookie字符串存储
    const rawCookie = localStorage.getItem('quark-cookie-string')
    if (rawCookie) {
      console.log('🍪 从localStorage获取原始Cookie字符串，长度:', rawCookie.length)
      return rawCookie
    }

    // 4. 从浏览器Cookie获取（如果有的话）
    const browserCookies = document.cookie
    if (browserCookies) {
      console.log('🍪 从浏览器Cookie获取，长度:', browserCookies.length)
      return browserCookies
    }

    console.warn('⚠️ 未找到任何Cookie配置')
    return ''
  } catch (error) {
    console.error('❌ 获取Cookie失败:', error)
    return ''
  }
}

// 后端代理管理器
class BackendProxyManager {
  private config: BackendProxyConfig = defaultBackendProxyConfig

  // 检测后端代理服务器是否可用
  async checkServerAvailability(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.serverUrl}/health`, {
        method: 'GET',
        timeout: 3000
      } as any)
      
      if (response.ok) {
        const data = await response.json()
        console.log('后端代理服务器状态:', data)
        return true
      }
      
      return false
    } catch (error) {
      console.warn('后端代理服务器不可用:', error)
      return false
    }
  }

  // 启用后端代理
  async enableProxy(): Promise<boolean> {
    const isAvailable = await this.checkServerAvailability()
    if (isAvailable) {
      this.config.enabled = true
      console.log('✅ 后端代理已启用')
      return true
    } else {
      console.error('❌ 无法启用后端代理：服务器不可用')
      return false
    }
  }

  // 禁用后端代理
  disableProxy(): void {
    this.config.enabled = false
    console.log('🔴 后端代理已禁用')
  }

  // 获取配置
  getConfig(): BackendProxyConfig {
    return { ...this.config }
  }

  // 更新配置
  updateConfig(newConfig: Partial<BackendProxyConfig>): void {
    this.config = { ...this.config, ...newConfig }
  }

  // 构建代理URL
  buildProxyUrl(originalPath: string): string {
    if (!this.config.enabled) {
      throw new Error('后端代理未启用')
    }
    
    // 确保originalPath是有效的字符串
    if (!originalPath || typeof originalPath !== 'string') {
      console.error('❌ 无效的原始路径:', originalPath)
      throw new Error('无效的原始路径')
    }
    
    // 移除原始URL的基础部分，只保留路径
    let path = originalPath.replace('https://drive-pc.quark.cn/1/clouddrive', '')
    
    // 确保路径以 / 开头
    if (!path.startsWith('/')) {
      path = '/' + path
    }
    
    const proxyUrl = `${this.config.serverUrl}/api/quark${path}`
    console.log('🔗 构建代理URL:', originalPath, '->', proxyUrl)
    
    return proxyUrl
  }

  // 发送代理请求
  async proxyRequest(originalUrl: string, options: RequestInit = {}): Promise<Response> {
    if (!this.config.enabled) {
      throw new Error('后端代理未启用')
    }

    const proxyUrl = this.buildProxyUrl(originalUrl)
    console.log('通过后端代理请求:', proxyUrl)

    try {
      // 获取当前有效的Cookie
      const currentCookie = getCurrentCookie()
      
      // 安全地构建请求头
      const safeHeaders: Record<string, string> = {}
      
      // 处理原始请求头
      if (options.headers) {
        if (options.headers instanceof Headers) {
          // 从Headers对象中提取
          options.headers.forEach((value, key) => {
            const sanitizedValue = sanitizeCookieValue(value)
            if (sanitizedValue && isValidHeaderValue(sanitizedValue)) {
              safeHeaders[key] = sanitizedValue
            } else {
              console.warn(`跳过无效的请求头 ${key}:`, value.substring(0, 50) + '...')
            }
          })
        } else if (Array.isArray(options.headers)) {
          // 从数组中提取
          options.headers.forEach(([key, value]) => {
            const sanitizedValue = sanitizeCookieValue(value)
            if (sanitizedValue && isValidHeaderValue(sanitizedValue)) {
              safeHeaders[key] = sanitizedValue
            } else {
              console.warn(`跳过无效的请求头 ${key}:`, value.substring(0, 50) + '...')
            }
          })
        } else {
          // 从对象中提取
          Object.entries(options.headers).forEach(([key, value]) => {
            if (typeof value === 'string') {
              const sanitizedValue = sanitizeCookieValue(value)
              if (sanitizedValue && isValidHeaderValue(sanitizedValue)) {
                safeHeaders[key] = sanitizedValue
              } else {
                console.warn(`跳过无效的请求头 ${key}:`, value.substring(0, 50) + '...')
              }
            }
          })
        }
      }

      // 确保Cookie被正确传递
      if (currentCookie) {
        safeHeaders['Cookie'] = currentCookie
        safeHeaders['X-Quark-Cookie'] = currentCookie // 备用传递方式
        console.log('✅ 成功传递Cookie到后端代理，长度:', currentCookie.length)
        console.log('🍪 Cookie前100字符:', currentCookie.substring(0, 100) + '...')
      } else {
        console.error('❌ 没有找到有效的Cookie，请先在Cookie配置页面添加有效的Cookie')
        console.log('💡 提示: 请访问Cookie配置页面，添加有效的夸克网盘Cookie')
      }

      // 确保Content-Type存在
      if (!safeHeaders['Content-Type']) {
        safeHeaders['Content-Type'] = 'application/json'
      }

      // 创建一个新的Headers对象来确保所有值都是有效的
      const validHeaders = new Headers()
      
      // 逐个添加验证过的头部
      Object.entries(safeHeaders).forEach(([key, value]) => {
        try {
          if (value && typeof value === 'string' && isValidHeaderValue(value)) {
            validHeaders.set(key, value)
          } else {
            console.warn(`跳过无效的头部值 ${key}:`, value)
          }
        } catch (error) {
          console.warn(`添加头部 ${key} 失败:`, error)
        }
      })

      const proxyOptions: RequestInit = {
        method: options.method || 'GET',
        credentials: 'include', // 包含Cookie
        headers: validHeaders
      }

      // 如果有请求体，添加它
      if (options.body) {
        proxyOptions.body = options.body
      }

      console.log('代理请求选项:', {
        url: proxyUrl,
        method: proxyOptions.method,
        headers: Array.from(validHeaders.keys()),
        hasBody: !!proxyOptions.body,
        hasCookie: validHeaders.has('Cookie')
      })

      // 验证URL的有效性
      if (!proxyUrl || typeof proxyUrl !== 'string') {
        throw new Error('代理URL无效')
      }

      try {
        new URL(proxyUrl) // 验证URL格式
      } catch (urlError) {
        console.error('无效的代理URL格式:', proxyUrl)
        throw new Error(`代理URL格式无效: ${proxyUrl}`)
      }

      const response = await fetch(proxyUrl, proxyOptions)
      
      // 记录响应状态
      if (!response.ok) {
        console.error(`后端代理响应错误: ${response.status} ${response.statusText}`)
        const errorText = await response.text()
        console.error('错误详情:', errorText)
        
        // 重新创建响应对象以便调用者处理
        return new Response(errorText, {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers
        })
      }
      
      console.log('✅ 后端代理请求成功:', response.status)
      return response
    } catch (error) {
      console.error('后端代理请求失败:', error)
      throw error
    }
  }

  // 检查是否应该使用后端代理
  shouldUseProxy(): boolean {
    return this.config.enabled
  }
}

export const backendProxyManager = new BackendProxyManager()

// 自动检测并启用后端代理（如果可用）
export async function autoEnableBackendProxy(): Promise<boolean> {
  try {
    const enabled = await backendProxyManager.enableProxy()
    if (enabled) {
      console.log('🎉 自动启用后端代理成功')
    }
    return enabled
  } catch (error) {
    console.log('⚠️ 自动启用后端代理失败，将使用CORS代理')
    return false
  }
}