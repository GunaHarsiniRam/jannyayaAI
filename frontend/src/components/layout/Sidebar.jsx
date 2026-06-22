import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Scale, MessageSquare, FileText, Shield, Briefcase,
  Clock, Map, Heart, Mic, User, LogOut, ChevronLeft,
  ChevronRight, LayoutDashboard, Siren,
  FolderOpen, Languages, MessageCircle,
} from 'lucide-react'

const navItems = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/chat',         icon: MessageSquare,   label: 'Legal Assistant' },
  { to: '/interview',    icon: MessageCircle,   label: 'AI Interview' },
  { to: '/documents',    icon: FileText,         label: 'Documents' },
  { to: '/evidence',     icon: FolderOpen,       label: 'Evidence Vault' },
  { to: '/translator',   icon: Languages,        label: 'Doc Translator' },
  { to: '/risk-scanner', icon: Shield,           label: 'Risk Scanner' },
  { to: '/cases',        icon: Briefcase,        label: 'My Cases' },
  { to: '/timeline',     icon: Clock,            label: 'Timeline' },
  { to: '/navigation',   icon: Map,              label: 'Legal Navigation' },
  { to: '/emergency',    icon: Siren,            label: 'Emergency Help',  emergency: true },
  { to: '/wellness',     icon: Heart,            label: 'Wellness Support' },
  { to: '/voice',        icon: Mic,              label: 'Voice Assistant' },
  { to: '/profile',      icon: User,             label: 'Profile' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <aside className={`
      flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300
      ${collapsed ? 'w-16' : 'w-64'}
    `}>
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-slate-800 min-h-[64px]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shrink-0 shadow-lg shadow-primary-900/30">
          <Scale size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="font-bold text-white text-sm leading-tight">JanNyaya AI</p>
            <p className="text-xs text-slate-500">Justice for Every Person</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label, emergency }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
              ${isActive
                ? emergency
                  ? 'bg-red-600/20 text-red-400 border border-red-600/30'
                  : 'bg-primary-600/20 text-primary-400 border border-primary-600/30'
                : emergency
                  ? 'text-red-500/70 hover:text-red-400 hover:bg-red-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}
            `}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="p-2 border-t border-slate-800 space-y-1">
        {!collapsed && (
          <div className="px-3 py-2">
            <p className="text-xs font-semibold text-slate-200 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Logout"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-xl text-slate-600 hover:text-slate-400 hover:bg-slate-800 transition-all"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  )
}
