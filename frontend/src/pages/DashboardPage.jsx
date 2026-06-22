import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { userService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  MessageSquare, FileText, Briefcase, Shield,
  Clock, Map, Heart, Mic, ArrowRight,
  TrendingUp, AlertCircle, MessageCircle, FolderOpen, Languages, Siren,
} from 'lucide-react'

const quickActions = [
  { to: '/chat',         icon: MessageSquare,  label: 'Ask a Legal Question', color: 'from-primary-600 to-primary-700',   desc: 'Get rights-aware guidance' },
  { to: '/interview',    icon: MessageCircle,  label: 'AI Legal Interview',   color: 'from-indigo-600 to-indigo-700',     desc: 'AI asks, you answer' },
  { to: '/documents',    icon: FileText,       label: 'Upload Document',      color: 'from-blue-600 to-blue-700',         desc: 'Analyze contracts & notices' },
  { to: '/evidence',     icon: FolderOpen,     label: 'Evidence Vault',       color: 'from-violet-600 to-violet-700',     desc: 'AI-classified evidence files' },
  { to: '/translator',   icon: Languages,      label: 'Translate Legal Doc',  color: 'from-cyan-600 to-cyan-700',         desc: 'Simplify legal language' },
  { to: '/risk-scanner', icon: Shield,         label: 'Scan for Risks',       color: 'from-red-600 to-red-700',           desc: 'Find risky clauses' },
  { to: '/cases',        icon: Briefcase,      label: 'Create a Case',        color: 'from-emerald-600 to-emerald-700',   desc: 'Organize your situation' },
  { to: '/timeline',     icon: Clock,          label: 'Build Timeline',       color: 'from-violet-600 to-violet-700',     desc: 'Structure your events' },
  { to: '/navigation',   icon: Map,            label: 'Legal Navigation',     color: 'from-orange-600 to-orange-700',     desc: 'Step-by-step guidance' },
  { to: '/wellness',     icon: Heart,          label: 'Wellness Support',     color: 'from-pink-600 to-pink-700',         desc: 'Reduce legal stress' },
  { to: '/voice',        icon: Mic,            label: 'Voice Assistant',      color: 'from-teal-600 to-teal-700',         desc: 'Speak your question' },
  { to: '/emergency',    icon: Siren,          label: '🚨 Emergency Help',    color: 'from-red-700 to-red-800',           desc: 'Urgent legal guidance' },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    userService.getStats().then(r => setStats(r.data)).catch(() => {})
  }, [])

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Welcome */}
      <div className="card bg-gradient-to-br from-primary-900/40 to-slate-900 border-primary-700/30">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Welcome, {user?.name?.split(' ')[0]} 👋</h2>
            <p className="text-slate-400 mt-1">
              JanNyaya AI is here to help you understand your legal rights and navigate your situation.
            </p>
          </div>
          <Link to="/chat" className="btn-primary shrink-0 flex items-center gap-2">
            Ask a Question <ArrowRight size={16} />
          </Link>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 flex items-start gap-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 text-sm text-amber-300">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>
            <strong>Legal Awareness Platform:</strong> JanNyaya AI provides information and guidance only.
            It is not a lawyer. Always consult a qualified legal professional for your specific situation.
          </span>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Cases',       value: stats.total_cases,        icon: Briefcase,     color: 'text-primary-400' },
            { label: 'Open Cases',        value: stats.open_cases,         icon: AlertCircle,   color: 'text-amber-400' },
            { label: 'Documents',         value: stats.documents_uploaded, icon: FileText,      color: 'text-blue-400' },
            { label: 'Conversations',     value: stats.conversations,      icon: MessageSquare, color: 'text-emerald-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card flex items-center gap-4">
              <div className={`p-2.5 rounded-xl bg-slate-800 ${color}`}>
                <Icon size={20} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp size={18} className="text-primary-400" />
          Quick Actions
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map(({ to, icon: Icon, label, color, desc }) => (
            <Link
              key={to}
              to={to}
              className="card hover:border-slate-700 hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 shadow-lg`}>
                <Icon size={18} className="text-white" />
              </div>
              <p className="font-semibold text-white text-sm mb-1">{label}</p>
              <p className="text-slate-500 text-xs">{desc}</p>
              <div className="flex items-center gap-1 text-xs text-slate-600 mt-3 group-hover:text-primary-400 transition-colors">
                Open <ArrowRight size={12} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
