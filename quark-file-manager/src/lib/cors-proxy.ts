// CORS代理配置
export interface ProxyConfig {
  enabled: boolean
  proxyUrl: string
  timeout: number
}

// 默认代理配置
export const defaultProxyConfig: ProxyConfig = {
  enabled: true,
  proxyUrl: 'https://cors-anywhere.herokuapp.com/', // 公共CORS代理
  timeout: 10000
}

// 可用的CORS代理服务列表
export const availableProxies = [
  'https://cors-anywhere.herokuapp.com/',
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?',
  'https://proxy.cors.sh/',
  'https://cors.bridged.cc/'
]

// 代理URL构建器
export function buildProxyUrl(targetUrl: string, proxyConfig: ProxyConfig = defaultProxyConfig): string {
  if (!proxyConfig.enabled) {
    return targetUrl
  }
  
  // 对于不同的代理服务，URL构建方式可能不同
  const proxyUrl = proxyConfig.proxyUrl
  
  if (proxyUrl.includes('allorigins.win')) {
    return `${proxyUrl}${encodeURIComponent(targetUrl)}`
  } else if (proxyUrl.includes('corsproxy.io')) {
    return `${proxyUrl}${encodeURIComponent(targetUrl)}`
  } else {
    // 默认方式（cors-anywhere等）
    return `${proxyUrl}${targetUrl}`
  }
}

// 检测代理可用性
export async function testProxy(proxyUrl: string): Promise<boolean> {
  try {
    const testUrl = buildProxyUrl('https://httpbin.org/get', { enabled: true, proxyUrl, timeout: 5000 })
    const response = await fetch(testUrl, {
      method: 'GET',
      timeout: 5000
    } as any)
    
    return response.ok
  } catch (error) {
    console.warn(`代理 ${proxyUrl} 不可用:`, error)
    return false
  }
}

// 自动选择可用代理
export async function selectBestProxy(): Promise<string> {
  for (const proxy of availableProxies) {
    const isAvailable = await testProxy(proxy)
    if (isAvailable) {
      console.log(`选择代理: ${proxy}`)
      return proxy
    }
  }
  
  console.warn('没有可用的代理服务，将直接请求（可能遇到CORS问题）')
  return ''
}

// 代理管理器
class ProxyManager {
  private currentProxy: string = ''
  private proxyConfig: ProxyConfig = defaultProxyConfig

  async initialize(): Promise<void> {
    if (this.proxyConfig.enabled) {
      this.currentProxy = await selectBestProxy()
      this.proxyConfig.proxyUrl = this.currentProxy
    }
  }

  getConfig(): ProxyConfig {
    return { ...this.proxyConfig }
  }

  updateConfig(config: Partial<ProxyConfig>): void {
    this.proxyConfig = { ...this.proxyConfig, ...config }
  }

  buildUrl(targetUrl: string): string {
    return buildProxyUrl(targetUrl, this.proxyConfig)
  }

  async switchProxy(): Promise<boolean> {
    const currentIndex = availableProxies.indexOf(this.currentProxy)
    const nextIndex = (currentIndex + 1) % availableProxies.length
    const nextProxy = availableProxies[nextIndex]
    
    const isAvailable = await testProxy(nextProxy)
    if (isAvailable) {
      this.currentProxy = nextProxy
      this.proxyConfig.proxyUrl = nextProxy
      console.log(`切换到代理: ${nextProxy}`)
      return true
    }
    
    return false
  }
}

export const proxyManager = new ProxyManager()

// 初始化代理管理器
proxyManager.initialize().catch(console.error)