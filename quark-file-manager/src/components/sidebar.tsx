import React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { 
  LayoutDashboard, 
  Cookie, 
  FolderOpen, 
  Code, 
  ScrollText,
  Settings,
  AlertTriangle,
  Play,
  TestTube,
  BookOpen,
  BarChart3
} from 'lucide-react'
import type { ActiveTab } from '@/App'

interface SidebarProps {
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
}

  const menuItems: Array<{ id: ActiveTab; label: string; icon: any }> = [
    { id: 'dashboard', label: '仪表板', icon: BarChart3 },
    { id: 'setup-guide', label: '配置指南', icon: BookOpen },
    { id: 'cookie', label: 'Cookie配置', icon: Cookie },
    { id: 'files', label: '文件管理', icon: FolderOpen },
    { id: 'script', label: '脚本编辑器', icon: Code },
    { id: 'error', label: '错误处理', icon: AlertTriangle },
    { id: 'logs', label: '操作日志', icon: ScrollText },
    { id: 'test', label: '实时测试', icon: TestTube }
  ]

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">夸克管理器</h1>
            <p className="text-sm text-gray-500">文件批量处理</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <Button
              key={item.id}
              variant={activeTab === item.id ? "default" : "ghost"}
              className={cn(
                "w-full justify-start text-left",
                activeTab === item.id 
                  ? "bg-blue-600 text-white hover:bg-blue-700" 
                  : "text-gray-700 hover:bg-gray-100"
              )}
              onClick={() => onTabChange(item.id)}
            >
              <Icon className="w-4 h-4 mr-3" />
              {item.label}
            </Button>
          )
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          版本 1.0.0
        </div>
      </div>
    </div>
  )
}