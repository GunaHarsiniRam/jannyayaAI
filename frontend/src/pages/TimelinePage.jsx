import React, { useState } from 'react'
import { legalService } from '../services/api'
import { Clock, Loader2, AlertCircle, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'

const SIG_COLOR = {
  HIGH:   'bg-red-500 shadow-red-900/50',
  MEDIUM: 'bg-yellow-500 shadow-yellow-900/50',
  LOW:    'bg-slate-500',
}

const EXAMPLE = `I rented my house in January 2024.
The tenant moved in February 2024.
In March 2024, I noticed my tenant had changed the locks.
In June 2024, police contacted me saying illegal activities were happening in my property.
I told the police I had no knowledge of this.
The tenant has now fled and I have the rental agreement.`

export default function TimelinePage() {
  const [text, setText]     = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  async function handleGenerate() {
    if (text.trim().length < 30) { toast.error('Please describe at least a few events.'); return }
    setLoading(true)
    setResult(null)
    try {
      const res = await legalService.timeline({ events_text: text, language: 'en' })
      setResult(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Timeline generation failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center">
            <Clock size={20} className="text-violet-400" />
          </div>
          <div>
            <h2 className="font-bold text-white">AI Case Timeline Generator</h2>
            <p className="text-slate-500 text-sm">Describe your events in plain language — AI organizes them into a legal timeline</p>
          </div>
        </div>

        <div className="mb-4">
          <label className="label">Describe what happened (in any order)</label>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            rows={8}
            placeholder="Describe the events related to your legal situation…"
            className="input-field resize-y"
          />
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleGenerate} disabled={loading || text.trim().length < 30}
            className="btn-primary flex items-center gap-2">
            {loading ? <><Loader2 size={15} className="animate-spin" />Generating…</> : <><Clock size={15} />Generate Timeline</>}
          </button>
          <button onClick={() => setText(EXAMPLE)}
            className="btn-secondary text-sm">Load Example</button>
        </div>
      </div>

      {/* Timeline Result */}
      {result && (
        <div className="space-y-5 animate-slide-up">
          {result.summary && (
            <div className="card bg-slate-800/50">
              <p className="text-slate-300 text-sm leading-relaxed">{result.summary}</p>
            </div>
          )}

          <div className="card">
            <h3 className="font-bold text-white mb-6">Case Timeline</h3>
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-3.5 top-4 bottom-4 w-0.5 bg-slate-700" />
              <div className="space-y-6">
                {result.events?.map((event, i) => (
                  <div key={i} className="relative flex gap-5">
                    <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center shadow-lg z-10
                      ${SIG_COLOR[event.significance] || 'bg-primary-500'}`}>
                      <span className="text-white text-xs font-bold">{i + 1}</span>
                    </div>
                    <div className="flex-1 bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                      {event.date && (
                        <p className="text-xs text-primary-400 font-semibold mb-1 flex items-center gap-1">
                          <Clock size={11} /> {event.date}
                        </p>
                      )}
                      <p className="font-semibold text-white text-sm">{event.event}</p>
                      {event.description && <p className="text-slate-400 text-sm mt-1">{event.description}</p>}
                      {event.evidence_needed?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {event.evidence_needed.map((e, j) => (
                            <span key={j} className="badge-blue text-[11px]">{e}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {result.current_stage && (
            <div className="card bg-gradient-to-br from-primary-900/30 to-slate-900 border-primary-700/30">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle size={16} className="text-primary-400" />
                <p className="font-semibold text-white">Current Stage</p>
              </div>
              <p className="text-slate-300 text-sm">{result.current_stage}</p>
              {result.recommended_next_step && (
                <div className="mt-3 flex items-start gap-2 text-sm text-primary-300">
                  <ChevronRight size={14} className="shrink-0 mt-0.5" />
                  <span><strong>Next Step:</strong> {result.recommended_next_step}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
