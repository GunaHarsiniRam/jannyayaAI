import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { legalService } from '../services/api'
import { Shield, AlertTriangle, CheckCircle, Info, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const RISK_CONFIG = {
  RED:    { label: 'HIGH RISK', cls: 'badge-red',    icon: AlertTriangle, bg: 'bg-red-50 border-red-200' },
  YELLOW: { label: 'Warning',   cls: 'badge-yellow', icon: Info,          bg: 'bg-amber-50 border-amber-200' },
  GREEN:  { label: 'Safe',      cls: 'badge-green',  icon: CheckCircle,   bg: 'bg-emerald-50 border-emerald-200' },
}

const OVERALL_CONFIG = {
  HIGH:    { label: 'HIGH RISK',   cls: 'text-red-700',     bg: 'bg-red-50 border-red-200' },
  MEDIUM:  { label: 'MEDIUM RISK', cls: 'text-amber-700',   bg: 'bg-amber-50 border-amber-200' },
  LOW:     { label: 'LOW RISK',    cls: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  UNKNOWN: { label: 'UNKNOWN',     cls: 'text-[#6B7280]',   bg: 'bg-[#F8FAFC] border-[#E2E8F0]' },
}

const SAMPLE = `This Agreement is made between the Landlord and the Tenant.
The Tenant may use the property for any purpose whatsoever.
The Landlord shall not be responsible for any damages or losses.
Rent shall be paid whenever the Tenant deems fit.
The Tenant may sublet the property to any third party without permission.
The Landlord may terminate this agreement at any time without notice.`

export default function RiskScannerPage() {
  const [text, setText]       = useState('')
  const [docType, setDocType] = useState('rental_agreement')
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState(null)

  async function handleScan() {
    if (text.trim().length < 30) { toast.error('Please paste at least 30 characters of document text.'); return }
    setLoading(true); setResult(null)
    try {
      const res = await legalService.riskScan({ document_text: text, document_type: docType, language: 'en' })
      setResult(res.data); toast.success('Risk scan complete!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Risk scan failed. Check your AI configuration.')
    } finally { setLoading(false) }
  }

  const overall = result ? (OVERALL_CONFIG[result.overall_risk] || OVERALL_CONFIG.UNKNOWN) : null

  return (
    <div className="page-container-wide animate-fade-in">

      {/* Header */}
      <div className="page-header-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Shield size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-white" style={{ fontSize: '24px' }}>Legal Risk Scanner</h1>
            <p className="text-blue-200 text-sm font-medium mt-1">Paste any legal document text for RED / YELLOW / GREEN clause analysis</p>
          </div>
        </div>
      </div>

      {/* Input Card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card">
        <div className="space-y-6">
          <div>
            <label className="label">Document Type</label>
            <select value={docType} onChange={e => setDocType(e.target.value)} className="input-field">
              <option value="rental_agreement">Rental / Lease Agreement</option>
              <option value="employment_contract">Employment Contract</option>
              <option value="legal_notice">Legal Notice</option>
              <option value="sale_deed">Sale Deed</option>
              <option value="general_document">General Legal Document</option>
            </select>
          </div>

          <div>
            <label className="label">Document Text</label>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              rows={10}
              placeholder="Paste your document text here…"
              className="input-field"
              style={{ minHeight: '200px', resize: 'vertical' }}
            />
            <div className="flex items-center justify-between mt-2">
              <p className="char-count">{text.length} characters</p>
              <button onClick={() => setText(SAMPLE)}
                className="text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors">
                Load sample document →
              </button>
            </div>
          </div>

          <button onClick={handleScan} disabled={loading || text.trim().length < 30}
            className="btn-primary text-base py-4 px-8">
            {loading
              ? <><Loader2 size={18} className="animate-spin" /> Scanning document…</>
              : <><Shield size={18} /> Scan for Risks</>}
          </button>
        </div>
      </motion.div>

      {/* Loading */}
      {loading && (
        <div className="card text-center py-12">
          <Loader2 size={36} className="animate-spin text-[#2563EB] mx-auto mb-4" />
          <p className="font-display font-bold text-[#0F172A] text-lg">Analyzing Legal Document…</p>
          <p className="text-[#6B7280] text-sm mt-1">Identifying risks, missing clauses, and unfair terms</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-5 animate-slide-up">

          {/* Overall Risk */}
          <div className={`card-sm border-2 ${overall.bg}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#6B7280] mb-1">Overall Document Risk</p>
                <p className={`text-3xl font-display font-bold ${overall.cls}`}>{overall.label}</p>
                {result.summary && <p className="text-[#374151] text-sm mt-2 max-w-xl leading-relaxed">{result.summary}</p>}
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wide mb-1">Risk Score</p>
                <p className={`text-4xl font-display font-black ${overall.cls}`}>
                  {Math.round((result.risk_score || 0) * 100)}%
                </p>
              </div>
            </div>
          </div>

          {/* Clause Analysis */}
          {result.risks?.length > 0 && (
            <div className="card-sm">
              <h3 className="font-display font-bold text-[#0F172A] text-lg mb-5">
                Clause Analysis
                <span className="ml-2 text-[#6B7280] font-normal text-sm">({result.risks.length} issues found)</span>
              </h3>
              <div className="space-y-3">
                {result.risks.map((r, i) => {
                  const cfg  = RISK_CONFIG[r.risk_level] || RISK_CONFIG.YELLOW
                  const Icon = cfg.icon
                  return (
                    <div key={i} className={`p-4 rounded-xl border ${cfg.bg}`}>
                      <div className="flex items-start gap-3">
                        <Icon size={16} className="shrink-0 mt-0.5 text-current opacity-70" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className={cfg.cls}>{cfg.label}</span>
                            {r.clause_text && (
                              <p className="text-sm text-[#374151] italic">
                                "{r.clause_text.length > 80 ? r.clause_text.slice(0, 80) + '…' : r.clause_text}"
                              </p>
                            )}
                          </div>
                          <p className="text-sm text-[#374151] mb-1.5">
                            <strong className="text-[#0F172A]">Why:</strong> {r.reason}
                          </p>
                          <p className="text-sm text-emerald-700 font-medium">
                            <strong>Fix:</strong> {r.suggestion}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Missing Clauses */}
          {result.missing_clauses?.length > 0 && (
            <div className="result-card-yellow">
              <h3 className="font-display font-semibold text-amber-800 text-base mb-3 flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-600" /> Missing Clauses
              </h3>
              <ul className="space-y-2">
                {result.missing_clauses.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-amber-900">
                    <span className="text-amber-600 font-bold shrink-0">⚠</span> {c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <div className="result-card-navy">
              <h3 className="font-display font-semibold text-[#1E3A5F] text-base mb-3 flex items-center gap-2">
                <CheckCircle size={16} className="text-[#2563EB]" /> Recommendations
              </h3>
              <ul className="space-y-2">
                {result.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-[#0F172A]">
                    <span className="text-[#2563EB] font-bold shrink-0">{i + 1}.</span> {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Safe Clauses */}
          {result.safe_clauses?.length > 0 && (
            <div className="result-card-green">
              <h3 className="font-display font-semibold text-emerald-800 text-base mb-3 flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-600" /> Safe Clauses
              </h3>
              <ul className="space-y-2">
                {result.safe_clauses.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-emerald-900">
                    <span className="text-emerald-600 font-bold shrink-0">✓</span> {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
