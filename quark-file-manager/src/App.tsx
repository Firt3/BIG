import React, { useState } from 'react'
import { Sidebar } from '@/components/sidebar'
import { Dashboard } from '@/components/dashboard'
import { CookieConfig } from '@/components/cookie-config'
import { FileManager } from '@/components/file-manager'
import { ScriptEditor } from '@/components/script-editor'
import { ErrorConfig } from '@/components/error-config'
import { LogViewer } from '@/components/log-viewer'
import { RealtimeTest } from '@/components/realtime-test'
import { QuarkSetupGuide } from '@/components/quark-setup-guide'

export type ActiveTab = 'dashboard' | 'cookie' | 'files' | 'script' | 'logs' | 'error' | 'test' | 'setup-guide'

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard')

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'cookie':
        return <CookieConfig />
      case 'files':
        return <FileManager />
      case 'script':
        return <ScriptEditor />
      case 'logs':
        return <LogViewer />
      case 'error':
        return <ErrorConfig />
      case 'test':
        return <RealtimeTest />
      case 'setup-guide':
        return <QuarkSetupGuide />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>
    </div>
  )
}

export default App