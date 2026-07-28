import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Bell, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const PAGE_TITLES = {
  '/dashboard':    { title: 'Dashboard',           subtitle: 'Your legal empowerment hub' },
  '/chat':         { title: 'Legal Assistant',     subtitle: 'AI-powered legal guidance' },
  '/interview':    { title: 'AI Legal Interview',  subtitle: 'Structured legal consultation' },
  '/documents':    { title: 'Document Manager',    subtitle: 'Upload and analyze legal documents' },
  '/evidence':     { title: 'Evidence Vault',      subtitle: 'Organize and classify your evidence' },
  '/translator':   { title: 'Document Translator', subtitle: 'Simplify complex legal language' },
  '/risk-scanner': { title: 'Legal Risk Scanner',  subtitle: 'Identify risks in your documents' },
  '/cases':        { title: 'My Cases',            subtitle: 'Manage your legal situations' },
  '/navigation':   { title: 'Legal Navigation',    subtitle: 'Step-by-step legal guidance' },
  '/voice':        { title: 'Voice Assistant',     subtitle: 'Speak your legal questions' },
  '/profile':      { title: 'My Profile',          subtitle: 'Manage your account settings' },
  '/emergency':    { title: 'Emergency Help',      subtitle: 'Urgent legal guidance' },
  '/router':       { title: 'Department Router',   subtitle: 'Find the right authority' },
  '/schemes':      { title: 'Scheme Advisor',      subtitle: 'Government schemes for you' },
  '/applications': { title: 'App Generator',       subtitle: 'Generate legal documents' },
  '/court-prep':   { title: 'Court Preparation',   subtitle: 'Prepare before court' },
}

export default function TopBar() {
  const location = useLocation()
  const { user } = useAuth()
  const info = PAGE_TITLES[location.pathname] || { title: 'JanNyaya AI', subtitle: '' }
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U'

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })

  return (
    <header className="h-16 bg-white border-b border-surface-200 flex items-center justify-between px-6 shrink-0"
      style={{ boxShadow: '0 1px 0 #E5E7EB, 0 2px 8px rgba(0,0,0,0.03)' }}
    >
      {/* Left: page title */}
      <div>
        <h1 className="text-base font-display font-bold text-navy-900 leading-tight">{info.title}</h1>
        {info.subtitle && (
          <p className="text-[11px] text-surface-400 leading-tight mt-0.5">{info.subtitle}</p>
        )}
      </div>

      {/* Right: date + status + bell + avatar */}
      <div className="flex items-center gap-2">
        {/* Date */}
        <span className="hidden lg:block text-xs text-surface-400 font-medium mr-2">{today}</span>

        {/* AI Status */}
        <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5 text-xs text-emerald-700 font-semibold">
          <span className="status-dot online" />
          AI Online
        </div>

        {/* Notification */}
        <button className="relative btn-icon">
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-navy-600" />
        </button>

        {/* Avatar */}
        <Link to="/profile"
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-navy-800 to-navy-900 flex items-center justify-center text-gold-400 font-bold text-sm shadow-navy hover:shadow-glow-blue transition-all">
          {initials}
        </Link>
      </div>
    </header>
  )
}
