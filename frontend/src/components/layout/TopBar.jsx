import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Your legal empowerment hub' },
  '/chat': { title: 'Legal Assistant', subtitle: 'AI-powered legal guidance' },
  '/interview': { title: 'AI Legal Interview', subtitle: 'Structured consultation' },
  '/documents': { title: 'Document Manager', subtitle: 'Analyze legal documents' },
  '/evidence': { title: 'Evidence Vault', subtitle: 'Organize evidence' },
  '/translator': { title: 'Document Translator', subtitle: 'Simplify legal language' },
  '/risk-scanner': { title: 'Risk Scanner', subtitle: 'Identify risks' },
  '/cases': { title: 'My Cases', subtitle: 'Manage legal situations' },
  '/navigation': { title: 'Legal Navigation', subtitle: 'Step-by-step guidance' },
  '/voice': { title: 'Voice Assistant', subtitle: 'Speak your questions' },
  '/profile': { title: 'My Profile', subtitle: 'Account settings' },
  '/emergency': { title: 'Emergency Help', subtitle: 'Urgent guidance' },
  '/router': { title: 'Department Router', subtitle: 'Find authority' },
  '/schemes': { title: 'Scheme Advisor', subtitle: 'Government schemes' },
  '/applications': { title: 'App Generator', subtitle: 'Generate documents' },
  '/court-prep': { title: 'Court Preparation', subtitle: 'Prepare for court' },
}

export default function TopBar() {
  const location = useLocation()
  const { user } = useAuth()
  const info = PAGE_TITLES[location.pathname] || { title: 'JanNyaya AI', subtitle: '' }
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U'

  return (
    <header className="h-20 bg-white border-b border-surface-200 flex items-center justify-between px-8">
      <div>
        <h1 className="text-xl font-bold text-navy-900">{info.title}</h1>
        {info.subtitle && <p className="text-sm text-surface-500">{info.subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm text-emerald-700 font-semibold">AI Online</span>
        </div>
        <button className="relative p-2 hover:bg-surface-100 rounded-lg">
          <Bell size={18} className="text-surface-600" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-600" />
        </button>
        <Link to="/profile" className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-bold shadow-btn hover:shadow-glow-blue transition-all">
          {initials}
        </Link>
      </div>
    </header>
  )
}
