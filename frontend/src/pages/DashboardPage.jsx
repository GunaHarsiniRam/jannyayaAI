import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { userService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  MessageSquare, FileText, Briefcase, Shield,
  Map, Mic, ArrowRight, AlertCircle, MessageCircle,
  FolderOpen, Languages, Siren, Scale, Activity,
  Building2, Gift, FileEdit, Gavel, TrendingUp, ChevronRight,
} from 'lucide-react'

const FEATURE_CARDS = [
  { to: '/chat',         icon: MessageSquare, label: 'Legal Assistant',    desc: 'Ask any legal question in plain language',     color: 'from-navy-800 to-navy-900',       tag: 'AI Chat' },
  { to: '/interview',    icon: MessageCircle, label: 'AI Interview',       desc: 'Structured 5-question case consultation',      color: 'from-indigo-600 to-indigo-800',   tag: 'Interview' },
  { to: '/router',       icon: Building2,     label: 'Department Router',  desc: 'Find the exact authority for your problem',    color: 'from-amber-500 to-amber-700',     tag: 'Routing' },
  { to: '/schemes',      icon: Gift,          label: 'Scheme Advisor',     desc: 'Discover government schemes you qualify for',  color: 'from-emerald-600 to-emerald-800', tag: 'Welfare' },
  { to: '/applications', icon: FileEdit,      label: 'App Generator',      desc: 'Generate ready-to-submit legal documents',     color: 'from-violet-600 to-violet-800',   tag: 'Documents' },
  { to: '/court-prep',   icon: Gavel,         label: 'Court Preparation',  desc: 'Preparation score + checklist before court',   color: 'from-orange-600 to-orange-800',   tag: 'Court' },
  { to: '/documents',    icon: FileText,      label: 'Doc Analyzer',       desc: 'Analyze contracts, notices, agreements',       color: 'from-blue-600 to-blue-800',       tag: 'Analysis' },
  { to: '/evidence',     icon: FolderOpen,    label: 'Evidence Vault',     desc: 'AI-classified evidence with importance score', color: 'from-purple-600 to-purple-800',   tag: 'Evidence' },
  { to: '/translator',   icon: Languages,     label: 'Doc Translator',     desc: 'Simplify legal jargon into plain language',    color: 'from-cyan-600 to-cyan-800',       tag: 'Translate' },
  { to: '/risk-scanner', icon: Shield,        label: 'Risk Scanner',       desc: 'RED / YELLOW / GREEN clause risk analysis',    color: 'from-rose-600 to-rose-800',       tag: 'Risk' },
  { to: '/navigation',   icon: Map,           label: 'Legal Navigation',   desc: 'Step-by-step legal procedure guidance',        color: 'from-teal-600 to-teal-800',       tag: 'Guide' },
  { to: '/voice',        icon: Mic,           label: 'Voice Assistant',    desc: 'Speak your question — AI responds in voice',   color: 'from-sky-600 to-sky-800',         tag: 'Voice' },
  { to: '/emergency',    icon: Siren,         label: 'Emergency Help',     desc: 'Immediate guidance for urgent legal crises',   color: 'from-red-600 to-red-700',         tag: 'Urgent', emergency: true },
]

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } }
const cardItem  = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } } }

