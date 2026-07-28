import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, ChevronRight, FileText, CheckCircle, Loader2, AlertCircle, RotateCcw } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function InterviewPage() {
  const [stage, setStage]         = useState('situation')
  const [situation, setSituation] = useState('')
  const [session, setSession]     = useState(null)
  const [answer, setAnswer]       = useState('')
  const [report, setReport]       = useState(null)
  const [loading, setLoading]     = useState(false)

  async function handleStart(e) {
    e.preventDefault()
    if (situation.trim().length < 10) return toast.error('Please describe your situation in more detail.')
    setLoading(true)
    try {
      const res = await api.post('/interview/start', { initial_situation: situation })
      setSession(res.data); setStage('interview')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not start interview. Please try again.')
    } finally { setLoading(false) }
  }

  async function handleAnswer(e) {
    e.preventDefault()
    if (!answer.trim()) return toast.error('Please provide an answer.')
    setLoading(true)
    try {
      const res = await api.post('/interview/respond', {
        interview_id: session.interview_id,
        answer: answer.trim(),
      })
      setAnswer('')
      if (res.data.status === 'completed') {
        setReport(res.data.case_understanding); setStage('report')
      } else {
        setSession(prev => ({ ...prev, ...res.data }))
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit answer.')
    } finally { setLoading(false) }
  }

  function handleReset() {
    setStage('situation'); setSituation(''); setSession(null); setAnswer(''); setReport(null)
  }

  const progress = session
    ? Math.round((session.current_question_index / session.total_questions) * 100)
    : 0

  return (
    <div className="page-container animate-fade-in" style={{ maxWidth: '640px' }}>

      {/* Header */}
      <div className="page-header-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
            <MessageSquare size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-white" style={{ fontSize: '24px' }}>AI Legal Interview</h1>
            <p className="text-blue-200 text-sm font-medium mt-1">Tell your situation — AI asks the right questions</p>
          </div>
        </div>
      </div>

      {/* Stage: Situation */}
      {stage === 'situation' && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card">
          <p className="text-[#374151] text-base leading-relaxed mb-6">
            Describe your legal situation in your own words. The AI will ask you <strong className="text-[#0F172A]">5 targeted questions</strong> to fully understand your case, then generate a Case Understanding Report.
          </p>
          <form onSubmit={handleStart} className="space-y-6">
            <div>
              <label className="label">Your Situation</label>
              <textarea
                className="input-field"
                rows={6}
                placeholder="e.g. My tenant used my house for illegal activities without my knowledge. Police contacted me and I am worried about my legal liability..."
                value={situation}
                onChange={e => setSituation(e.target.value)}
              />
              <p className="char-count">{situation.length} characters (minimum 10)</p>
            </div>
            <button type="submit" disabled={loading || situation.trim().length < 10}
              className="btn-primary w-full text-base py-4">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Starting Interview…</> : <><ChevronRight size={18} /> Start AI Interview</>}
            </button>
          </form>
          <div className="warning-box mt-6">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600" />
            <span>JanNyaya AI provides legal awareness only. Always consult a qualified legal professional.</span>
          </div>
        </motion.div>
      )}

      {/* Stage: Interview */}
      {stage === 'interview' && session && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card space-y-6">
          {/* Progress */}
          <div>
            <div className="flex justify-between text-sm font-semibold text-[#374151] mb-2">
              <span>Question {session.current_question_index + 1} of {session.total_questions}</span>
              <span className="text-[#2563EB]">{progress}% complete</span>
            </div>
            <div className="w-full bg-[#E2E8F0] rounded-full h-3">
              <div
                className="h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}
              />
            </div>
          </div>

          {session.current_question_index === 0 && (
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
              <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wide mb-1">Your situation</p>
              <p className="text-sm text-[#374151] italic leading-relaxed">"{situation}"</p>
            </div>
          )}

          <div className="bg-[#EFF6FF] border-2 border-[#BFDBFE] rounded-xl p-5">
            <p className="text-xs font-bold text-[#2563EB] uppercase tracking-widest mb-2">
              ⚖️ Question {session.current_question_index + 1}
            </p>
            <p className="text-[#0F172A] font-semibold text-base leading-relaxed">{session.next_question}</p>
          </div>

          <form onSubmit={handleAnswer} className="space-y-4">
            <div>
              <label className="label">Your Answer</label>
              <textarea
                className="input-field"
                rows={5}
                placeholder="Type your answer here…"
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                autoFocus
              />
            </div>
            <button type="submit" disabled={loading || !answer.trim()}
              className="btn-primary w-full text-base py-4">
              {loading
                ? <><Loader2 size={18} className="animate-spin" /> {session.current_question_index + 1 === session.total_questions ? 'Generating Report…' : 'Submitting…'}</>
                : <><ChevronRight size={18} /> {session.current_question_index + 1 === session.total_questions ? 'Submit & Generate Report' : 'Next Question'}</>}
            </button>
          </form>
        </motion.div>
      )}

      {/* Stage: Report */}
      {stage === 'report' && report && (
        <div className="space-y-5 animate-slide-up">
          <div className="card-sm">
            <div className="flex items-center gap-3 mb-1">
              <CheckCircle size={22} className="text-emerald-600" />
              <h2 className="font-display font-bold text-[#0F172A]" style={{ fontSize: '20px' }}>Case Understanding Report</h2>
            </div>
            <p className="text-sm text-[#6B7280] font-medium">Generated by AI based on your interview responses</p>
          </div>

          <ReportSection color="blue"   icon="📁" title="Issue Category"        items={[report.category]}          single />
          <ReportSection color="green"  icon="✅" title="Known Facts"           items={report.known_facts} />
          <ReportSection color="yellow" icon="⚠️" title="Missing Information"   items={report.missing_info} />
          <ReportSection color="purple" icon="📄" title="Required Documents"    items={report.required_documents} />
          <ReportSection color="navy"   icon="🚀" title="Suggested Next Steps"  items={report.next_steps} />

          <div className="warning-box">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-600" />
            <span>This report is for legal awareness only. Consult a qualified legal professional for advice specific to your situation.</span>
          </div>

          <button onClick={handleReset} className="btn-secondary w-full">
            <RotateCcw size={16} /> Start New Interview
          </button>
        </div>
      )}
    </div>
  )
}

function ReportSection({ color, icon, title, items, single }) {
  const map = {
    blue:   { card: 'result-card-blue',   title: 'text-blue-800',    bullet: 'text-blue-600',    text: 'text-blue-900' },
    green:  { card: 'result-card-green',  title: 'text-emerald-800', bullet: 'text-emerald-600', text: 'text-emerald-900' },
    yellow: { card: 'result-card-yellow', title: 'text-amber-800',   bullet: 'text-amber-600',   text: 'text-amber-900' },
    purple: { card: 'result-card-purple', title: 'text-violet-800',  bullet: 'text-violet-600',  text: 'text-violet-900' },
    navy:   { card: 'result-card-navy',   title: 'text-[#1E3A5F]',   bullet: 'text-[#2563EB]',   text: 'text-[#0F172A]' },
  }
  const s = map[color]
  return (
    <div className={s.card}>
      <p className={`label-sm ${s.title} mb-3`}>{icon} {title}</p>
      {single
        ? <p className={`font-bold text-base ${s.text}`}>{items?.[0]}</p>
        : (
          <ul className="space-y-2">
            {items?.map((item, i) => (
              <li key={i} className={`text-sm flex items-start gap-2 ${s.text}`}>
                <span className={`shrink-0 font-bold ${s.bullet}`}>•</span> {item}
              </li>
            ))}
          </ul>
        )
      }
    </div>
  )
}
