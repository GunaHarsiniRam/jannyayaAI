import React, { useState } from 'react'
import { Siren, Loader2, AlertTriangle, ShieldCheck, XCircle, Phone, RotateCcw } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const SITUATIONS = [
  'Police came to my house and want to question me',
  'I have been arrested and I don\'t know why',
  'I received a court summons and don\'t know what to do',
  'My employer is threatening to file a false case against me',
  'Someone is threatening me and demanding money',
]

export default function EmergencyPage() {
  const [situation, setSituation] = useState('')
  const [result, setResult]       = useState(null)
  const [loading, setLoading]     = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (situation.trim().length < 5) return toast.error('Please describe your emergency situation.')
    setLoading(true)
    setResult(null)
    try {
      const res = await api.post('/companion/emergency', { situation: situation.trim() })
      setResult(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to get emergency guidance.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* Emergency Header */}
      <div className="card border-red-700/50 bg-red-900/20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
            <Siren size={24} className="text-red-400" />
          </div>
          <div>
            <h2 className="font-bold text-white text-lg">🚨 Emergency Legal Help</h2>
            <p className="text-slate-400 text-sm">Immediate guidance for urgent legal situations</p>
          </div>
        </div>
      </div>

      {/* Input */}
      {!result && (
        <div className="card space-y-4 animate-slide-up">
          <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-sm text-red-300">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <span>
              <strong>Stay calm.</strong> Describe your situation and AI will provide immediate,
              practical guidance based on Indian law. For life-threatening emergencies, call <strong>112</strong> immediately.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Describe Your Emergency Situation</label>
              <textarea
                className="input-field resize-none border-red-700/30 focus:ring-red-500"
                rows={5}
                placeholder="e.g. Police came to my house and want to take me to the station. I don't know what I did wrong…"
                value={situation}
                onChange={e => setSituation(e.target.value)}
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={loading || situation.trim().length < 5}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold px-5 py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Siren size={18} />}
              {loading ? 'Getting Guidance…' : 'Get Emergency Guidance'}
            </button>
          </form>

          {/* Quick select */}
          <div>
            <p className="text-xs font-semibold text-slate-500 mb-2">Common situations:</p>
            <div className="space-y-1.5">
              {SITUATIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setSituation(s)}
                  className="w-full text-left text-xs text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800 px-3 py-2 rounded-lg transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-4 animate-slide-up">

          {/* Immediate Steps */}
          {result.generated_guidance?.immediate_steps?.length > 0 && (
            <div className="card border-red-700/30 bg-red-900/10">
              <p className="text-xs font-bold text-red-400 mb-3 uppercase tracking-wide">
                🚨 Immediate Steps — Do This Now
              </p>
              <ol className="space-y-2">
                {result.generated_guidance.immediate_steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-sm text-white">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Rights */}
          {result.generated_guidance?.rights_protection?.length > 0 && (
            <div className="card border-emerald-700/30 bg-emerald-900/10">
              <p className="text-xs font-bold text-emerald-400 mb-3 uppercase tracking-wide flex items-center gap-1.5">
                <ShieldCheck size={14} /> Your Legal Rights
              </p>
              <ul className="space-y-2">
                {result.generated_guidance.rights_protection.map((right, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-emerald-200">
                    <span className="text-emerald-400 shrink-0">✓</span> {right}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Warnings */}
          {result.generated_guidance?.warning_points?.length > 0 && (
            <div className="card border-yellow-700/30 bg-yellow-900/10">
              <p className="text-xs font-bold text-yellow-400 mb-3 uppercase tracking-wide flex items-center gap-1.5">
                <XCircle size={14} /> Do NOT Do These
              </p>
              <ul className="space-y-2">
                {result.generated_guidance.warning_points.map((warn, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-yellow-200">
                    <span className="text-yellow-400 shrink-0">✗</span> {warn}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Emergency Contacts */}
          {result.generated_guidance?.emergency_contacts?.length > 0 && (
            <div className="card border-blue-700/30 bg-blue-900/10">
              <p className="text-xs font-bold text-blue-400 mb-3 uppercase tracking-wide flex items-center gap-1.5">
                <Phone size={14} /> Emergency Contacts
              </p>
              <div className="space-y-2">
                {result.generated_guidance.emergency_contacts.map((contact, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className="text-blue-400">📞</span>
                    <span className="text-blue-200 font-medium">{contact}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => { setResult(null); setSituation('') }}
            className="btn-secondary w-full flex items-center justify-center gap-2"
          >
            <RotateCcw size={14} /> New Emergency Query
          </button>
        </div>
      )}

      <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-400">
        <AlertTriangle size={13} className="shrink-0 mt-0.5" />
        Emergency guidance is for legal awareness only. JanNyaya AI is not a lawyer.
        For life-threatening situations, call 112. For free legal aid, call 15100.
      </div>
    </div>
  )
}