function StatCard({ label, value, icon: Icon, gradient, loading, trend }) {
  return (
    <motion.div variants={cardItem} className="stat-card relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-[18px] bg-gradient-to-r ${gradient}`} />
      <div className="flex items-start justify-between pt-2">
        <div>
          {loading
            ? <div className="skeleton h-9 w-16 mb-1 rounded-lg" />
            : <p className="text-3xl font-display font-bold text-navy-900">{value ?? '—'}</p>
          }
          <p className="text-sm font-medium text-surface-500 mt-1">{label}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${gradient} shadow-sm`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
      {trend && (
        <div className="flex items-center gap-1 mt-3 text-xs text-emerald-600 font-semibold">
          <TrendingUp size={11} /> {trend}
        </div>
      )}
    </motion.div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats]               = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const firstName = user?.name?.split(' ')[0] || 'there'
  const hour      = new Date().getHours()
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  useEffect(() => {
    userService.getStats()
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setStatsLoading(false))
  }, [])

  return (
    <div className="space-y-8 max-w-7xl mx-auto">

      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl"
        style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 55%, #2563EB 100%)' }}
      >
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-blue-400/10 pointer-events-none" />
        <div className="absolute top-6 right-52 w-28 h-28 rounded-full bg-white/5 pointer-events-none" />

        <div className="relative p-8 sm:p-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                  <Scale size={18} className="text-gold-400" />
                </div>
                <span className="text-xs text-gold-400 font-bold uppercase tracking-[0.15em]">
                  AI Legal Operating System
                </span>
              </div>
              <h2 className="text-3xl font-display font-bold text-white mb-2">
                {greeting}, {firstName} 👋
              </h2>
              <p className="text-blue-200 text-sm max-w-lg leading-relaxed">
                JanNyaya AI — your complete legal companion. Interview, route, generate documents,
                prepare for court, and discover government schemes — all in one platform.
              </p>
            </div>
            <Link
              to="/chat"
              className="shrink-0 flex items-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-900 font-bold text-sm px-6 py-3.5 rounded-xl transition-all duration-200 shadow-gold hover:shadow-glow-gold active:scale-95 whitespace-nowrap"
            >
              Ask a Legal Question <ArrowRight size={15} />
            </Link>
          </div>

          <div
            className="mt-6 flex items-start gap-3 rounded-xl p-4 text-sm text-blue-100"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}
          >
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-gold-400" />
            <span>
              <strong className="text-white">Legal Awareness Platform:</strong> JanNyaya AI provides
              information and guidance only. Always consult a qualified legal professional for your specific situation.
            </span>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        <StatCard label="Total Cases"   value={stats?.total_cases}        icon={Briefcase}     gradient="from-navy-700 to-navy-900"       loading={statsLoading} trend="+2 this week" />
        <StatCard label="Open Cases"    value={stats?.open_cases}         icon={AlertCircle}   gradient="from-amber-500 to-amber-700"     loading={statsLoading} />
        <StatCard label="Documents"     value={stats?.documents_uploaded} icon={FileText}      gradient="from-blue-600 to-blue-800"       loading={statsLoading} trend="3 new" />
        <StatCard label="Conversations" value={stats?.conversations}      icon={MessageSquare} gradient="from-emerald-600 to-emerald-800" loading={statsLoading} />
      </motion.div>

      {/* Feature Cards */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-navy-900 flex items-center justify-center">
              <Activity size={16} className="text-gold-400" />
            </div>
            <div>
              <h3 className="text-lg font-display font-bold text-navy-900">All Features</h3>
              <p className="text-xs text-surface-500">{FEATURE_CARDS.length} AI-powered legal tools</p>
            </div>
          </div>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {FEATURE_CARDS.map(({ to, icon: Icon, label, desc, color, tag, emergency }) => (
            <motion.div key={to} variants={cardItem}>
              <Link
                to={to}
                className={`card-feature group ${emergency ? 'border-red-200 hover:border-red-400' : ''}`}
                style={emergency ? { background: '#FFF5F5' } : {}}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-200`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg"
                    style={emergency
                      ? { background: '#FEE2E2', color: '#991B1B' }
                      : { background: '#EFF6FF', color: '#1E40AF' }}
                  >
                    {tag}
                  </span>
                </div>
                <p className={`font-display font-bold text-sm mb-1.5 ${emergency ? 'text-red-700' : 'text-navy-900'}`}>
                  {label}
                </p>
                <p className="text-surface-500 text-xs leading-relaxed mb-4">{desc}</p>
                <div className={`flex items-center gap-1 text-xs font-semibold transition-colors
                  ${emergency ? 'text-red-500 group-hover:text-red-700' : 'text-blue-600 group-hover:text-navy-900'}`}>
                  Open <ChevronRight size={12} />
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
      >
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
            <TrendingUp size={15} className="text-emerald-700" />
          </div>
          <h3 className="font-display font-bold text-navy-900">Quick Start</h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { to: '/emergency', label: '🚨 Emergency Help',  desc: 'Urgent legal crisis',       bg: '#FEF2F2', border: '#FECACA', text: '#991B1B' },
            { to: '/chat',      label: '⚖️ Ask a Question',  desc: 'Legal AI assistant',         bg: '#EFF6FF', border: '#BFDBFE', text: '#1E40AF' },
            { to: '/cases',     label: '📁 Create a Case',   desc: 'Start managing your case',   bg: '#ECFDF5', border: '#A7F3D0', text: '#065F46' },
          ].map(({ to, label, desc, bg, border, text }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center justify-between p-4 rounded-xl border-2 transition-all hover:shadow-md"
              style={{ background: bg, borderColor: border }}
            >
              <div>
                <p className="font-bold text-sm" style={{ color: text }}>{label}</p>
                <p className="text-xs mt-0.5" style={{ color: text, opacity: 0.7 }}>{desc}</p>
              </div>
              <ChevronRight size={16} style={{ color: text }} />
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
