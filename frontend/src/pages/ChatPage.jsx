import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { legalService, systemService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  Send, RotateCcw, AlertCircle, BookOpen,
  Globe, Loader2, CheckCircle, Copy, Check,
  RefreshCw, Scale, User, ChevronRight,
  Sparkles, Shield, FileText, HelpCircle, Gavel,
} from 'lucide-react'
import toast from 'react-hot-toast'

// ── Markdown renderer ─────────────────────────────────────────────────────────
function MD({ text, isUser }) {
  if (!text) return null
  const textColor = isUser ? 'text-white' : 'text-navy-900'
  const mutedColor = isUser ? 'text-blue-100' : 'text-surface-700'
  const bulletColor = isUser ? 'text-blue-200' : 'text-blue-600'
  const headingColor = isUser ? 'text-white' : 'text-navy-900'

  return (
    <div className="space-y-3">
      {text.split('\n').map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />
        if (line.startsWith('### ')) return <h3 key={i} className={`font-bold text-base mt-4 mb-2 ${headingColor}`}>{line.slice(4)}</h3>
        if (line.startsWith('## '))  return <h2 key={i} className={`font-bold text-lg mt-5 mb-2 ${headingColor}`}>{line.slice(3)}</h2>
        if (line.startsWith('# '))   return <h1 key={i} className={`font-bold text-xl mt-5 mb-3 ${headingColor}`}>{line.slice(2)}</h1>
        if (line.match(/^\*\*(.+)\*\*$/)) return <p key={i} className={`font-bold text-sm ${textColor}`}>{line.slice(2, -2)}</p>
        if (line.match(/^[-•*]\s/)) return (
          <div key={i} className={`flex items-start gap-3 text-sm ${mutedColor}`}>
            <span className={`${bulletColor} mt-1 shrink-0 font-bold text-base`}>•</span>
            <span className="flex-1">{line.slice(2)}</span>
          </div>
        )
        if (line.match(/^\d+\.\s/)) return (
          <div key={i} className={`flex items-start gap-3 text-sm ${mutedColor}`}>
            <span className={`${bulletColor} shrink-0 font-bold min-w-[1.75rem]`}>{line.match(/^\d+/)[0]}.</span>
            <span className="flex-1">{line.replace(/^\d+\.\s/, '')}</span>
          </div>
        )
        return <p key={i} className={`text-sm leading-relaxed ${mutedColor}`}>{line}</p>
      })}
    </div>
  )
}

// ── Typing indicator ──────────────────────────────────────────────────────────
function TypingIndicator({ msg }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-navy-800 to-navy-900 flex items-center justify-center shrink-0 shadow-navy">
        <Scale size={15} className="text-gold-400" />
      </div>
      <div className="bubble-ai flex items-center gap-3 py-3.5">
        <div className="flex gap-1 items-center">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
        <span className="text-surface-400 text-xs font-medium">{msg}</span>
      </div>
    </motion.div>
  )
}

// ── Copy button ───────────────────────────────────────────────────────────────
function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button onClick={copy} className="btn-icon w-7 h-7 rounded-lg" title="Copy response">
      {copied
        ? <Check size={12} className="text-emerald-600" />
        : <Copy size={12} className="text-surface-400" />}
    </button>
  )
}

