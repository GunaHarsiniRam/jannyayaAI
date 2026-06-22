import React, { useState } from 'react'
import { Languages, Loader2, AlertCircle, ChevronRight, RotateCcw, Upload } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const LANGUAGES = [
  { code: 'en', label: 'English',  native: 'English' },
  { code: 'hi', label: 'Hindi',    native: 'हिन्दी' },
  { code: 'ta', label: 'Tamil',    native: 'தமிழ்' },
]

const EXAMPLES = [
  'The lessee shall indemnify the lessor against all liabilities arising from breach of covenant.',
  'The party of the first part hereby grants an irrevocable power of attorney to the party of the second part.',
  'Time shall be of the essence with respect to all obligations under this agreement.',
]

export default function TranslatorPage() {
  const [text, setText]           = useState('')
  const [language, setLanguage]   = useState('en')
  const [result, setResult]       = useState(null)
  const [loading, setLoading]     = useState(false)

  async function handleTranslate(e) {
    e.preventDefault()
    if (text.trim().length < 5) return toast.error('Please enter legal text to translate.')
    setLoading(true)
    setResult(null)
    try {
      const res = await api.post('/companion/translate', {
        text: text.trim(),
        target_language: language,
      })
      setResult(res.data)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Translation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleExample(example) {
    setText(example)
    setResult(null)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center">
            <Languages size={20} className="text-cyan-400" />
          </div>
          <div>
            <h2 className="font-bold text-white">Legal Document Translator</h2>
            <p className="text-slate-500 text-sm">Complex legal language → Simple human language</p>
          </div>
        </div>
      </div>

      {/* Input Form */}
      <div className="card space-y-4">
        {/* Language Selector */}
        <div>
          <label className="label">Output Language</label>
          <div className="flex gap-2">
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${language === lang.code
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
              >
                {lang.native}
              </button>
            ))}
          </div>
        </div>

        {/* Text Input */}
        <form onSubmit={handleTranslate} className="space-y-4">
          <div>
            <label className="label">Legal Text</label>
            <textarea
              className="input-field resize-none"
              rows={6}
              placeholder="Paste legal text, contract clause, or notice here…"
              value={text}
              onChange={e => setText(e.target.value)}
            />
            <p className="text-xs text-slate-600 mt-1">{text.length} characters</p>
          </div>
          <button
            type="submit"
            disabled={loading || text.trim().length < 5}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <ChevronRight size={16} />}
            {loading ? 'Translating…' : 'Simplify & Translate'}
          </button>
        </form>

        {/* Examples */}
        <div>
          <p className="text-xs font-semibold text-slate-500 mb-2">Try an example:</p>
          <div className="space-y-1.5">
            {EXAMPLES.map((ex, i) => (
              <button
                key={i}
                onClick={() => handleExample(ex)}
                className="w-full text-left text-xs text-slate-500 hover:text-slate-300 bg-slate-800/50 hover:bg-slate-800 px-3 py-2 rounded-lg transition-all truncate"
              >
                "{ex.substring(0, 80)}…"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="space-y-4 animate-slide-up">

          {/* Simplified Explanation */}
          <div className="card border-cyan-700/30 bg-cyan-900/10">
            <p className="text-xs font-semibold text-cyan-400 mb-3">💬 Simple Meaning</p>
            <p className="text-white leading-relaxed">{result.simplified_explanation}</p>
          </div>

          {/* Risk Explanation */}
          {result.risk_explanation && (
            <div className="card border-red-700/30 bg-red-900/10">
              <p className="text-xs font-semibold text-red-400 mb-3">⚠️ Risks & Liabilities</p>
              <p className="text-slate-300 leading-relaxed text-sm">{result.risk_explanation}</p>
            </div>
          )}

          {/* Key Points */}
          {result.important_points?.length > 0 && (
            <div className="card border-emerald-700/30 bg-emerald-900/10">
              <p className="text-xs font-semibold text-emerald-400 mb-3">📌 Key Points</p>
              <ul className="space-y-2">
                {result.important_points.map((point, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-emerald-400 shrink-0 font-bold">{i + 1}.</span> {point}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={() => { setResult(null); setText('') }}
            className="btn-secondary w-full flex items-center justify-center gap-2"
          >
            <RotateCcw size={14} /> Translate Another Document
          </button>
        </div>
      )}

      <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-400">
        <AlertCircle size={13} className="shrink-0 mt-0.5" />
        This is a legal awareness tool. Simplified translations are for understanding only —
        always verify with a qualified legal professional before acting.
      </div>
    </div>
  )
}
