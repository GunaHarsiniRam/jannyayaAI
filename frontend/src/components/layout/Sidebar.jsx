import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import {
  Scale, MessageSquare, FileText, Shield, Briefcase,
  Map, Mic, User, LogOut, ChevronLeft, ChevronRight,
  LayoutDashboard, Siren, FolderOpen, Languages,
  MessageCircle, Building2, Gift, FileEdit, Gavel,
} from 'lucide-react'

const NAV_GROUPS = [
  {
    label: 'Main',
    items: [{ to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' }],
  },
  {
    label: 'AI Modules',
    items: [
      { to: '/chat',      icon: MessageSquare, label: 'Legal Assistant' },
      { to: '/interview', icon: MessageCircle, label: 'AI Interview' },
      { to: '/router',    icon: Building2,     label: 'Department Router' },
      { to: '/voice',     icon: Mic,           label: 'Voice Assistant' },
    ],
  },
  {
    label: 'Documents',
    items: [
      { to: '/documents',    icon: FileText,   label: 'Documents' },
      { to: '/evidence',     icon: FolderOpen, label: 'Evidence Vault' },
      { to: '/translator',   icon: Languages,  label: 'Doc Translator' },
      { to: '/risk-scanner', icon: Shield,     label: 'Risk Scanner' },
      { to: '/applications', icon: FileEdit,   label: 'App Generator' },
    ],
  },
  {
    label: 'Cases',
    items: [
      { to: '/cases',      icon: Briefcase, label: 'My Cases' },
      { to: '/navigation', icon: Map,       label: 'Legal Navigation' },
      { to: '/court-prep', icon: Gavel,     label: 'Court Preparation' },
      { to: '/schemes',    icon: Gift,      label: 'Scheme Advisor' },
    ],
  },
  {
    label: 'Emergency',
    items: [{ to: '/emergency', icon: Siren, label: 'Emergency Help', emergency: true }],
  },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() { logout(); navigate('/login') }

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U'

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 256 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="flex flex-col shrink-0 bg-white border-r border-surface-200 overflow-hidden"
      style={{ boxShadow: '2px 0 16px rgba(0,0,0,0.05)' }}
    >
      {/* Logo */}
      <div className={`flex items-center min-h-[64px] border-b border-surface-100 ${collapsed ? 'px-3 justify-center' : 'px-4 gap-3'}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-navy-800 to-navy-900 flex items-center justify-center shrink-0 shadow-navy">
          <Scale size={17} className="text-gold-400" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <p className="font-display font-bold text-navy-900 text-sm leading-tight">JanNyaya AI</p>
              <p className="text-[10px] text-gold-600 font-semibold tracking-widest uppercase">Justice for Every Person</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-5">
        {NAV_GROUPS.map(group => (
          <div key={group.label}>
            {!collapsed && <p className="section-title">{group.label}</p>}
            <div className="space-y-0.5">
              {group.items.map(({ to, icon: Icon, label, emergency }) => (
                <NavLink key={to} to={to} title={collapsed ? label : undefined}>
                  {({ isActive }) => (
                    <div className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                      transition-all duration-150 group relative
                      ${isActive
                        ? emergency
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'bg-navy-900 text-white shadow-sm'
                        : emergency
                          ? 'text-red-600 hover:bg-red-50'
                          : 'text-surface-600 hover:text-surface-900 hover:bg-surface-100'}
                      ${collapsed ? 'justify-center' : ''}
                    `}>
                      <Icon size={17} className={`shrink-0 transition-transform duration-150 group-hover:scale-110
                        ${isActive ? 'text-white' : emergency ? 'text-red-500' : 'text-surface-500 group-hover:text-surface-700'}`}
                      />
                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="truncate"
                          >
                            {label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {isActive && !collapsed && (
                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-gold-400 shrink-0" />
                      )}
                    </div>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="divider mx-3 my-0" />

      {/* Profile + Logout */}
      <div className="p-2 pb-3 space-y-0.5">
        <NavLink to="/profile">
          {({ isActive }) => (
            <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 cursor-pointer
              ${isActive ? 'bg-navy-900 text-white' : 'text-surface-600 hover:text-surface-900 hover:bg-surface-100'}
              ${collapsed ? 'justify-center' : ''}`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0
                ${isActive ? 'bg-white/20 text-white' : 'bg-navy-900 text-gold-400'}`}>
                {initials}
              </div>
              <AnimatePresence>
                {!collapsed && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 min-w-0">
                    <p className={`text-xs font-semibold truncate ${isActive ? 'text-white' : 'text-surface-800'}`}>{user?.name}</p>
                    <p className={`text-[10px] truncate ${isActive ? 'text-white/70' : 'text-surface-400'}`}>{user?.email}</p>
                  </motion.div>
                )}
              </AnimatePresence>
              {!collapsed && <User size={13} className={isActive ? 'text-white/60' : 'text-surface-400'} />}
            </div>
          )}
        </NavLink>

        <button onClick={handleLogout} title="Sign Out"
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
            text-surface-500 hover:text-red-600 hover:bg-red-50 transition-all duration-150
            ${collapsed ? 'justify-center' : ''}`}>
          <LogOut size={16} className="shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-xl text-surface-400
            hover:text-surface-700 hover:bg-surface-100 transition-all duration-150">
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>
    </motion.aside>
  )
}
