import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Building2, Loader2, AlertCircle, RotateCcw,
  FileText, Clock, Zap, Phone, Scale, CheckCircle,
  BookOpen, Shield,
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const PRIORITY_COLORS = {
  High:   'badge-red',
  Medium: 'badge-yellow',
  Low:    'badge-green',
}

const EXAMPLES = [
  'My landlord refuses to return my security deposit of Rs. 50,000',
  'My employer has not paid my salary for 3 months',
  'I received a fake legal notice demanding money',
  'An e-commerce company delivered a defective product and refuses refund',
  'My neighbor has encroached on my property boundary',
]

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="info-item">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Icon size={13} className="text-[#2563EB]" />
        <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide">{label}</p>
      </div>
      <p className="text-sm font-bold text-[#0F172A]">{value}</p>
    </div>
  )
}

export default function DepartmentRouterPage() {
  const [problem, setProblem] = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (problem.trim().length < 10) return toast.error('Please describe your problem in more detail.')
    setLoading(true); setResult(null)
    try {
      const res = await api.post('/router/analyze', { problem: problem.trim() })
      setResult(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className="page-container animate-fade-in">

      {/* Header */}
      <div className="page-header-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Building2 size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-white" style={{ fontSize: '24px' }}>AI Legal Department Router</h1>
            <p className="text-blue-200 text-sm font-medium mt-1">Describe your problem — AI identifies the exact authority to approach</p>
          </div>
        </div>
      </div>

      {!result && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="label">Describe Your Legal Problem</label>
              <textarea
                className="input-field"
                rows={6}
                placeholder="e.g. My landlord refuses to return my security deposit even after I vacated the property 2 months ago. I have all receipts and the rental agreement..."
                value={problem}
                onChange={e => setProblem(e.target.value)}
                autoFocus
              />
              <p className="char-count">{problem.length} characters</p>
            </div>

            <button type="submit" disabled={loading || problem.trim().length < 10}
              className="btn-primary w-full text-base py-4">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Analyzing Your Problem…</> : <><Zap size={18} /> Find the Right Authority</>}
            </button>
          </form>

          <div className="mt-8">
            <p className="label-sm text-[#6B7280] mb-3">Try an example:</p>
            <div className="space-y-2">
              {EXAMPLES.map((ex, i) => (
                <button key={i} onClick={() => setProblem(ex)}
                  className="w-full text-left text-sm font-medium text-[#374151] hover:text-[#0F172A] bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#93C5FD] px-4 py-3 rounded-xl transition-all duration-200">
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {result && (
        <div className="space-y-5 animate-slide-up">

          {/* Problem recap */}
          <div className="card-sm bg-[#F8FAFC]">
            <p className="label-sm text-[#6B7280] mb-1">Your Problem</p>
            <p className="text-[#374151] text-sm italic leading-relaxed">"{problem}"</p>
          </div>

          {/* Primary Authority */}
          <div className="card-sm border-[#2563EB]/30" style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}>
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}>
                  <Scale size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#2563EB] uppercase tracking-widest mb-0.5">Recommended Authority</p>
                  <h2 className="font-display font-bold text-[#0F172A]" style={{ fontSize: '20px' }}>{result.primary_authority}</h2>
                </div>
              </div>
              <span className={PRIORITY_COLORS[result.priority] || 'badge-yellow'}>{result.priority} Priority</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <InfoItem icon={Building2} label="Department"       value={result.department} />
              <InfoItem icon={Scale}     label="Legal Forum"      value={result.legal_forum} />
              <InfoItem icon={Clock}     label="Timeline"         value={result.expected_timeline} />
              <InfoItem icon={BookOpen}  label="Legal Basis"      value={result.legal_basis} />
            </div>

            {result.why_this_authority && (
              <div className="bg-white border border-[#BFDBFE] rounded-xl p-4">
                <p className="text-xs font-bold text-[#2563EB] uppercase tracking-wide mb-1.5">Why This Authority?</p>
                <p className="text-sm text-[#374151] leading-relaxed">{result.why_this_authority}</p>
              </div>
            )}

            {result.helpline && (
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#1D4ED8]">
                <Phone size={15} className="text-[#2563EB]" />
                Helpline: {result.helpline}
                {result.free_legal_aid && <span className="badge-green ml-2">Free Legal Aid Available</span>}
              </div>
            )}
          </div>

          {/* Step by Step */}
          {result.step_by_step_process?.length > 0 && (
            <div className="card-sm">
              <p className="label-sm text-[#0F172A] mb-4 flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-600" /> Step-by-Step Process
              </p>
              <ol className="space-y-3">
                {result.step_by_step_process.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="step-num mt-0.5">{i + 1}</span>
                    <span className="text-sm text-[#374151] leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Documents */}
          {result.documents_required?.length > 0 && (
            <div className="result-card-blue">
              <p className="label-sm text-blue-800 mb-3 flex items-center gap-2">
                <FileText size={15} className="text-blue-700" /> Documents Required
              </p>
              <div className="grid grid-cols-2 gap-2">
                {result.documents_required.map((doc, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm font-medium text-blue-800 bg-white border border-blue-200 px-3 py-2 rounded-lg">
                    <span className="text-blue-500 shrink-0">•</span> {doc}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alternatives */}
          {result.alternative_authorities?.length > 0 && (
            <div className="card-sm">
              <p className="label-sm text-[#0F172A] mb-3 flex items-center gap-2">
                <Shield size={15} className="text-[#2563EB]" /> Alternative Authorities
              </p>
              <div className="flex flex-wrap gap-2">
                {result.alternative_authorities.map((auth, i) => (
                  <span key={i} className="badge-navy">{auth}</span>
                ))}
              </div>
            </div>
          )}

          <div className="warning-box">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600" />
            <span>This routing is for legal awareness only. Consult a qualified legal professional before taking action.</span>
          </div>

          <button onClick={() => { setResult(null); setProblem('') }} className="btn-secondary w-full">
            <RotateCcw size={16} /> Analyze Another Problem
          </button>
        </div>
      )}
    </div>
  )
}
