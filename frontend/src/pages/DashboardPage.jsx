import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { userService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  MessageSquare, FileText, Briefcase, Shield,
  Map, Mic, ArrowRight, AlertCircle, MessageCircle,
  FolderOpen, Languages, Siren, Scale, Activity,
  Building2, Gift, FileEdit, Gavel, TrendingUp,
  Search, Bell, ChevronRight,
} from 'lucide-react'

const FEATURE_CARDS = [
  { to: '/chat',         icon: MessageSquare, label: 'Legal Assistant',   desc: 'Ask any legal question',       color: 'from-navy-800 to-navy-900',     accent: 'bg-blue-50 text-blue-700' },
  { to: '/interview',    icon: MessageCircle, label: 'AI Interview',      desc: 'Structured consultation',      color: 'from-indigo-600 to-indigo-800', accent: 'bg-indigo-50 text-indigo-700' },
  { to: '/router',       icon: Building2,     label: 'Dept. Router',      desc: 'Find the right authority',     color: 'from-amber-500 to-amber-700',   accent: 'bg-amber-50 text-amber-700' },
  { to: '/schemes',      icon: Gift,          label: 'Scheme Advisor',    desc: 'Government schemes for you',   color: 'from-emerald-600 to-emerald-800', accent: 'bg-emerald-50 text-emerald-700' },
  { to: '/applications', icon: FileEdit,      label: 'App Generator',     desc: 'Generate legal documents',     color: 'from-violet-600 to-violet-800', accent: 'bg-violet-50 text-violet-700' },
  { to: '/court-prep',   icon: Gavel,         label: 'Court Prep',        desc: 'Prepare before court',         color: 'from-orange-600 to-orange-800', accent: 'bg-orange-50 text-orange-700' },
  { to: '/documents',    icon: FileText,      label: 'Doc Analyzer',      desc: 'Analyze contracts & notices',  color: 'from-blue-600 to-blue-800',     accent: 'bg-blue-50 text-blue-700' },
  { to: '/evidence',     icon: FolderOpen,    label: 'Evidence Vault',    desc: 'AI-classified evidence',       color: 'from-purple-600 to-purple-800', accent: 'bg-purple-50 text-purple-700' },
  { to: '/translator',   icon: Languages,     label: 'Doc Translator',    desc: 'Simplify legal language',      color: 'from-cyan-600 to-cyan-800',     accent: 'bg-cyan-50 text-cyan-700' },
  { to: '/risk-scanner', icon: Shield,        label: 'Risk Scanner',      desc: 'Find risky clauses',           color: 'from-rose-600 to-rose-800',     accent: 'bg-rose-50 text-rose-700' },
  { to: '/navigation',   icon: Map,           label: 'Legal Navigation',  desc: 'Step-by-step guidance',        color: 'from-teal-600 to-teal-800',     accent: 'bg-teal-50 text-teal-700' },
  { to: '/voice',        icon: Mic,           label: 'Voice Assistant',   desc: 'Speak your question',          color: 'from-sky-600 to-sky-800',       accent: 'bg-sky-50 text-sky-700' },
  { to: '/emergency',    icon: Siren,         label: 'Emergency Help',    desc: 'Urgent legal guidance',        color: 'from-red-600 to-red-700',       accent: 'bg-red-50 text-red-700', emergency: true },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

function StatCard({ label, value, icon: Icon, gradient, border, loading, trend }) {
  return (
    <motion.div variants={item} className="stat-card relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r ${gradient}`} />
      <div className="flex items-start justify-between pt-1">
        <div>
          {loading
            ? <div className="skeleton h-8 w-14 mb-1" />
            : <p className="text-3xl font-display font-bold text-navy-900">{value ?? '—'}</p>
          }
          <p className="text-sm font-medium text-surface-500 mt-1">{label}</p>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br ${gradient} shadow-sm`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
      {trend && (
        <div className="flex items-center gap-1 mt-3 text-xs text-emerald-600 font-semibold">
          <TrendingUp size={12} /> {trend}
        </div>
      )}
    </motion.div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const firstName = user?.name?.split(' ')[0] || 'there'

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  useEffect(() => {
    userService.getStats()
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setStatsLoading(false))
  }, [])

  return (
    <div className="space-y-8 max-w-7xl mx-auto">

      {/* ── Hero Banner ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl"
        style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 60%, #2563EB 100%)' }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-gold-500/10 pointer-events-none" />
        <div className="absolute top-8 right-48 w-24 h-24 rounded-full bg-blue-400/10 pointer-events-none" />

        <div className="relative p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                  <Scale size={18} className="text-gold-400" />
                </div>
                <span className="text-xs text-gold-400 font-bold uppercase tracking-[0.15em]">AI Legal Operating System</span>
              </div>
              <h2 className="text-3xl font-display font-bold text-white mb-2">
                {greeting}, {firstName} 👋
              </h2>
              <p className="text-blue-200 text-sm max-w-lg leading-relaxed">
                JanNyaya AI — your complete legal companion. Interview, route, generate documents, prepare for court, and discover government schemes.
              </p>
            </div>
            <Link to="/chat"
              className="shrink-0 flex items-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-900 font-bold text-sm px-6 py-3 rounded-xl transition-all duration-200 shadow-gold hover:shadow-glow-gold active:scale-95 whitespace-nowrap">
              Ask a Question <ArrowRight size={15} />
            </Link>
          </div>

          {/* Disclaimer */}
          <div className="mt-6 flex items-start gap-3 bg-white/8 border border-white/15 rounded-xl p-4 text-sm text-blue-100">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-gold-400" />
            <span>
              <strong className="text-white">Legal Awareness Platform:</strong> JanNyaya AI provides information and guidance only.
              Always consult a qualified legal professional for your specific situation.
            </span>
          </div>
        </div>
      </motion.div>

      {/* ── Stats ───────────────────────────────────────────────── */}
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

      {/* ── Feature Cards ───────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-navy-900 flex items-center justify-center">
              <Activity size={15} className="text-gold-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-navy-900">All Features</h3>
          </div>
          <span className="text-xs text-surface-400 font-medium">{FEATURE_CARDS.length} tools available</span>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {FEATURE_CARDS.map(({ to, icon: Icon, label, desc, color, accent, emergency }) => (
            <motion.div key={to} variants={item}>
              <Link to={to} className={`card-feature block ${emergency ? 'border-red-200 hover:border-red-400 bg-red-50/30' : ''}`}>
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform duration-200`}>
                  <Icon size={20} className="text-white" />
                </div>
                {/* Label */}
                <p className={`font-display font-bold text-sm mb-1 ${emergency ? 'text-red-700' : 'text-navy-900'}`}>{label}</p>
                {/* Desc */}
                <p className="text-surface-500 text-xs mb-4 leading-relaxed">{desc}</p>
                {/* CTA */}
                <div className={`flex items-center gap-1.5 text-xs font-semibold transition-colors
                  ${emergency ? 'text-red-500 group-hover:text-red-700' : 'text-navy-600 group-hover:text-navy-900'}`}>
                  Open <ChevronRight size={12} />
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
