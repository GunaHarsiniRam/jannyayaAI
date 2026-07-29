import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Scale, MessageSquare, FileText, Shield, Briefcase, Map, Mic, LogOut,
  LayoutDashboard, Siren, FolderOpen, Languages, MessageCircle, 
  Building2, Gift, FileEdit, Gavel, ChevronLeft, ChevronRight
} from 'lucide-react'

const NAV_GROUPS = [
  { label: 'Main', items: [{ to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' }] },
  { label: 'AI Modules', items: [
    { to: '/chat', icon: MessageSquare, label: 'Legal Assistant' },
    { to: '/interview', icon: MessageCircle, label: 'AI Interview' },
    { to: '/router', icon: Building2, label: 'Department Router' },
    { to: '/voice', icon: Mic, label: 'Voice Assistant' },
  ]},
  { label: 'Documents', items: [
    { to: '/documents', icon: FileText, label: 'Documents' },
    { to: '/evidence', icon: FolderOpen, label: 'Evidence Vault' },
    { to: '/translator', icon: Languages, label: 'Doc Translator' },
    { to: '/risk-scanner', icon: Shield, label: 'Risk Scanner' },
    { to: '/applications', icon: FileEdit, label: 'App Generator' },
  ]},
  { label: 'Cases', items: [
    { to: '/cases', icon: Briefcase, label: 'My Cases' },
    { to: '/navigation', icon: Map, label: 'Legal Navigation' },
    { to: '/court-prep', icon: Gavel, label: 'Court Preparation' },
    { to: '/schemes', icon: Gift, label: 'Scheme Advisor' },
  ]},
  { label: 'Emergency', items: [{ to: '/emergency', icon: Siren, label: 'Emergency Help', emergency: true }] },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U'

  return (
    <aside className={`flex flex-col shrink-0 bg-navy-900 text-white overflow-hidden transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
      <div className={`flex items-center min-h-[72px] border-b border-white/10 ${collapsed ? 'px-4 justify-center' : 'px-5 gap-3'}`}>
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
          <Scale size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-white">JanNyaya AI</p>
            <p className="text-xs text-blue-300">Legal Empowerment</p>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className={`ml-auto p-2 rounded-lg hover:bg-white/10 ${collapsed ? 'ml-0' : ''}`}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {NAV_GROUPS.map(group => (
          <div key={group.label}>
            {!collapsed && <p className="text-xs font-bold text-white/40 uppercase px-3 mb-2">{group.label}</p>}
            <div className="space-y-1">
              {group.items.map(({ to, icon: Icon, label, emergency }) => (
                <NavLink key={to} to={to}>
                  {({ isActive }) => (
                    <div className={`flex items-center gap-3 px-3 py-3 rounded-xl font-semibold transition-all
                      ${isActive ? (emergency ? 'bg-red-600' : 'bg-blue-600') : 
                        (emergency ? 'text-red-400 hover:bg-red-600/20' : 'text-white/70 hover:bg-white/10')}
                      ${collapsed ? 'justify-center' : ''}`}>
                      <Icon size={20} />
                      {!collapsed && <span>{label}</span>}
                    </div>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <NavLink to="/profile">
          {({ isActive }) => (
            <div className={`flex items-center gap-3 px-3 py-3 rounded-xl ${isActive ? 'bg-blue-600' : 'hover:bg-white/10'} ${collapsed ? 'justify-center' : ''}`}>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center font-bold">
                {initials}
              </div>
              {!collapsed && <span className="font-semibold">{user?.name || 'Profile'}</span>}
            </div>
          )}
        </NavLink>
        <button onClick={() => { logout(); navigate('/login'); }}
          className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-red-600/20 mt-2 ${collapsed ? 'justify-center' : ''}`}>
          <LogOut size={20} />
          {!collapsed && <span className="font-semibold">Logout</span>}
        </button>
      </div>
    </aside>
  )
}
