import React, { useState } from 'react'
import { legalService } from '../services/api'
import { Shield, AlertTriangle, CheckCircle, Info, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const RISK_CONFIG = {
  RED:    { label: 'HIGH RISK', cls: 'badge-red',    icon: AlertTriangle, bg: 'bg-red-500/10 border-red-500/30' },
  YELLOW: { label: 'Warning',   cls: 'badge-yellow', icon: Info,          bg: 'bg-yellow-500/10 border-yellow-500/30' },
  GREEN:  { label: 'Safe',      cls: 'badge-green',  icon: CheckCircle,   bg: 'bg-green-500/10 border-green-500/30' },
}

const OVERALL_CONFIG = {
  HIGH:    { label: 'HIGH RISK',    cls: 'text-red-400',    bg: 'from-red-900/30 to-slate-900 border-red-700/30' },
  MEDIUM:  { label: 'MEDIUM RISK',  cls: 'text-yellow-400', bg: 'from-yellow-900/30 to-slate-900 border-yellow-700/30' },
  LOW:     { label: 'LOW RISK',     cls: 'text-green-400',  bg: 'from-green-900/30 to-slate-900 border-green-700/30' },
  UNKNOWN: { label: 'UNKNOWN',      cls: 'text-slate-400',  bg: 'from-slate-800 to-slate-900 border-slate-700' },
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
    if (text.trim().length < 30) {
      toast.error('Please paste at least 30 characters of document text.')
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const res = await legalService.riskScan({
        document_text: text,
        document_type: docType,
        language: 'en',
      })
      setResult(res.data)
      toast.success('Risk scan complete!')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Risk scan failed. Check your AI configuration.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const overall = result ? (OVERALL_CONFIG[result.overall_risk] || OVERALL_CONFIG.UNKNOWN) : null

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      {/* Input */}
      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
            <Shield size={20} className="text-red-400" />
          </div>
          <div>
            <h2 className="font-bold text-white">Legal Risk Scanner</h2>
            <p className="text-slate-500 text-sm">Paste any legal document text for RED / YELLOW / GREEN clause analysis</p>
          </div>
        </div>

        <div className="mb-4">
          <label className="label">Document Type</label>
          <select value={docType} onChange={e => setDocType(e.target.value)} className="input-field">
            <option value="rental_agreement">Rental / Lease Agreement</option>
            <option value="employment_contract">Employment Contract</option>
            <option value="legal_notice">Legal Notice</option>
            <option value="sale_deed">Sale Deed</option>
            <option value="general_document">General Legal Document</option>
          </select>
        </div>

        <div className="mb-5">
          <label className="label">Document Text</label>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            rows={10}
            placeholder="Paste your document text here…"
            className="input-field resize-y min-h-[180px]"
          />
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-slate-600">{text.length} characters</span>
            <button
              onClick={() => setText(SAMPLE)}
              className="text-xs text-primary-500 hover:text-primary-400 transition-colors"
            >
              Load sample document →
            </button>
          </div>
        </div>

        <button
          onClick={handleScan}
          disabled={loading || text.trim().length < 30}
          className="btn-primary flex items-center gap-2"
        >
          {loading
            ? <><Loader2 size={16} className="animate-spin" /> Scanning document…</>
            : <><Shield size={16} /> Scan for Risks</>}
        </button>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="card text-center py-10">
          <Loader2 size={32} className="animate-spin text-red-400 mx-auto mb-3" />
          <p className="text-white font-semibold">Analyzing Legal Document…</p>
          <p className="text-slate-500 text-sm mt-1">Identifying risks, missing clauses, and unfair terms</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-5 animate-slide-up">

          {/* Overall risk */}
          <div className={`card bg-gradient-to-br ${overall.bg}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Overall Document Risk</p>
                <p className={`text-3xl font-extrabold ${overall.cls}`}>{overall.label}</p>
                {result.summary && (
                  <p className="text-slate-400 text-sm mt-2 max-w-xl">{result.summary}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-slate-500 text-xs mb-1">Risk Score</p>
                <p className={`text-4xl font-black ${overall.cls}`}>
                  {Math.round((result.risk_score || 0) * 100)}%
                </p>
              </div>
            </div>
          </div>

          {/* Clause analysis */}
          {result.risks?.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-white mb-4">
                Clause Analysis
                <span className="ml-2 text-slate-500 font-normal text-sm">({result.risks.length} issues found)</span>
              </h3>
              <div className="space-y-3">
                {result.risks.map((r, i) => {
                  const cfg  = RISK_CONFIG[r.risk_level] || RISK_CONFIG.YELLOW
                  const Icon = cfg.icon
                  return (
                    <div key={i} className={`p-4 rounded-xl border ${cfg.bg}`}>
                      <div className="flex items-start gap-3">
                        <Icon size={15} className="shrink-0 mt-0.5 opacity-70" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className={cfg.cls}>{cfg.label}</span>
                            {r.clause_text && (
                              <p className="text-sm text-slate-300 italic">
                                "{r.clause_text.length > 80 ? r.clause_text.slice(0,80)+'…' : r.clause_text}"
                              </p>
                            )}
                          </div>
                          <p className="text-sm text-slate-400 mb-1">
                            <strong className="text-slate-300">Why:</strong> {r.reason}
                          </p>
                          <p className="text-sm text-emerald-400">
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

          {/* Missing clauses */}
          {result.missing_clauses?.length > 0 && (
            <div className="card border-yellow-700/20">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <AlertTriangle size={15} className="text-yellow-400" /> Missing Clauses
              </h3>
              <ul className="space-y-2">
                {result.missing_clauses.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                    <span className="text-yellow-500 shrink-0">⚠</span> {c}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <CheckCircle size={15} className="text-primary-400" /> Recommendations
              </h3>
              <ul className="space-y-2">
                {result.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-primary-400 shrink-0">{i+1}.</span> {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Safe clauses */}
          {result.safe_clauses?.length > 0 && (
            <div className="card border-green-700/20">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <CheckCircle size={15} className="text-green-400" /> Safe Clauses
              </h3>
              <ul className="space-y-2">
                {result.safe_clauses.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                    <span className="text-green-500 shrink-0">✓</span> {c}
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
