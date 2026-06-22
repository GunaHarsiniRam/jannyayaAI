import React, { useState } from 'react'
import { legalService } from '../services/api'
import { Shield, Loader2, AlertCircle, FileText, CheckCircle, XCircle, HelpCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const RELATIONSHIP_OPTIONS = [
  { value: 'property_owner', label: 'Property Owner (tenant misused property)' },
  { value: 'employer',       label: 'Employer (employee committed fraud)' },
  { value: 'vehicle_owner',  label: 'Vehicle Owner (vehicle was misused)' },
  { value: 'account_holder', label: 'Account Holder (account was hacked/misused)' },
  { value: 'other',          label: 'Other' },
]

const EXAMPLE = `I am a property owner. I rented my house to a tenant in January 2024. 
The tenant seemed legitimate and signed a rental agreement. 
In June 2024, police contacted me saying illegal activities were conducted in my property. 
I had absolutely no knowledge of this. The tenant has since fled. 
I have the signed rental agreement and rent receipts.`

export default function InnocenceSupportPage() {
  const [situation, setSituation]     = useState('')
  const [relationship, setRelationship] = useState('property_owner')
  const [loading, setLoading]         = useState(false)
  const [result, setResult]           = useState(null)

  async function handleSubmit() {
    if (situation.trim().length < 30) {
      toast.error('Please describe your situation in more detail (at least 30 characters).')
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const res = await legalService.innocenceSupport({
        situation,
        relationship_to_issue: relationship,
        language: 'en',
      })
      setResult(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Request failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

      {/* Header notice */}
      <div className="card border-blue-700/30 bg-blue-900/10">
        <div className="flex items-start gap-3">
          <Shield size={20} className="text-blue-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-300">Innocence Support Module</p>
            <p className="text-slate-400 text-sm mt-1">
              This module helps people involved in legal situations without intentional wrongdoing.
              It does <strong className="text-white">NOT</strong> declare anyone innocent or guilty.
              It helps you understand the situation and what to do next.
            </p>
          </div>
        </div>
      </div>

      {/* Input */}
      <div className="card">
        <div className="mb-4">
          <label className="label">Your Relationship to the Issue</label>
          <select
            value={relationship}
            onChange={e => setRelationship(e.target.value)}
            className="input-field"
          >
            {RELATIONSHIP_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="mb-5">
          <label className="label">Describe Your Situation</label>
          <textarea
            value={situation}
            onChange={e => setSituation(e.target.value)}
            rows={6}
            placeholder="Explain what happened, your role, and why you believe you were not aware or involved…"
            className="input-field resize-y"
          />
          <div className="flex justify-between mt-1">
            <span className="text-xs text-slate-600">{situation.length} characters</span>
            <button
              onClick={() => setSituation(EXAMPLE)}
              className="text-xs text-primary-500 hover:text-primary-400"
            >
              Load example →
            </button>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || situation.trim().length < 30}
          className="btn-primary flex items-center gap-2"
        >
          {loading
            ? <><Loader2 size={15} className="animate-spin" /> Analyzing situation…</>
            : <><Shield size={15} /> Get Guidance</>}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="card text-center py-10">
          <Loader2 size={32} className="animate-spin text-blue-400 mx-auto mb-3" />
          <p className="text-white font-semibold">Analyzing Your Situation…</p>
          <p className="text-slate-500 text-sm mt-1">Identifying key questions and recommended actions</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-5 animate-slide-up">

          {/* Situation analysis */}
          <div className="card border-blue-700/20 bg-blue-900/10">
            <p className="font-semibold text-blue-300 mb-3 flex items-center gap-2">
              <HelpCircle size={15} /> Situation Analysis
            </p>
            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
              {result.situation_analysis}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {/* Key questions */}
            {result.key_questions?.length > 0 && (
              <div className="card">
                <p className="font-semibold text-white mb-3 flex items-center gap-2 text-sm">
                  <HelpCircle size={14} className="text-yellow-400" /> Key Questions to Consider
                </p>
                <ul className="space-y-2">
                  {result.key_questions.map((q, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                      <span className="text-yellow-500 shrink-0">{i+1}.</span> {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Documents to collect */}
            {result.documents_to_collect?.length > 0 && (
              <div className="card">
                <p className="font-semibold text-white mb-3 flex items-center gap-2 text-sm">
                  <FileText size={14} className="text-primary-400" /> Documents to Collect Now
                </p>
                <ul className="space-y-2">
                  {result.documents_to_collect.map((d, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                      <span className="text-primary-500 shrink-0">✓</span> {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {/* Immediate actions */}
            {result.immediate_actions?.length > 0 && (
              <div className="card border-green-700/20">
                <p className="font-semibold text-white mb-3 flex items-center gap-2 text-sm">
                  <CheckCircle size={14} className="text-green-400" /> Immediate Actions (DO)
                </p>
                <ul className="space-y-2">
                  {result.immediate_actions.map((a, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="text-green-500 shrink-0">→</span> {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Do NOT do */}
            {result.do_not_do?.length > 0 && (
              <div className="card border-red-700/20">
                <p className="font-semibold text-white mb-3 flex items-center gap-2 text-sm">
                  <XCircle size={14} className="text-red-400" /> Things to AVOID
                </p>
                <ul className="space-y-2">
                  {result.do_not_do.map((d, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="text-red-500 shrink-0">✗</span> {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Disclaimer */}
          <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-sm text-amber-300">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>
              <strong>Disclaimer:</strong> JanNyaya AI does not determine guilt or innocence.
              This is general legal awareness information only.
              Please consult a qualified legal professional immediately.
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
