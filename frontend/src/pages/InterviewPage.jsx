import React, { useState } from 'react'
import { MessageSquare, ChevronRight, FileText, CheckCircle, Loader2, AlertCircle, RotateCcw } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const STAGES = ['situation', 'interview', 'report']

export default function InterviewPage() {
  const [stage, setStage]           = useState('situation')
  const [situation, setSituation]   = useState('')
  const [session, setSession]       = useState(null)   // { interview_id, questions, current_question_index, total_questions, next_question }
  const [answer, setAnswer]         = useState('')
  const [report, setReport]         = useState(null)
  const [loading, setLoading]       = useState(false)

  async function handleStart(e) {
    e.preventDefault()
    if (situation.trim().length < 10) return toast.error('Please describe your situation in more detail.')
    setLoading(true)
    try {
      const res = await api.post('/interview/start', { initial_situation: situation })
      setSession(res.data)
      setStage('interview')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not start interview. Please try again.')
    } finally {
      setLoading(false)
    }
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
        setReport(res.data.case_understanding)
        setStage('report')
      } else {
        setSession(prev => ({ ...prev, ...res.data }))
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit answer.')
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setStage('situation')
    setSituation('')
    setSession(null)
    setAnswer('')
    setReport(null)
  }

  const progress = session
    ? Math.round((session.current_question_index / session.total_questions) * 100)
    : 0

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div className="card">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
            <MessageSquare size={20} className="text-primary-400" />
          </div>
          <div>
            <h2 className="font-bold text-white">AI Legal Interview</h2>
            <p className="text-slate-500 text-sm">Tell your situation — AI asks the right questions</p>
          </div>
        </div>
      </div>

      {/* Stage: Situation Input */}
      {stage === 'situation' && (
        <div className="card animate-slide-up">
          <p className="text-slate-300 text-sm mb-4">
            Describe your legal situation in your own words. The AI will ask you 5 targeted questions
            to fully understand your case, then generate a Case Understanding Report.
          </p>
          <form onSubmit={handleStart} className="space-y-4">
            <div>
              <label className="label">Your Situation</label>
              <textarea
                className="input-field resize-none"
                rows={5}
                placeholder="e.g. My tenant used my house for illegal activities without my knowledge. Police contacted me..."
                value={situation}
                onChange={e => setSituation(e.target.value)}
              />
              <p className="text-xs text-slate-600 mt-1">{situation.length} characters</p>
            </div>
            <button type="submit" disabled={loading || situation.trim().length < 10} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ChevronRight size={16} />}
              {loading ? 'Starting Interview…' : 'Start AI Interview'}
            </button>
          </form>

          <div className="mt-4 flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-400">
            <AlertCircle size={13} className="shrink-0 mt-0.5" />
            JanNyaya AI provides legal awareness only. It does not determine guilt or innocence.
            Always consult a qualified legal professional.
          </div>
        </div>
      )}

      {/* Stage: Interview Q&A */}
      {stage === 'interview' && session && (
        <div className="card animate-slide-up space-y-5">
          {/* Progress */}
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Question {session.current_question_index + 1} of {session.total_questions}</span>
              <span>{progress}% complete</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2">
              <div
                className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Situation recap (first question only) */}
          {session.current_question_index === 0 && (
            <div className="bg-slate-800/50 rounded-xl p-3 text-sm text-slate-400 border border-slate-700">
              <p className="text-xs font-semibold text-slate-500 mb-1">Your situation</p>
              <p className="italic">"{situation}"</p>
            </div>
          )}

          {/* Current Question */}
          <div className="bg-primary-900/20 border border-primary-700/30 rounded-xl p-4">
            <p className="text-xs font-semibold text-primary-400 mb-2">
              ⚖️ Question {session.current_question_index + 1}
            </p>
            <p className="text-white font-medium">{session.next_question}</p>
          </div>

          {/* Answer Input */}
          <form onSubmit={handleAnswer} className="space-y-3">
            <textarea
              className="input-field resize-none"
              rows={4}
              placeholder="Type your answer here…"
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              autoFocus
            />
            <button type="submit" disabled={loading || !answer.trim()} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ChevronRight size={16} />}
              {loading
                ? (session.current_question_index + 1 === session.total_questions ? 'Generating Report…' : 'Submitting…')
                : (session.current_question_index + 1 === session.total_questions ? 'Submit & Generate Report' : 'Next Question')}
            </button>
          </form>
        </div>
      )}

      {/* Stage: Case Understanding Report */}
      {stage === 'report' && report && (
        <div className="space-y-4 animate-slide-up">
          <div className="card border-emerald-700/30 bg-emerald-900/10">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle size={18} className="text-emerald-400" />
              <h3 className="font-bold text-white">Case Understanding Report</h3>
            </div>
            <p className="text-sm text-slate-400">Generated by AI based on your interview responses</p>
          </div>

          <ReportSection
            color="blue"
            icon="📁"
            title="Issue Category"
            items={[report.category]}
            single
          />
          <ReportSection
            color="green"
            icon="✅"
            title="Known Facts"
            items={report.known_facts}
          />
          <ReportSection
            color="yellow"
            icon="⚠️"
            title="Missing Information"
            items={report.missing_info}
          />
          <ReportSection
            color="purple"
            icon="📄"
            title="Required Documents"
            items={report.required_documents}
          />
          <ReportSection
            color="primary"
            icon="🚀"
            title="Suggested Next Steps"
            items={report.next_steps}
          />

          <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-400">
            <AlertCircle size={13} className="shrink-0 mt-0.5" />
            This report is for legal awareness only. Consult a qualified legal professional for advice specific to your situation.
          </div>

          <button onClick={handleReset} className="btn-secondary w-full flex items-center justify-center gap-2">
            <RotateCcw size={15} /> Start New Interview
          </button>
        </div>
      )}
    </div>
  )
}

function ReportSection({ color, icon, title, items, single }) {
  const colorMap = {
    blue:    'bg-blue-900/20 border-blue-700/30',
    green:   'bg-emerald-900/20 border-emerald-700/30',
    yellow:  'bg-yellow-900/20 border-yellow-700/30',
    purple:  'bg-purple-900/20 border-purple-700/30',
    primary: 'bg-primary-900/20 border-primary-700/30',
  }
  const textMap = {
    blue: 'text-blue-400', green: 'text-emerald-400',
    yellow: 'text-yellow-400', purple: 'text-purple-400', primary: 'text-primary-400',
  }
  return (
    <div className={`card ${colorMap[color]}`}>
      <p className={`text-xs font-semibold mb-3 ${textMap[color]}`}>{icon} {title}</p>
      {single ? (
        <p className="text-white font-semibold">{items[0]}</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
              <span className={`shrink-0 ${textMap[color]}`}>•</span> {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
