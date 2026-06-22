import React, { useState, useRef, useEffect } from 'react'
import { legalService, systemService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  Send, RotateCcw, AlertCircle, BookOpen,
  ChevronDown, Globe, Loader2, CheckCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

// Simple markdown-like renderer (no external dependency needed)
function SimpleMarkdown({ text }) {
  if (!text) return null
  const lines = text.split('\n')
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />
        if (line.startsWith('## ')) return <p key={i} className="font-bold text-white text-sm mt-3">{line.slice(3)}</p>
        if (line.startsWith('# '))  return <p key={i} className="font-bold text-white mt-3">{line.slice(2)}</p>
        if (line.startsWith('**') && line.endsWith('**')) return <p key={i} className="font-semibold text-slate-200 text-sm">{line.slice(2,-2)}</p>
        if (line.match(/^[-•*]\s/)) return (
          <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
            <span className="text-primary-400 mt-0.5 shrink-0">•</span>
            <span>{line.slice(2)}</span>
          </div>
        )
        if (line.match(/^\d+\.\s/)) return (
          <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
            <span className="text-primary-400 shrink-0 font-medium">{line.match(/^\d+/)[0]}.</span>
            <span>{line.replace(/^\d+\.\s/, '')}</span>
          </div>
        )
        return <p key={i} className="text-sm text-slate-300 leading-relaxed">{line}</p>
      })}
    </div>
  )
}

const EXAMPLES = [
  'My tenant used my house for illegal activities. What should I do?',
  'My employer has not paid my salary for 3 months. What are my rights?',
  'I received a legal notice. What are my next steps?',
  'Police contacted me about my rented property. I am scared.',
  'My land is being occupied by someone else illegally.',
]

