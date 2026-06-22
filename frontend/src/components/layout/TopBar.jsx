import React from 'react'
import { useLocation } from 'react-router-dom'
import { Bell, Globe } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const PAGE_TITLES = {
  '/dashboard':    { title: 'Dashboard',          subtitle: 'Your legal empowerment hub' },
  '/chat':         { title: 'Legal Assistant',    subtitle: 'Ask any legal question' },
  '/documents':    { title: 'Document Manager',   subtitle: 'Upload and analyze legal documents' },
  '/risk-scanner': { title: 'Legal Risk Scanner', subtitle: 'Identify risks in your documents' },
  '/cases':        { title: 'My Cases',           subtitle: 'Manage your legal situations' },
  '/timeline':     { title: 'Case Timeline',      subtitle: 'Generate a timeline of events' },
  '/navigation':   { title: 'Legal Navigation',   subtitle: 'Step-by-step legal guidance' },
  '/wellness':     { title: 'Wellness Support',   subtitle: 'Emotional support during legal stress' },
  '/voice':        { title: 'Voice Assistant',    subtitle: 'Speak your legal questions' },
  '/profile':      { title: 'My Profile',         subtitle: 'Manage your account' },
  '/innocence':    { title: 'Innocence Support',   subtitle: 'Guidance for unintentional involvement' },
}

export default function TopBar() {
  const location = useLocation()
  const { user } = useAuth()
  const info = PAGE_TITLES[location.pathname] || { title: 'JanNyaya AI', subtitle: '' }

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 shrink-0">
      <div>
        <h1 className="text-lg font-bold text-white">{info.title}</h1>
        {info.subtitle && <p className="text-xs text-slate-500">{info.subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-400">
          <Globe size={13} />
          <span>{user?.language_preference?.toUpperCase() || 'EN'}</span>
        </div>
        <button className="relative w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-all">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary-500" />
        </button>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  )
}
