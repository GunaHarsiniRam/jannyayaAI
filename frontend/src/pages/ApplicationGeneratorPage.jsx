import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FileEdit, Loader2, AlertCircle, ChevronRight, RotateCcw,
  Copy, Printer, CheckCircle, Zap,
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const DOC_ICONS = {
  police_complaint: '🚔', consumer_complaint: '🛒', legal_notice: '⚖️',
  rental_notice: '🏠', rti_application: '📋', employment_complaint: '👷',
  cyber_crime_complaint: '💻', property_complaint: '🏗️', court_affidavit: '📜',
}

export default function ApplicationGeneratorPage() {
  const [stage, setStage]             = useState('select')
  const [docTypes, setDocTypes]       = useState({})
  const [selectedType, setSelectedType] = useState('')
  const [questions, setQuestions]     = useState([])
  const [answers, setAnswers]         = useState({})
  const [userName, setUserName]       = useState('')
  const [userAddress, setUserAddress] = useState('')
  const [result, setResult]           = useState(null)
  const [loading, setLoading]         = useState(false)
  const [copied, setCopied]           = useState(false)

  useEffect(() => {
    api.get('/applications/types').then(r => setDocTypes(r.data)).catch(() => {})
  }, [])

  async function handleSelectType(type) {
    setSelectedType(type)
    try {
      const res = await api.get(`/applications/questions/${type}`)
      setQuestions(res.data); setAnswers({}); setStage('interview')
    } catch { toast.error('Failed to load questions.') }
  }

  async function handleGenerate(e) {
    e.preventDefault()
    if (!userName.trim() || !userAddress.trim()) return toast.error('Please enter your name and address.')
    setLoading(true)
    try {
      const res = await api.post('/applications/generate', {
        doc_type: selectedType, answers, user_name: userName, user_address: userAddress,
      })
      setResult(res.data); setStage('preview')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Generation failed.')
    } finally { setLoading(false) }
  }

  function handleCopy() {
    navigator.clipboard.writeText(result?.document_text || '')
    setCopied(true); toast.success('Document copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  function handlePrint() {
    const win = window.open('', '_blank')
    win.document.write(`<html><head><title>${result?.document_title}</title>
      <style>body{font-family:Arial,sans-serif;padding:40px;line-height:1.8;font-size:14px;white-space:pre-wrap;}</style>
      </head><body>${result?.document_text?.replace(/\n/g, '<br>')}</body></html>`)
    win.document.close(); win.print()
  }

  function reset() {
    setStage('select'); setSelectedType(''); setQuestions([]); setAnswers({})
    setResult(null); setUserName(''); setUserAddress('')
  }

  const stageIdx = stage === 'select' ? 0 : stage === 'interview' ? 1 : 2
  const STEPS = ['Select Type', 'Answer Questions', 'Preview & Download']

  return (
    <div className="page-container animate-fade-in">

      {/* Header */}
      <div className="page-header-card">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
            <FileEdit size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-white" style={{ fontSize: '24px' }}>AI Legal Application Generator</h1>
            <p className="text-blue-200 text-sm font-medium mt-1">Generate professional legal documents ready to submit</p>
          </div>
        </div>
        {/* Stepper */}
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 text-xs font-semibold ${stageIdx >= i ? 'text-white' : 'text-blue-300/60'}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold
                  ${stageIdx > i ? 'bg-emerald-400 text-white' : stageIdx === i ? 'bg-white text-[#1E3A5F]' : 'bg-white/20 text-white/60'}`}>
                  {stageIdx > i ? '✓' : i + 1}
                </span>
                <span className="hidden sm:inline">{s}</span>
              </div>
              {i < 2 && <div className={`flex-1 h-0.5 ${stageIdx > i ? 'bg-emerald-400/60' : 'bg-white/20'}`} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Stage 1: Select */}
      {stage === 'select' && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card">
          <p className="text-[#374151] text-base mb-6">Select the type of legal document you want to generate:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(docTypes).map(([key, label]) => (
              <button key={key} onClick={() => handleSelectType(key)}
                className="flex items-center gap-3 p-4 rounded-xl bg-[#F8FAFC] border-2 border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EFF6FF] transition-all duration-200 text-left group">
                <span className="text-2xl">{DOC_ICONS[key] || '📄'}</span>
                <p className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors flex-1">{label}</p>
                <ChevronRight size={16} className="text-[#CBD5E1] group-hover:text-[#2563EB] transition-colors" />
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Stage 2: Interview */}
      {stage === 'interview' && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-[#E2E8F0]">
            <span className="text-3xl">{DOC_ICONS[selectedType] || '📄'}</span>
            <div>
              <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wide">Generating</p>
              <p className="font-display font-bold text-[#0F172A] text-lg">{docTypes[selectedType]}</p>
            </div>
          </div>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="label">Your Full Name</label>
                <input className="input-field" placeholder="e.g. Rajesh Kumar" value={userName} onChange={e => setUserName(e.target.value)} />
              </div>
              <div>
                <label className="label">Your Address</label>
                <input className="input-field" placeholder="Full address with PIN code" value={userAddress} onChange={e => setUserAddress(e.target.value)} />
              </div>
            </div>
            <div className="divider" />
            {questions.map((q, i) => (
              <div key={i}>
                <label className="label">{i + 1}. {q}</label>
                <textarea className="input-field" rows={3}
                  placeholder="Your answer..."
                  value={answers[`q${i}`] || ''}
                  onChange={e => setAnswers(prev => ({ ...prev, [`q${i}`]: e.target.value }))} />
              </div>
            ))}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={reset} className="btn-secondary">
                <RotateCcw size={15} /> Back
              </button>
              <button type="submit" disabled={loading || !userName.trim() || !userAddress.trim()}
                className="btn-primary flex-1 text-base py-4">
                {loading ? <><Loader2 size={18} className="animate-spin" /> Generating Document…</> : <><Zap size={18} /> Generate Document</>}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Stage 3: Preview */}
      {stage === 'preview' && result && (
        <div className="space-y-5 animate-slide-up">
          <div className="card-sm">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <CheckCircle size={22} className="text-emerald-600" />
                <h2 className="font-display font-bold text-[#0F172A]" style={{ fontSize: '18px' }}>{result.document_title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleCopy}
                  className="flex items-center gap-1.5 text-sm font-semibold bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#93C5FD] text-[#374151] hover:text-[#1D4ED8] px-4 py-2 rounded-lg transition-all">
                  {copied ? <CheckCircle size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={handlePrint}
                  className="flex items-center gap-1.5 text-sm font-semibold bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#93C5FD] text-[#374151] hover:text-[#1D4ED8] px-4 py-2 rounded-lg transition-all">
                  <Printer size={14} /> Print
                </button>
              </div>
            </div>
            <div className="bg-white border-2 border-[#E2E8F0] text-[#111827] rounded-xl p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
              {result.document_text}
            </div>
          </div>

          {result.legal_references?.length > 0 && (
            <div className="result-card-blue">
              <p className="label-sm text-blue-800 mb-3">Legal References Cited</p>
              <div className="flex flex-wrap gap-2">
                {result.legal_references.map((ref, i) => <span key={i} className="badge-blue">{ref}</span>)}
              </div>
            </div>
          )}

          {result.important_notes?.length > 0 && (
            <div className="result-card-yellow">
              <p className="label-sm text-amber-800 mb-3">⚠️ Important Notes</p>
              <ul className="space-y-2">
                {result.important_notes.map((note, i) => (
                  <li key={i} className="text-sm text-amber-900 flex items-start gap-2">
                    <span className="shrink-0 text-amber-600 font-bold">•</span> {note}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.next_steps?.length > 0 && (
            <div className="card-sm">
              <p className="label-sm text-[#0F172A] mb-4">Next Steps After Sending</p>
              <ol className="space-y-3">
                {result.next_steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-[#374151]">
                    <span className="step-num mt-0.5">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="warning-box">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600" />
            <span>Review this document with a qualified lawyer before submitting. JanNyaya AI is not a legal representative.</span>
          </div>

          <button onClick={reset} className="btn-secondary w-full">
            <RotateCcw size={16} /> Generate Another Document
          </button>
        </div>
      )}
    </div>
  )
}