function Message({ role, content, sources, actions, documents, isError }) {
  const isUser = role === 'user'
  return (
    <div className={`flex gap-3 animate-slide-up ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-sm font-bold
        ${isUser ? 'bg-primary-600 text-white' : 'bg-gradient-to-br from-primary-500 to-accent-500 text-white'}`}>
        {isUser ? 'U' : '⚖'}
      </div>

      <div className={`max-w-[82%] rounded-2xl px-5 py-4 space-y-3
        ${isUser
          ? 'bg-primary-600/20 border border-primary-600/30'
          : isError
          ? 'bg-red-900/20 border border-red-700/40'
          : 'bg-slate-800/80 border border-slate-700/50'}`}>

        {isError && (
          <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
            <AlertCircle size={13} /> Configuration Required
          </div>
        )}

        <SimpleMarkdown text={content} />

        {actions?.length > 0 && (
          <div className="border-t border-slate-700/50 pt-3">
            <p className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1">
              <CheckCircle size={11} className="text-green-400" /> Suggested Next Steps
            </p>
            <ul className="space-y-1.5">
              {actions.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                  <span className="w-4 h-4 rounded-full bg-primary-500/20 text-primary-400 flex items-center justify-center shrink-0 text-[10px] font-bold mt-0.5">{i+1}</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>
        )}

        {documents?.length > 0 && (
          <div className="border-t border-slate-700/50 pt-3">
            <p className="text-xs font-semibold text-slate-400 mb-2">📄 Documents You May Need</p>
            <div className="flex flex-wrap gap-1.5">
              {documents.map((d, i) => (
                <span key={i} className="badge-blue text-[11px]">{d}</span>
              ))}
            </div>
          </div>
        )}

        {sources?.length > 0 && (
          <div className="border-t border-slate-700/50 pt-3">
            <p className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1">
              <BookOpen size={11} /> Legal Sources
            </p>
            {sources.slice(0, 3).map((s, i) => (
              <div key={i} className="text-xs text-slate-500 flex items-start gap-1.5 mb-1">
                <span className="text-primary-500 shrink-0">•</span>
                <span>{s.title} {s.category && <span className="text-slate-600">({s.category})</span>}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function ChatPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `Hello! I'm **JanNyaya AI** — your legal empowerment assistant.\n\nI can help you understand your legal rights, explain possible next steps, and guide you through legal situations in plain language.\n\n**Important:** I provide legal awareness only. I am NOT a lawyer. Always consult a qualified legal professional for your specific case.\n\nHow can I help you today?`,
  }])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [language, setLanguage]   = useState(user?.language_preference || 'en')
  const [sessionId, setSessionId] = useState(null)
  const [loadingMsg, setLoadingMsg] = useState('Thinking...')
  const bottomRef = useRef(null)

  const [healthStatus, setHealthStatus] = useState(null)
  const [healthError, setHealthError] = useState(null)

  useEffect(() => {
    async function checkHealth() {
      try {
        setHealthStatus('checking')
        const res = await systemService.getAiHealth()
        const data = res.data
        if (data.status === 'AI connected' || data.status === 'connected') {
          setHealthStatus('connected')
        } else if (data.status === 'configuration_error') {
          setHealthStatus('configuration_error')
          setHealthError(data.error || 'AI provider API key is missing or invalid.')
        } else {
          setHealthStatus('error')
          setHealthError(data.error || 'Could not connect to AI services.')
        }
      } catch (err) {
        setHealthStatus('error')
        setHealthError(err.response?.data?.detail || err.message || 'Failed to check AI service status.')
      }
    }
    checkHealth()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const loadingMessages = [
    'Searching legal knowledge base…',
    'Retrieving legal information…',
    'Analyzing your situation…',
    'Generating legal guidance…',
  ]

  async function sendMessage(text) {
    const query = (text || input).trim()
    if (!query || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: query }])
    setLoading(true)

    // Cycle through loading messages
    let idx = 0
    setLoadingMsg(loadingMessages[0])
    const interval = setInterval(() => {
      idx = (idx + 1) % loadingMessages.length
      setLoadingMsg(loadingMessages[idx])
    }, 2000)

    try {
      const history = messages
        .filter(m => m.role !== 'system')
        .map(m => ({ role: m.role, content: m.content }))

      const res  = await legalService.query({
        query,
        language,
        session_id: sessionId,
        conversation_history: history,
      })
      const data = res.data
      if (data.session_id) setSessionId(data.session_id)

      const isError = data.answer?.includes('⚠️ AI service not configured') ||
                      data.answer?.includes('GROQ_API_KEY')

      setMessages(m => [...m, {
        role:      'assistant',
        content:   data.answer,
        sources:   data.sources,
        actions:   data.suggested_actions,
        documents: data.required_documents,
        isError,
      }])
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Request failed'
      setMessages(m => [...m, {
        role:    'assistant',
        content: `Sorry, I encountered an error: ${msg}\n\nPlease check your internet connection and try again.`,
        isError: true,
      }])
      toast.error('Failed to get response')
    } finally {
      clearInterval(interval)
      setLoading(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-8rem)]">

      {healthStatus === 'configuration_error' && (
        <div className="bg-red-900/20 border border-red-700/40 rounded-xl p-4 mb-4 flex gap-3 text-sm text-red-200 shrink-0">
          <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={16} />
          <div>
            <p className="font-semibold text-red-300">AI Service Configuration Required</p>
            <p className="text-xs text-red-400 mt-1">{healthError}</p>
            <p className="text-xs mt-2 text-slate-400">
              Please check your environment variables in <code className="bg-slate-900 px-1 py-0.5 rounded text-red-300">backend/.env</code> and restart the backend.
            </p>
          </div>
        </div>
      )}

      {healthStatus === 'error' && (
        <div className="bg-amber-900/20 border border-amber-700/40 rounded-xl p-4 mb-4 flex gap-3 text-sm text-amber-200 shrink-0">
          <AlertCircle className="text-amber-400 shrink-0 mt-0.5" size={16} />
          <div>
            <p className="font-semibold text-amber-300">AI Service Connection Issue</p>
            <p className="text-xs text-amber-400 mt-1">{healthError}</p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4 gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <Globe size={15} className="text-slate-500" />
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="ta">தமிழ்</option>
          </select>
        </div>
        <button
          onClick={() => { setMessages([{ role: 'assistant', content: 'Chat cleared. How can I help you?' }]); setSessionId(null) }}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          <RotateCcw size={13} /> New Chat
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-5 pr-1 pb-4">
        {messages.map((m, i) => <Message key={i} {...m} />)}

        {loading && (
          <div className="flex gap-3 animate-slide-up">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold shrink-0">⚖</div>
            <div className="bg-slate-800/80 border border-slate-700/50 rounded-2xl px-5 py-4 flex items-center gap-3">
              <Loader2 size={15} className="animate-spin text-primary-400 shrink-0" />
              <span className="text-slate-400 text-sm">{loadingMsg}</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Example prompts — only shown on first message */}
      {messages.length === 1 && !loading && (
        <div className="mb-3 shrink-0">
          <p className="text-xs text-slate-600 mb-2 flex items-center gap-1">
            <ChevronDown size={12} /> Try an example
          </p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map(q => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-primary-600/50 text-slate-400 hover:text-slate-200 px-3 py-2 rounded-xl transition-all text-left"
              >
                {q.length > 55 ? q.slice(0,55)+'…' : q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="flex items-center gap-1.5 text-xs text-amber-700/80 mb-3 shrink-0">
        <AlertCircle size={11} />
        Not legal advice. Consult a qualified lawyer for your specific situation.
      </div>

      {/* Input */}
      <form
        onSubmit={e => { e.preventDefault(); sendMessage() }}
        className="flex gap-3 bg-slate-900 border border-slate-700 rounded-2xl p-2 shrink-0"
      >
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask any legal question… (Enter to send, Shift+Enter for new line)"
          disabled={loading}
          rows={1}
          className="flex-1 bg-transparent text-slate-100 placeholder:text-slate-600 text-sm px-3 py-1.5 focus:outline-none resize-none"
          style={{ maxHeight: '120px', overflowY: 'auto' }}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="btn-primary px-4 py-2 flex items-center gap-2 text-sm rounded-xl shrink-0 self-end"
        >
          {loading
            ? <><Loader2 size={14} className="animate-spin" /> Thinking</>
            : <><Send size={14} /> Send</>}
        </button>
      </form>
    </div>
  )
}
