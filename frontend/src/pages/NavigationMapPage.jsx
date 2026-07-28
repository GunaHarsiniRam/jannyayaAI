import React, { useState } from 'react'
import { legalService } from '../services/api'
import { Map, ChevronDown, ChevronRight, Loader2, AlertTriangle, Phone } from 'lucide-react'
import toast from 'react-hot-toast'

export default function NavigationMapPage() {
  const [situation, setSituation] = useState('')
  const [loading, setLoading]     = useState(false)
  const [result, setResult]       = useState(null)
  const [open, setOpen]           = useState(0)

  async function handleGenerate() {
    if (situation.trim().length < 20) { toast.error('Please describe your situation in more detail.'); return }
    setLoading(true)
    setResult(null)
    try {
      const res = await legalService.navigationMap({ situation, language: 'en' })
      setResult(res.data)
      setOpen(0)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Navigation map generation failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-orange-500/15 flex items-center justify-center">
            <Map size={20} className="text-orange-400" />
          </div>
          <div>
            <h2 className="font-bold text-white">Legal Navigation Map</h2>
            <p className="text-slate-500 text-sm">Describe your situation — get a step-by-step legal action roadmap</p>
          </div>
        </div>

        <div className="mb-5">
          <label className="label">Describe Your Situation</label>
          <textarea
            value={situation}
            onChange={e => setSituation(e.target.value)}
            rows={5}
            placeholder="E.g., Police contacted me about illegal activities at my rented property. I am the landlord and had no knowledge of the activities."
            className="input-field resize-y"
          />
        </div>

        <button onClick={handleGenerate} disabled={loading || situation.trim().length < 20}
          className="btn-primary flex items-center gap-2">
          {loading ? <><Loader2 size={15} className="animate-spin" />Generating roadmap…</> : <><Map size={15} />Generate Navigation Map</>}
        </button>
      </div>

      {result && (
        <div className="space-y-5 animate-slide-up">

          {/* Header */}
          <div className="card bg-gradient-to-br from-orange-900/20 to-slate-900 border-orange-700/20">
            <p className="text-xs text-orange-400 font-semibold uppercase tracking-wider mb-1">{result.legal_category}</p>
            <h3 className="text-lg font-bold text-white mb-2">{result.situation_summary}</h3>
            <div className="flex flex-wrap gap-2">
              <span className="badge-blue">{result.procedure_type}</span>
              {result.professional_help_needed && (
                <span className="badge-yellow flex items-center gap-1"><AlertTriangle size={10} /> Professional Help Needed</span>
              )}
            </div>
          </div>

          {/* Steps accordion */}
          <div className="card">
            <h3 className="font-bold text-white mb-4">Your Action Roadmap ({result.steps?.length} steps)</h3>
            <div className="space-y-2">
              {result.steps?.map((step, i) => (
                <div key={i} className={`border rounded-xl overflow-hidden transition-all
                  ${open === i ? 'border-gold-500/40 bg-navy-800/40' : 'border-navy-700/50 bg-navy-800/20'}`}>
                  <button
                    onClick={() => setOpen(open === i ? -1 : i)}
                    className="w-full flex items-center gap-4 p-4 text-left"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0
                      ${open === i ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30' : 'bg-navy-700 text-slate-400'}`}>
                      {step.step_number}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm">{step.title}</p>
                      {step.estimated_time && <p className="text-xs text-slate-500">{step.estimated_time}</p>}
                    </div>
                    {open === i ? <ChevronDown size={16} className="text-gold-400 shrink-0" /> : <ChevronRight size={16} className="text-slate-600 shrink-0" />}
                  </button>

                  {open === i && (
                    <div className="px-4 pb-4 space-y-3 border-t border-slate-700/50 pt-3">
                      <p className="text-slate-300 text-sm">{step.description}</p>

                      {step.action_items?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-slate-400 mb-2">Action Items</p>
                          <ul className="space-y-1.5">
                            {step.action_items.map((a, j) => (
                              <li key={j} className="flex items-start gap-2 text-sm text-slate-300">
                                <ChevronRight size={13} className="text-gold-500 shrink-0 mt-0.5" /> {a}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {step.documents_needed?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-slate-400 mb-2">Documents Needed</p>
                          <div className="flex flex-wrap gap-1.5">
                            {step.documents_needed.map((d, j) => <span key={j} className="badge-blue text-[11px]">{d}</span>)}
                          </div>
                        </div>
                      )}

                      {step.authority && (
                        <p className="text-xs text-slate-500">
                          <strong className="text-slate-400">Authority/Office:</strong> {step.authority}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Warnings */}
          {result.important_warnings?.length > 0 && (
            <div className="card border-yellow-700/30 bg-yellow-900/10">
              <h3 className="font-semibold text-yellow-300 mb-3 flex items-center gap-2">
                <AlertTriangle size={16} /> Important Warnings
              </h3>
              <ul className="space-y-2">
                {result.important_warnings.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-yellow-200/80">
                    <span className="text-yellow-500 shrink-0">⚠</span> {w}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Emergency contacts */}
          {result.emergency_contacts?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <Phone size={16} className="text-emerald-400" /> Important Contacts
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {result.emergency_contacts.map((c, i) => (
                  <div key={i} className="bg-slate-800 rounded-xl p-3 border border-slate-700">
                    <p className="font-medium text-white text-sm">{c.name}</p>
                    <p className="text-emerald-400 text-sm">{c.contact}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
