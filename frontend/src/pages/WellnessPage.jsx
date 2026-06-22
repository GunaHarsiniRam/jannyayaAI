import React, { useState } from 'react'
import { wellnessService } from '../services/api'
import { Heart, Loader2, Wind, CheckSquare, Phone, Sparkles, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function WellnessPage() {
  const [message, setMessage]     = useState('')
  const [stress, setStress]       = useState(5)
  const [situation, setSituation] = useState('')
  const [loading, setLoading]     = useState(false)
  const [result, setResult]       = useState(null)

  async function handleSubmit() {
    if (message.trim().length < 10) { toast.error('Please describe how you are feeling.'); return }
    setLoading(true)
    setResult(null)
    try {
      const res = await wellnessService.getSupport({
        message,
        stress_level: stress,
        situation_type: situation || undefined,
        language: 'en',
      })
      setResult(res.data)
    } catch (err) {
      toast.error('Failed to get support response. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

      <div className="card bg-gradient-to-br from-pink-900/20 to-slate-900 border-pink-700/20">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-pink-500/15 flex items-center justify-center">
            <Heart size={20} className="text-pink-400" />
          </div>
          <div>
            <h2 className="font-bold text-white">Mental Wellness Support</h2>
            <p className="text-slate-400 text-sm">You are not alone. Share how you're feeling and get compassionate guidance.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">How are you feeling right now?</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              placeholder="E.g., Police contacted me and I am scared. I don't know what to do…"
              className="input-field resize-y"
            />
          </div>

          <div>
            <label className="label">Stress Level: <span className="text-primary-400 font-bold">{stress}/10</span></label>
            <input
              type="range" min={1} max={10} value={stress}
              onChange={e => setStress(Number(e.target.value))}
              className="w-full accent-pink-500"
            />
            <div className="flex justify-between text-xs text-slate-600 mt-1">
              <span>Calm</span><span>Very Stressed</span>
            </div>
          </div>

          <div>
            <label className="label">Situation Type (optional)</label>
            <select value={situation} onChange={e => setSituation(e.target.value)} className="input-field">
              <option value="">Select if applicable</option>
              <option value="arrest">Arrest or Detention</option>
              <option value="notice">Received Legal Notice</option>
              <option value="investigation">Under Investigation</option>
              <option value="dispute">Property or Civil Dispute</option>
              <option value="employment">Employment Issue</option>
              <option value="other">Other Legal Situation</option>
            </select>
          </div>

          <button onClick={handleSubmit} disabled={loading || message.trim().length < 10}
            className="bg-pink-600 hover:bg-pink-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 disabled:opacity-50">
            {loading ? <><Loader2 size={16} className="animate-spin" />Getting support…</> : <><Heart size={16} />Get Support</>}
          </button>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-900/50 border border-slate-800 rounded-xl p-3">
        <AlertCircle size={13} className="shrink-0 mt-0.5" />
        <span>JanNyaya AI provides emotional support and information only, not professional mental health advice.
        If you are in a mental health crisis, please contact a professional helpline immediately.</span>
      </div>

      {/* Result */}
      {result && (
        <div className="space-y-4 animate-slide-up">

          {/* Support message */}
          <div className="card border-pink-700/20 bg-gradient-to-br from-pink-900/10 to-slate-900">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-pink-400" />
              <p className="font-semibold text-white">A Message for You</p>
            </div>
            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{result.support_message}</p>
          </div>

          {/* Breathing exercise */}
          {result.breathing_exercise && (
            <div className="card border-blue-700/20 bg-blue-900/10">
              <div className="flex items-center gap-2 mb-2">
                <Wind size={16} className="text-blue-400" />
                <p className="font-semibold text-blue-300">Breathing Exercise</p>
              </div>
              <p className="text-slate-300 text-sm">{result.breathing_exercise}</p>
            </div>
          )}

          {/* Action checklist */}
          {result.action_checklist?.length > 0 && (
            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <CheckSquare size={16} className="text-emerald-400" />
                <p className="font-semibold text-white">Action Checklist</p>
              </div>
              <ul className="space-y-2">
                {result.action_checklist.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                    <div className="w-5 h-5 rounded border-2 border-slate-600 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Affirmations */}
          {result.affirmations?.length > 0 && (
            <div className="card border-violet-700/20 bg-violet-900/10">
              <p className="font-semibold text-violet-300 mb-3 flex items-center gap-2">
                <Sparkles size={14} /> Affirmations
              </p>
              <div className="space-y-2">
                {result.affirmations.map((a, i) => (
                  <p key={i} className="text-slate-300 text-sm italic border-l-2 border-violet-600 pl-3">{a}</p>
                ))}
              </div>
            </div>
          )}

          {/* Resources */}
          {result.professional_resources?.length > 0 && (
            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <Phone size={16} className="text-emerald-400" />
                <p className="font-semibold text-white">Professional Support Resources</p>
              </div>
              <ul className="space-y-2">
                {result.professional_resources.map((r, i) => (
                  <li key={i} className="text-sm text-emerald-300 flex items-start gap-2">
                    <span className="text-emerald-600 shrink-0">•</span> {r}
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