// ── Message ───────────────────────────────────────────────────────────────────
function Message({ role, content, sources, actions, documents, isError, timestamp, onRegenerate, isLast }) {
  const isUser = role === 'user'
  const time = timestamp ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center shadow-sm
        ${isUser
          ? 'bg-gradient-to-br from-navy-600 to-navy-800'
          : 'bg-gradient-to-br from-navy-800 to-navy-900 shadow-navy'}`}>
        {isUser
          ? <User size={15} className="text-white" />
          : <Scale size={15} className="text-gold-400" />}
      </div>

      <div className={`max-w-[80%] space-y-1.5 ${isUser ? 'items-end flex flex-col' : ''}`}>
        {/* Role label */}
        <p className={`text-[11px] font-semibold px-1 ${isUser ? 'text-right text-surface-400' : 'text-surface-400'}`}>
          {isUser ? 'You' : 'JanNyaya AI'}
        </p>

        {/* Bubble */}
        <div className={isUser ? 'bubble-user' : isError ? 'bubble-error' : 'bubble-ai'}>
          {isError && (
            <div className="flex items-center gap-2 text-red-600 text-xs font-bold mb-2">
              <AlertCircle size={13} /> Configuration Required
            </div>
          )}
          <MD text={content} isUser={isUser} />

          {/* Suggested Next Steps */}
          {actions?.length > 0 && (
        <div className="bg-white rounded-xl p-5 border border-surface-200">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg p-4 mb-4">
            <h4 className="font-bold text-white flex items-center gap-2 text-base">
              <CheckCircle size={18} />
              Suggested Next Steps
            </h4>
          </div>
          
          <div className="space-y-3">
            {actions.map((action, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-4 bg-surface-50 rounded-xl p-4 border border-surface-200 hover:border-emerald-300 hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shrink-0 shadow-md text-white font-bold text-base">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-navy-900 leading-relaxed font-medium">{action}</p>
                </div>
                <ChevronRight size={18} className="text-surface-400 group-hover:text-emerald-600 shrink-0 mt-1 transition-colors" />
              </motion.div>
            ))}
          </div>
        </div>
          )}

          {/* Documents needed */}
          {documents?.length > 0 && (
            <div className="mt-3 pt-3 border-t border-surface-100">
              <p className="text-xs font-semibold text-surface-600 mb-2 flex items-center gap-1">
                <FileText size={11} /> Documents You May Need
              </p>
              <div className="flex flex-wrap gap-1.5">
                {documents.map((d, i) => (
                  <span key={i} className="badge-navy text-[11px]">{d}</span>
                ))}
              </div>
            </div>
          )}

          {/* Sources */}
          {sources?.length > 0 && (
            <div className="mt-3 pt-3 border-t border-surface-100">
              <p className="text-xs font-semibold text-surface-500 mb-2 flex items-center gap-1">
                <BookOpen size={11} /> Legal Sources
              </p>
              {sources.slice(0, 3).map((s, i) => (
                <div key={i} className="text-xs text-surface-500 flex items-start gap-1.5 mb-1">
                  <span className="text-navy-500 shrink-0">•</span>
                  <span>{s.title} {s.category && <span className="text-surface-400">({s.category})</span>}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Meta row */}
        <div className={`flex items-center gap-1.5 px-1 ${isUser ? 'flex-row-reverse' : ''}`}>
          {time && <span className="text-[10px] text-surface-400 font-medium">{time}</span>}
          {!isUser && (
            <>
              <CopyBtn text={content} />
              {isLast && onRegenerate && (
                <button onClick={onRegenerate} className="btn-icon w-7 h-7 rounded-lg" title="Regenerate">
                  <RefreshCw size={12} className="text-surface-400" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}

// ── Example prompts ───────────────────────────────────────────────────────────
const EXAMPLES = [
  { icon: Shield,   text: 'My tenant used my house for illegal activities. What should I do?' },
  { icon: Gavel,    text: 'My employer has not paid my salary for 3 months. What are my rights?' },
  { icon: FileText, text: 'I received a legal notice. What are my next steps?' },
  { icon: HelpCircle, text: 'Police contacted me about my rented property. I am scared.' },
  { icon: Scale,    text: 'My land is being occupied by someone else illegally.' },
]

const LOADING_MSGS = [
  'Searching legal knowledge base…',
  'Retrieving relevant laws…',
  'Analyzing your situation…',
  'Generating legal guidance…',
]

// ── Welcome Screen ────────────────────────────────────────────────────────────
function WelcomeScreen({ onSelect }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center text-center py-8 px-4"
    >
      {/* Avatar + title */}
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-navy-800 to-navy-900 flex items-center justify-center shadow-navy mb-5 animate-float">
        <Scale size={36} className="text-gold-400" />
      </div>
      <h2 className="text-2xl font-display font-bold text-navy-900 mb-2">Hello! I'm JanNyaya AI</h2>
      <p className="text-surface-500 text-sm max-w-md leading-relaxed mb-8">
        Your intelligent legal empowerment assistant. Ask me anything about your legal rights, procedures, or situations — in plain language.
      </p>

      {/* Suggested prompts */}
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={14} className="text-gold-500" />
          <p className="text-xs font-bold text-surface-600 uppercase tracking-widest">Suggested Questions</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {EXAMPLES.map(({ icon: Icon, text }) => (
            <motion.button
              key={text}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(text)}
              className="flex items-start gap-3 text-left bg-white border border-surface-200 hover:border-navy-300 hover:shadow-card-hover rounded-xl p-4 transition-all duration-200 group"
            >
              <div className="w-8 h-8 rounded-lg bg-navy-50 flex items-center justify-center shrink-0 group-hover:bg-navy-100 transition-colors">
                <Icon size={15} className="text-navy-700" />
              </div>
              <span className="text-sm text-surface-700 font-medium leading-snug group-hover:text-navy-900 transition-colors">
                {text}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-8 w-full max-w-2xl info-box">
        <AlertCircle size={15} className="shrink-0 mt-0.5 text-blue-600" />
        <p className="text-sm text-blue-800">
          <strong>Legal Disclaimer:</strong> JanNyaya AI provides legal awareness and information only.
          It is <strong>not a substitute for professional legal advice.</strong> Always consult a qualified lawyer for your specific situation.
        </p>
      </div>
    </motion.div>
  )
}

// ── Main ChatPage ─────────────────────────────────────────────────────────────
export default function ChatPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [language, setLanguage]   = useState(user?.language_preference || 'en')
  const [sessionId, setSessionId] = useState(null)
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MSGS[0])
  const [healthStatus, setHealthStatus] = useState(null)
  const [healthError, setHealthError]   = useState(null)
  const bottomRef  = useRef(null)
  const lastUserMsg = useRef('')

  useEffect(() => {
    systemService.getAiHealth()
      .then(res => {
        const d = res.data
        if (d.status === 'AI connected' || d.status === 'connected') setHealthStatus('connected')
        else if (d.status === 'configuration_error') { setHealthStatus('configuration_error'); setHealthError(d.error) }
        else { setHealthStatus('error'); setHealthError(d.error) }
      })
      .catch(err => { setHealthStatus('error'); setHealthError(err.message) })
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = useCallback(async (text) => {
    const query = (text || input).trim()
    if (!query || loading) return
    lastUserMsg.current = query
    setInput('')
    setMessages(m => [...m, { role: 'user', content: query, timestamp: new Date() }])
    setLoading(true)

    let idx = 0
    setLoadingMsg(LOADING_MSGS[0])
    const interval = setInterval(() => {
      idx = (idx + 1) % LOADING_MSGS.length
      setLoadingMsg(LOADING_MSGS[idx])
    }, 2200)

    try {
      const history = messages
        .filter(m => m.role !== 'system')
        .map(m => ({ role: m.role, content: m.content }))

      const res  = await legalService.query({ query, language, session_id: sessionId, conversation_history: history })
      const data = res.data
      if (data.session_id) setSessionId(data.session_id)

      const isError = data.answer?.includes('⚠️ AI service not configured') || data.answer?.includes('API key')

      setMessages(m => [...m, {
        role:      'assistant',
        content:   data.answer,
        sources:   data.sources,
        actions:   data.suggested_actions,
        documents: data.required_documents,
        timestamp: new Date(),
        isError,
      }])
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Request failed'
      setMessages(m => [...m, {
        role:      'assistant',
        content:   `Sorry, I encountered an error: ${msg}\n\nPlease check your connection and try again.`,
        timestamp: new Date(),
        isError:   true,
      }])
      toast.error('Failed to get response')
    } finally {
      clearInterval(interval)
      setLoading(false)
    }
  }, [input, loading, messages, language, sessionId])

  function handleRegenerate() {
    if (lastUserMsg.current) sendMessage(lastUserMsg.current)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  function clearChat() {
    setMessages([])
    setSessionId(null)
    lastUserMsg.current = ''
  }

  const showWelcome = messages.length === 0 && !loading

  return (
    <div className="flex flex-col h-full" style={{ maxHeight: 'calc(100vh - 8rem)' }}>

      {/* Health alerts */}
      <AnimatePresence>
        {healthStatus === 'configuration_error' && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="danger-box mb-4 shrink-0">
            <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={16} />
            <div>
              <p className="font-bold text-red-800">AI Service Configuration Required</p>
              <p className="text-xs text-red-600 mt-1">{healthError}</p>
            </div>
          </motion.div>
        )}
        {healthStatus === 'error' && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="warning-box mb-4 shrink-0">
            <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={16} />
            <div>
              <p className="font-bold text-amber-800">AI Service Connection Issue</p>
              <p className="text-xs text-amber-600 mt-1">{healthError}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4 gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <Globe size={14} className="text-surface-400" />
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="bg-white border border-surface-200 text-surface-700 text-xs font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-navy-600/20 focus:border-navy-500 shadow-input"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="ta">தமிழ்</option>
          </select>
        </div>
        <button
          onClick={clearChat}
          className="btn-ghost py-1.5 text-xs gap-1.5"
        >
          <RotateCcw size={12} /> New Chat
        </button>
      </div>

      {/* Messages / Welcome */}
      <div className="flex-1 overflow-y-auto pr-1 pb-4">
        {showWelcome
          ? <WelcomeScreen onSelect={sendMessage} />
          : (
            <div className="space-y-5">
              {messages.map((m, i) => (
                <Message
                  key={i}
                  {...m}
                  isLast={i === messages.length - 1}
                  onRegenerate={i === messages.length - 1 && m.role === 'assistant' ? handleRegenerate : null}
                />
              ))}
              {loading && <TypingIndicator msg={loadingMsg} />}
              <div ref={bottomRef} />
            </div>
          )
        }
        {!showWelcome && <div ref={bottomRef} />}
      </div>

      {/* Disclaimer strip */}
      <div className="flex items-center gap-1.5 text-xs text-surface-400 font-medium mb-3 shrink-0">
        <AlertCircle size={11} className="text-amber-500" />
        Not legal advice. Consult a qualified lawyer for your specific situation.
      </div>

      {/* Input */}
      <div className="shrink-0 bg-white border border-surface-200 rounded-2xl shadow-card overflow-hidden">
        <div className="flex gap-2 p-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask any legal question… (Enter to send, Shift+Enter for new line)"
            disabled={loading}
            rows={1}
            className="flex-1 bg-transparent text-surface-900 placeholder:text-surface-400 text-sm px-3 py-2 focus:outline-none resize-none font-medium"
            style={{ maxHeight: '120px', overflowY: 'auto' }}
          />
          <button
            type="button"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="btn-primary px-5 py-2 rounded-xl shrink-0 self-end text-sm"
          >
            {loading
              ? <><Loader2 size={14} className="animate-spin" /> Thinking</>
              : <><Send size={14} /> Send</>}
          </button>
        </div>
      </div>
    </div>
  )
}
