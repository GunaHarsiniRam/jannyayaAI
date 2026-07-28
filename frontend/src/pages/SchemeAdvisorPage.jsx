import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Gift, Loader2, AlertCircle, RotateCcw, ExternalLink,
  Phone, CheckCircle, FileText, Zap, ChevronDown, ChevronUp,
  Briefcase, Wheat, User, Users, Heart, Accessibility,
  ShoppingCart, Home, Laptop, Scale,
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { label: 'Worker / Employee', icon: Briefcase },
  { label: 'Farmer',            icon: Wheat },
  { label: 'Woman',             icon: User },
  { label: 'Senior Citizen',    icon: Users },
  { label: 'Widow',             icon: Heart },
  { label: 'Disabled Person',   icon: Accessibility },
  { label: 'BPL / Poor',        icon: Home },
  { label: 'Cyber Victim',      icon: Laptop },
  { label: 'Consumer Dispute',  icon: ShoppingCart },
  { label: 'General',           icon: Scale },
]

const BENEFIT_COLORS = {
  Financial:  'badge-green',  Legal:      'badge-blue',
  Housing:    'badge-purple', Healthcare: 'badge-red',
  Education:  'badge-yellow', Employment: 'badge-navy',
  Insurance:  'badge-gold',
}

function SchemeCard({ scheme, index }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className={`card-sm ${scheme.priority === 'High' ? 'border-amber-300' : ''}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className={BENEFIT_COLORS[scheme.benefit_type] || 'badge-navy'}>{scheme.benefit_type}</span>
            {scheme.priority === 'High' && <span className="badge-yellow">⭐ High Priority</span>}
          </div>
          <h3 className="font-display font-bold text-[#0F172A] text-base">{scheme.name}</h3>
          <p className="text-sm text-[#6B7280] mt-0.5 font-medium">{scheme.ministry}</p>
        </div>
      </div>

      <p className="text-sm text-[#374151] mb-4 leading-relaxed">{scheme.description}</p>

      {scheme.why_eligible && (
        <div className="success-box mb-4">
          <CheckCircle size={15} className="shrink-0 mt-0.5 text-emerald-600" />
          <div>
            <p className="font-bold text-emerald-800 text-xs uppercase tracking-wide mb-0.5">Why You Qualify</p>
            <p className="text-sm text-emerald-800">{scheme.why_eligible}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        {scheme.benefits?.slice(0, 3).map((b, i) => (
          <span key={i} className="text-xs bg-[#F1F5F9] border border-[#E2E8F0] text-[#374151] font-medium px-3 py-1.5 rounded-lg">{b}</span>
        ))}
      </div>

      <button onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors py-2 border-t border-[#E2E8F0]">
        <span>{expanded ? 'Show Less' : 'View Full Details'}</span>
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 space-y-5 overflow-hidden"
          >
            <div>
              <p className="label-sm text-[#0F172A] mb-2">Eligibility Criteria</p>
              <ul className="space-y-2">
                {scheme.eligibility?.map((e, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[#374151]">
                    <CheckCircle size={14} className="text-emerald-600 shrink-0 mt-0.5" /> {e}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label-sm text-[#0F172A] mb-2 flex items-center gap-1.5">
                <FileText size={14} className="text-[#2563EB]" /> Documents Required
              </p>
              <div className="grid grid-cols-2 gap-2">
                {scheme.documents_required?.map((d, i) => (
                  <span key={i} className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] text-[#374151] font-medium px-3 py-2 rounded-lg">{d}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="label-sm text-[#0F172A] mb-2">How to Apply</p>
              <ol className="space-y-2">
                {scheme.application_steps?.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-[#374151]">
                    <span className="step-num shrink-0 mt-0.5">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-[#E2E8F0]">
              {scheme.official_website && (
                <a href={scheme.official_website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] bg-blue-50 border border-blue-200 px-4 py-2 rounded-lg transition-all">
                  <ExternalLink size={13} /> Official Website
                </a>
              )}
              {scheme.helpline && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-[#374151] bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-2 rounded-lg">
                  <Phone size={13} className="text-[#2563EB]" /> {scheme.helpline}
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function SchemeAdvisorPage() {
  const [situation, setSituation] = useState('')
  const [category, setCategory]   = useState('General')
  const [state, setState]         = useState('')
  const [result, setResult]       = useState(null)
  const [loading, setLoading]     = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (situation.trim().length < 10) return toast.error('Please describe your situation in more detail.')
    setLoading(true); setResult(null)
    try {
      const res = await api.post('/schemes/recommend', { situation: situation.trim(), category, state: state || 'India' })
      setResult(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to get recommendations.')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-container animate-fade-in">

      {/* Header */}
      <div className="page-header-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Gift size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-white" style={{ fontSize: '24px' }}>AI Government Scheme Advisor</h1>
            <p className="text-blue-200 text-sm font-medium mt-1">Discover government schemes you're eligible for</p>
          </div>
        </div>
      </div>

      {!result && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card">
          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Category */}
            <div>
              <label className="label">Select Your Category</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
                {CATEGORIES.map(({ label, icon: Icon }) => (
                  <button key={label} type="button" onClick={() => setCategory(label)}
                    className={category === label ? 'cat-btn-active' : 'cat-btn'}>
                    <div className="flex items-center gap-2">
                      <Icon size={16} className={category === label ? 'text-white' : 'text-[#2563EB]'} />
                      <span>{label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Situation */}
            <div>
              <label className="label">Describe Your Situation</label>
              <textarea className="input-field" rows={5}
                placeholder="e.g. I am a daily wage worker injured at work and my employer is not paying compensation. I have a family of 4 and need financial support..."
                value={situation} onChange={e => setSituation(e.target.value)} />
              <p className="char-count">{situation.length} characters (minimum 10)</p>
            </div>

            {/* State */}
            <div>
              <label className="label">Your State <span className="text-[#6B7280] font-normal text-sm">(Optional)</span></label>
              <input className="input-field" placeholder="e.g. Tamil Nadu, Maharashtra, Delhi..."
                value={state} onChange={e => setState(e.target.value)} />
            </div>

            <button type="submit" disabled={loading || situation.trim().length < 10}
              className="btn-gold w-full text-base py-4">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Finding Schemes…</> : <><Zap size={18} /> Find My Eligible Schemes</>}
            </button>
          </form>
        </motion.div>
      )}

      {result && (
        <div className="space-y-5 animate-slide-up">
          <div className="card-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-emerald-700 mb-1">✓ Found {result.schemes?.length || 0} Relevant Schemes</p>
                <p className="text-[#374151] text-sm leading-relaxed">{result.summary}</p>
              </div>
              <span className="text-4xl font-display font-bold text-[#2563EB] ml-4">{result.schemes?.length || 0}</span>
            </div>
          </div>

          {result.schemes?.map((scheme, i) => <SchemeCard key={i} scheme={scheme} index={i} />)}

          <div className="warning-box">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600" />
            <span>Scheme eligibility is AI-generated for awareness. Verify with official government portals before applying.</span>
          </div>

          <button onClick={() => { setResult(null); setSituation('') }}
            className="btn-secondary w-full">
            <RotateCcw size={16} /> Search Again
          </button>
        </div>
      )}
    </div>
  )
}
