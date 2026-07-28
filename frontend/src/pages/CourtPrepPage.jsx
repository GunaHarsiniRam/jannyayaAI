import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Gavel, Loader2, AlertCircle, RotateCcw, CheckCircle,
  XCircle, AlertTriangle, FileText, HelpCircle, Zap, Printer,
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

function ScoreGauge({ score }) {
  const color = score >= 75 ? '#10B981' : score >= 50 ? '#F59E0B' : '#EF4444'
  const label = score >= 75 ? 'Well Prepared' : score >= 50 ? 'Moderately Prepared' : 'Needs More Work'
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#E2E8F0" strokeWidth="12" />
          <circle cx="60" cy="60" r="50" fill="none" stroke={color} strokeWidth="12"
            strokeDasharray={`${(score / 100) * 314} 314`}
            strokeLinecap="round" style={{ transition: 'stroke-dasharray 1s ease' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-display font-bold text-[#0F172A]">{score}%</span>
        </div>
      </div>
      <span className="text-sm font-bold" style={{ color }}>{label}</span>
    </div>
  )
}

function ScoreBar({ label, value }) {
  const color = value >= 75 ? '#10B981' : value >= 50 ? '#F59E0B' : '#EF4444'
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="font-medium text-[#374151]">{label}</span>
        <span className="font-bold text-[#0F172A]">{value}%</span>
      </div>
      <div className="w-full bg-[#E2E8F0] rounded-full h-2.5">
        <div className="h-2.5 rounded-full transition-all duration-700" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
    </div>
  )
}

export default function CourtPrepPage() {
  const [form, setForm] = useState({
    case_summary: '', key_facts: '', legal_issue: '',
    evidence: '', documents: '', opposing_party: '',
  })
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)

  function handleChange(e) { setForm(prev => ({ ...prev, [e.target.name]: e.target.value })) }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.case_summary.trim() || !form.key_facts.trim() || !form.legal_issue.trim())
      return toast.error('Please fill in Case Summary, Key Facts, and Legal Issue.')
    setLoading(true); setResult(null)
    try {
      const res = await api.post('/court-prep/analyze', form)
      setResult(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed.')
    } finally { setLoading(false) }
  }

  function handlePrint() {
    if (!result) return
    const content = `COURT PREPARATION REPORT\n========================\nCase Summary: ${result.case_summary}\nPreparation Score: ${result.preparation_score}%\n\nCHRONOLOGICAL FACTS:\n${result.chronological_facts?.map((f, i) => `${i + 1}. ${f}`).join('\n')}\n\nSTRONG EVIDENCE:\n${result.strong_evidence?.map(e => `• ${e}`).join('\n')}\n\nWEAK POINTS:\n${result.weak_points?.map(w => `• ${w}`).join('\n')}\n\nMISSING EVIDENCE:\n${result.missing_evidence?.map(m => `• ${m}`).join('\n')}\n\nQUESTIONS LAWYER MAY ASK:\n${result.questions_lawyer_may_ask?.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\nQUESTIONS TO ASK YOUR LAWYER:\n${result.questions_to_ask_lawyer?.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\nPRE-COURT CHECKLIST:\n${result.pre_court_checklist?.map(c => `☐ ${c}`).join('\n')}\n\nCRITICAL WARNINGS:\n${result.critical_warnings?.map(w => `⚠ ${w}`).join('\n')}\n\nRECOMMENDED STRATEGY:\n${result.recommended_legal_strategy}`
    const win = window.open('', '_blank')
    win.document.write(`<html><head><title>Court Preparation Report</title><style>body{font-family:Arial,sans-serif;padding:40px;line-height:1.8;font-size:13px;white-space:pre-wrap;}</style></head><body>${content}</body></html>`)
    win.document.close(); win.print()
  }

  return (
    <div className="page-container animate-fade-in">

      {/* Header */}
      <div className="page-header-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Gavel size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-white" style={{ fontSize: '24px' }}>Court Preparation Assistant</h1>
            <p className="text-blue-200 text-sm font-medium mt-1">Analyze your case and get a preparation score before meeting your lawyer</p>
          </div>
        </div>
      </div>

      {!result && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="label">Legal Issue / Case Type <span className="text-red-500">*</span></label>
              <input className="input-field" name="legal_issue"
                placeholder="e.g. Property dispute, Labour complaint, Consumer fraud..."
                value={form.legal_issue} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Case Summary <span className="text-red-500">*</span></label>
              <textarea className="input-field" name="case_summary" rows={5}
                placeholder="Briefly describe your case — what happened, who is involved, what you want..."
                value={form.case_summary} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Key Facts (Chronological) <span className="text-red-500">*</span></label>
              <textarea className="input-field" name="key_facts" rows={5}
                placeholder="List the key facts in order: Date 1 - what happened, Date 2 - what happened..."
                value={form.key_facts} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="label">Evidence Available</label>
                <textarea className="input-field" name="evidence" rows={4}
                  placeholder="e.g. Rental agreement, WhatsApp chats, Photos, Receipts..."
                  value={form.evidence} onChange={handleChange} />
              </div>
              <div>
                <label className="label">Documents Available</label>
                <textarea className="input-field" name="documents" rows={4}
                  placeholder="e.g. Identity proof, Bank statements, Appointment letter..."
                  value={form.documents} onChange={handleChange} />
              </div>
            </div>
            <div>
              <label className="label">Opposing Party Details</label>
              <input className="input-field" name="opposing_party"
                placeholder="Name and role of the other party (e.g. Landlord - Mr. Sharma)"
                value={form.opposing_party} onChange={handleChange} />
            </div>
            <button type="submit"
              disabled={loading || !form.case_summary.trim() || !form.key_facts.trim() || !form.legal_issue.trim()}
              className="btn-primary w-full text-base py-4">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Analyzing Your Case…</> : <><Zap size={18} /> Generate Preparation Report</>}
            </button>
          </form>
        </motion.div>
      )}

      {result && (
        <div className="space-y-5 animate-slide-up">

          {/* Score Card */}
          <div className="card-sm">
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <ScoreGauge score={result.preparation_score || 0} />
              <div className="flex-1 space-y-4 w-full">
                <p className="text-[#374151] text-sm leading-relaxed">{result.score_explanation}</p>
                <div className="space-y-3">
                  {result.score_breakdown && Object.entries(result.score_breakdown).map(([k, v]) => (
                    <ScoreBar key={k} label={k.charAt(0).toUpperCase() + k.slice(1)} value={v} />
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-5 pt-5 border-t border-[#E2E8F0] flex justify-end">
              <button onClick={handlePrint}
                className="flex items-center gap-2 text-sm font-semibold bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#93C5FD] text-[#374151] hover:text-[#1D4ED8] px-4 py-2.5 rounded-xl transition-all">
                <Printer size={14} /> Download / Print Report
              </button>
            </div>
          </div>

          {/* Case Summary */}
          <div className="card-sm">
            <p className="label-sm text-[#6B7280] mb-2">Case Summary</p>
            <p className="text-[#374151] text-sm leading-relaxed">{result.case_summary}</p>
          </div>

          {/* Chronological Facts */}
          {result.chronological_facts?.length > 0 && (
            <div className="result-card-blue">
              <p className="label-sm text-blue-800 mb-4">📅 Chronological Facts</p>
              <ol className="space-y-3">
                {result.chronological_facts.map((f, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-blue-900">
                    <span className="step-num mt-0.5">{i + 1}</span> {f}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Strong / Weak */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.strong_evidence?.length > 0 && (
              <div className="result-card-green">
                <p className="label-sm text-emerald-800 mb-3 flex items-center gap-1.5">
                  <CheckCircle size={14} className="text-emerald-600" /> Strong Points
                </p>
                <ul className="space-y-2">
                  {result.strong_evidence.map((e, i) => (
                    <li key={i} className="text-sm text-emerald-900 flex items-start gap-2">
                      <span className="text-emerald-600 font-bold shrink-0">✓</span> {e}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.weak_points?.length > 0 && (
              <div className="result-card-red">
                <p className="label-sm text-red-800 mb-3 flex items-center gap-1.5">
                  <XCircle size={14} className="text-red-600" /> Weak Points
                </p>
                <ul className="space-y-2">
                  {result.weak_points.map((w, i) => (
                    <li key={i} className="text-sm text-red-900 flex items-start gap-2">
                      <span className="text-red-600 font-bold shrink-0">✗</span> {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Missing Evidence */}
          {result.missing_evidence?.length > 0 && (
            <div className="result-card-yellow">
              <p className="label-sm text-amber-800 mb-3 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-amber-600" /> Missing Evidence (Gather These)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {result.missing_evidence.map((m, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm font-medium text-amber-900 bg-white border border-amber-200 px-3 py-2 rounded-lg">
                    <span className="text-amber-500">○</span> {m}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Q&A */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.questions_lawyer_may_ask?.length > 0 && (
              <div className="card-sm">
                <p className="label-sm text-[#0F172A] mb-3 flex items-center gap-1.5">
                  <HelpCircle size={14} className="text-[#6B7280]" /> Questions Lawyer May Ask
                </p>
                <ol className="space-y-2">
                  {result.questions_lawyer_may_ask.map((q, i) => (
                    <li key={i} className="text-sm text-[#374151] flex items-start gap-2">
                      <span className="text-[#6B7280] font-bold shrink-0">{i + 1}.</span> {q}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {result.questions_to_ask_lawyer?.length > 0 && (
              <div className="result-card-navy">
                <p className="label-sm text-[#1E3A5F] mb-3 flex items-center gap-1.5">
                  <HelpCircle size={14} className="text-[#2563EB]" /> Ask Your Lawyer These
                </p>
                <ol className="space-y-2">
                  {result.questions_to_ask_lawyer.map((q, i) => (
                    <li key={i} className="text-sm text-[#0F172A] flex items-start gap-2">
                      <span className="text-[#2563EB] font-bold shrink-0">{i + 1}.</span> {q}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* Checklist */}
          {result.pre_court_checklist?.length > 0 && (
            <div className="card-sm">
              <p className="label-sm text-[#0F172A] mb-4 flex items-center gap-1.5">
                <CheckCircle size={15} className="text-emerald-600" /> Pre-Court Checklist
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.pre_court_checklist.map((item, i) => (
                  <label key={i} className="flex items-start gap-3 text-sm text-[#374151] cursor-pointer group">
                    <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#2563EB]" />
                    <span className="group-hover:text-[#0F172A] transition-colors">{item}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Critical Warnings */}
          {result.critical_warnings?.length > 0 && (
            <div className="result-card-red">
              <p className="label-sm text-red-800 mb-3">🚫 Critical Warnings</p>
              <ul className="space-y-2">
                {result.critical_warnings.map((w, i) => (
                  <li key={i} className="text-sm text-red-900 flex items-start gap-2">
                    <span className="text-red-600 font-bold shrink-0">✗</span> {w}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Strategy */}
          {result.recommended_legal_strategy && (
            <div className="result-card-navy">
              <p className="label-sm text-[#1E3A5F] mb-2">⚖️ Recommended Strategy</p>
              <p className="text-sm text-[#0F172A] leading-relaxed">{result.recommended_legal_strategy}</p>
            </div>
          )}

          <div className="warning-box">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600" />
            <span>This report is for preparation awareness only. Always consult a qualified legal professional before court.</span>
          </div>

          <button onClick={() => { setResult(null); setForm({ case_summary: '', key_facts: '', legal_issue: '', evidence: '', documents: '', opposing_party: '' }) }}
            className="btn-secondary w-full">
            <RotateCcw size={16} /> Analyze Another Case
          </button>
        </div>
      )}
    </div>
  )
}
