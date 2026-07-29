import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mic, MicOff, Play, Pause, Square, RotateCcw, Volume2,
  AlertCircle, CheckCircle, Loader2, Scale, Send, RefreshCw,
} from 'lucide-react'
import { legalService } from '../services/api'
import toast from 'react-hot-toast'

// ── Status config ─────────────────────────────────────────────
const STATUS = {
  idle:       { label: 'Ready',        color: '#6B7280', bg: '#F8FAFC',  border: '#E2E8F0' },
  listening:  { label: 'Listening…',   color: '#2563EB', bg: '#EFF6FF',  border: '#BFDBFE' },
  processing: { label: 'Processing…',  color: '#F59E0B', bg: '#FFFBEB',  border: '#FDE68A' },
  speaking:   { label: 'Speaking…',    color: '#10B981', bg: '#ECFDF5',  border: '#A7F3D0' },
  completed:  { label: 'Completed',    color: '#10B981', bg: '#ECFDF5',  border: '#A7F3D0' },
  error:      { label: 'Error',        color: '#DC2626', bg: '#FEF2F2',  border: '#FECACA' },
  paused:     { label: 'Paused',       color: '#F59E0B', bg: '#FFFBEB',  border: '#FDE68A' },
}

// ── Wave animation bars ───────────────────────────────────────
function WaveBars({ active }) {
  return (
    <div className="flex items-center gap-1 h-10">
      {[...Array(7)].map((_, i) => (
        <div
          key={i}
          className="wave-bar rounded-sm transition-all"
          style={{
            width: '4px',
            background: active ? '#2563EB' : '#CBD5E1',
            animation: active ? `wave 1.2s ease-in-out ${i * 100}ms infinite` : 'none',
            height: active ? undefined : '8px',
          }}
        />
      ))}
    </div>
  )
}

// ── Mic button ────────────────────────────────────────────────
function MicButton({ status, onClick, disabled }) {
  const isListening = status === 'listening'
  return (
    <div className="relative flex items-center justify-center">
      {isListening && (
        <>
          <div className="absolute w-28 h-28 rounded-full border-2 border-blue-300 opacity-60 animate-ping" />
          <div className="absolute w-24 h-24 rounded-full border-2 border-blue-400 opacity-40 animate-ping" style={{ animationDelay: '0.3s' }} />
        </>
      )}
      <motion.button
        whileHover={{ scale: disabled ? 1 : 1.05 }}
        whileTap={{ scale: disabled ? 1 : 0.95 }}
        onClick={onClick}
        disabled={disabled}
        className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: isListening
            ? 'linear-gradient(135deg, #DC2626, #B91C1C)'
            : 'linear-gradient(135deg, #2563EB, #1D4ED8)',
          boxShadow: isListening
            ? '0 0 0 0 rgba(220,38,38,0.4), 0 8px 24px rgba(220,38,38,0.3)'
            : '0 8px 24px rgba(37,99,235,0.3)',
        }}
      >
        {isListening
          ? <MicOff size={28} className="text-white" />
          : <Mic size={28} className="text-white" />}
      </motion.button>
    </div>
  )
}

export default function VoicePage() {
  const [status, setStatus]           = useState('idle')
  const [transcript, setTranscript]   = useState('')
  const [aiResponse, setAiResponse]   = useState('')
  const [errorMsg, setErrorMsg]       = useState('')
  const [isPaused, setIsPaused]       = useState(false)
  const [permissionDenied, setPermissionDenied] = useState(false)
  const [speechSupported, setSpeechSupported]   = useState(true)
  const [ttsSupported, setTtsSupported]         = useState(true)

  const recognitionRef = useRef(null)
  const utteranceRef   = useRef(null)
  const sessionIdRef   = useRef(null)

  // ── Check browser support ─────────────────────────────────
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) setSpeechSupported(false)
    if (!window.speechSynthesis) setTtsSupported(false)

    return () => {
      stopListening()
      stopSpeaking()
    }
  }, [])

  // ── Speech Recognition setup ──────────────────────────────
  function buildRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return null

    const rec = new SpeechRecognition()
    rec.lang = 'en-IN'
    rec.continuous = false
    rec.interimResults = true
    rec.maxAlternatives = 1

    rec.onstart = () => {
      setStatus('listening')
      setTranscript('')
      setErrorMsg('')
    }

    rec.onresult = (e) => {
      let interim = ''
      let final   = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) final += t
        else interim += t
      }
      setTranscript(final || interim)
    }

    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'permission-denied') {
        setPermissionDenied(true)
        setErrorMsg('Microphone access denied. Please allow microphone permission in your browser settings.')
      } else if (e.error === 'no-speech') {
        setErrorMsg('No speech detected. Please try again.')
      } else if (e.error === 'network') {
        setErrorMsg('Network error. Please check your connection.')
      } else {
        setErrorMsg(`Speech recognition error: ${e.error}`)
      }
      setStatus('error')
    }

    rec.onend = () => {
      // If we have a transcript, send it to AI
      setTranscript(prev => {
        if (prev.trim().length > 2) {
          sendToAI(prev.trim())
        } else {
          setStatus('idle')
        }
        return prev
      })
    }

    return rec
  }

  // ── Start listening ───────────────────────────────────────
  function startListening() {
    if (permissionDenied) {
      toast.error('Microphone permission denied. Please allow it in browser settings.')
      return
    }
    stopSpeaking()
    setAiResponse('')
    setErrorMsg('')

    const rec = buildRecognition()
    if (!rec) {
      setErrorMsg('Speech recognition is not supported in this browser. Try Chrome or Edge.')
      setStatus('error')
      return
    }

    recognitionRef.current = rec
    try {
      rec.start()
    } catch (err) {
      setErrorMsg('Could not start microphone. Please try again.')
      setStatus('error')
    }
  }

  // ── Stop listening ────────────────────────────────────────
  function stopListening() {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch {}
      recognitionRef.current = null
    }
  }

  // ── Toggle mic ────────────────────────────────────────────
  function toggleMic() {
    if (status === 'listening') {
      stopListening()
      setStatus('idle')
    } else if (status === 'idle' || status === 'completed' || status === 'error') {
      startListening()
    }
  }

  // ── Send transcript to Legal AI ───────────────────────────
  const sendToAI = useCallback(async (text) => {
    if (!text.trim()) return
    setStatus('processing')
    setErrorMsg('')

    try {
      const res = await legalService.query({
        query: text,
        language: 'en',
        session_id: sessionIdRef.current,
        conversation_history: [],
      })
      const data = res.data
      if (data.session_id) sessionIdRef.current = data.session_id

      const answer = data.answer || 'I could not generate a response. Please try again.'
      setAiResponse(answer)
      speakText(answer)
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Failed to get AI response'
      setErrorMsg(`AI Error: ${msg}`)
      setStatus('error')
      toast.error('Failed to get AI response')
    }
  }, [])

  // ── Text-to-Speech ────────────────────────────────────────
  function speakText(text) {
    if (!window.speechSynthesis) {
      setStatus('completed')
      return
    }
    stopSpeaking()

    // Clean markdown for TTS
    const clean = text
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/`/g, '')
      .replace(/\n+/g, '. ')
      .slice(0, 2000)

    const utterance = new SpeechSynthesisUtterance(clean)
    utterance.lang  = 'en-IN'
    utterance.rate  = 0.9
    utterance.pitch = 1.0
    utterance.volume = 1.0

    // Pick a good voice if available
    const voices = window.speechSynthesis.getVoices()
    const preferred = voices.find(v =>
      v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural'))
    ) || voices.find(v => v.lang.startsWith('en'))
    if (preferred) utterance.voice = preferred

    utterance.onstart = () => { setStatus('speaking'); setIsPaused(false) }
    utterance.onend   = () => { setStatus('completed'); setIsPaused(false) }
    utterance.onerror = (e) => {
      if (e.error !== 'interrupted') {
        setErrorMsg('Text-to-speech error. You can still read the response above.')
        setStatus('completed')
      }
    }

    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  function stopSpeaking() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsPaused(false)
  }

  function pauseResumeSpeaking() {
    if (!window.speechSynthesis) return
    if (isPaused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
      setStatus('speaking')
    } else {
      window.speechSynthesis.pause()
      setIsPaused(true)
      setStatus('paused')
    }
  }

  function stopAndReset() {
    stopListening()
    stopSpeaking()
    setStatus('idle')
    setTranscript('')
    setAiResponse('')
    setErrorMsg('')
    sessionIdRef.current = null
  }

  function replayResponse() {
    if (aiResponse) speakText(aiResponse)
  }

  function sendManualTranscript() {
    if (transcript.trim().length > 2) sendToAI(transcript.trim())
  }

  const st = STATUS[status] || STATUS.idle
  const isActive = status === 'listening'
  const isBusy   = status === 'processing'
  const isSpeaking = status === 'speaking' || status === 'paused'

  return (
    <div className="page-container" style={{ maxWidth: '680px' }}>

      {/* Header */}
      <div className="page-header-card">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Mic size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-display font-bold" style={{ fontSize: '24px' }}>
              Voice Legal Assistant
            </h1>
            <p className="text-blue-200 text-sm font-medium mt-1">
              Speak your legal question — AI responds in voice
            </p>
          </div>
        </div>
      </div>

      {/* Browser support warning */}
      {!speechSupported && (
        <div className="danger-box">
          <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-800">Speech Recognition Not Supported</p>
            <p className="text-sm text-red-700 mt-1">
              Please use Google Chrome or Microsoft Edge for voice features.
            </p>
          </div>
        </div>
      )}

      {/* Permission denied */}
      {permissionDenied && (
        <div className="danger-box">
          <MicOff size={18} className="text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-800">Microphone Access Denied</p>
            <p className="text-sm text-red-700 mt-1">
              Click the lock icon in your browser address bar → Allow microphone → Refresh the page.
            </p>
          </div>
        </div>
      )}

      {/* Main Voice Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        {/* Status Badge */}
        <div className="flex items-center justify-center mb-8">
          <div
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-full border-2 font-semibold text-sm transition-all duration-300"
            style={{ color: st.color, background: st.bg, borderColor: st.border }}
          >
            {status === 'listening' && (
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
            )}
            {status === 'processing' && <Loader2 size={14} className="animate-spin" />}
            {status === 'speaking'   && <Volume2 size={14} />}
            {status === 'completed'  && <CheckCircle size={14} />}
            {status === 'error'      && <AlertCircle size={14} />}
            {status === 'paused'     && <Pause size={14} />}
            {status === 'idle'       && <Mic size={14} />}
            {st.label}
          </div>
        </div>

        {/* Mic + Wave */}
        <div className="flex flex-col items-center gap-6 mb-8">
          <MicButton
            status={status}
            onClick={toggleMic}
            disabled={isBusy || isSpeaking || !speechSupported || permissionDenied}
          />
          <WaveBars active={isActive} />
          <p className="text-sm text-surface-500 font-medium text-center">
            {status === 'idle'       && 'Tap the microphone to start speaking'}
            {status === 'listening'  && 'Listening… speak your legal question clearly'}
            {status === 'processing' && 'Analyzing your question with AI…'}
            {status === 'speaking'   && 'AI is speaking the response…'}
            {status === 'paused'     && 'Speech paused — tap Resume to continue'}
            {status === 'completed'  && 'Done! Tap the mic to ask another question'}
            {status === 'error'      && 'Something went wrong — see details below'}
          </p>
        </div>

        {/* Transcript */}
        <AnimatePresence>
          {transcript && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5"
            >
              <p className="label-sm text-surface-500 mb-2">Your Question</p>
              <div className="bg-[#EFF6FF] border-2 border-[#BFDBFE] rounded-xl p-4">
                <p className="text-navy-900 font-semibold text-base leading-relaxed">
                  "{transcript}"
                </p>
              </div>
              {(status === 'idle' || status === 'error') && transcript.trim().length > 2 && (
                <button
                  onClick={sendManualTranscript}
                  className="btn-primary mt-3 text-sm py-2.5"
                >
                  <Send size={14} /> Send to AI
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Processing indicator */}
        {isBusy && (
          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
            <Loader2 size={18} className="text-amber-600 animate-spin shrink-0" />
            <div>
              <p className="font-semibold text-amber-900 text-sm">Searching legal knowledge base…</p>
              <p className="text-xs text-amber-700 mt-0.5">Retrieving relevant Indian laws and generating response</p>
            </div>
          </div>
        )}

        {/* AI Response */}
        <AnimatePresence>
          {aiResponse && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-navy-800 to-navy-900 flex items-center justify-center">
                  <Scale size={13} className="text-gold-400" />
                </div>
                <p className="label-sm text-navy-700">JanNyaya AI Response</p>
              </div>
              <div className="bg-white border-2 border-[#BFDBFE] rounded-xl p-5">
                <p className="text-navy-900 text-sm leading-relaxed whitespace-pre-wrap">
                  {aiResponse}
                </p>
              </div>

              {/* TTS Controls */}
              {ttsSupported && (
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  {isSpeaking ? (
                    <>
                      <button
                        onClick={pauseResumeSpeaking}
                        className="btn-secondary text-sm py-2 px-4 gap-2"
                      >
                        {isPaused ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause</>}
                      </button>
                      <button
                        onClick={stopSpeaking}
                        className="btn-danger text-sm py-2 px-4 gap-2"
                      >
                        <Square size={14} /> Stop
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={replayResponse}
                      className="btn-secondary text-sm py-2 px-4 gap-2"
                    >
                      <RefreshCw size={14} /> Speak Again
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="danger-box mb-5"
            >
              <AlertCircle size={16} className="text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm text-red-800 font-medium">{errorMsg}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reset */}
        {(transcript || aiResponse || errorMsg) && (
          <button onClick={stopAndReset} className="btn-secondary w-full gap-2">
            <RotateCcw size={15} /> Start Over
          </button>
        )}
      </motion.div>

      {/* How to use */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="card-sm"
      >
        <p className="label-sm text-navy-700 mb-4">How to Use</p>
        <div className="space-y-3">
          {[
            { step: 1, text: 'Click the blue microphone button to start recording' },
            { step: 2, text: 'Speak your legal question clearly in English' },
            { step: 3, text: 'The microphone stops automatically after you finish speaking' },
            { step: 4, text: 'AI analyzes your question and speaks the response aloud' },
            { step: 5, text: 'Use Play / Pause / Stop / Speak Again to control audio' },
          ].map(({ step, text }) => (
            <div key={step} className="flex items-start gap-3">
              <span className="step-num shrink-0 mt-0.5">{step}</span>
              <p className="text-sm text-surface-700 font-medium">{text}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Example questions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="card-sm"
      >
        <p className="label-sm text-navy-700 mb-3">Example Questions to Ask</p>
        <div className="space-y-2">
          {[
            'My employer has not paid my salary for 3 months. What should I do?',
            'Police came to my house. What are my rights?',
            'My landlord is refusing to return my security deposit.',
            'I received a legal notice. What are my next steps?',
          ].map((q, i) => (
            <button
              key={i}
              onClick={() => { setTranscript(q); setAiResponse(''); setStatus('idle') }}
              className="w-full text-left text-sm font-medium text-surface-700 hover:text-navy-900 bg-surface-50 hover:bg-[#EFF6FF] border border-surface-200 hover:border-[#93C5FD] px-4 py-3 rounded-xl transition-all duration-200"
            >
              "{q}"
            </button>
          ))}
        </div>
      </motion.div>

      {/* Disclaimer */}
      <div className="info-box">
        <AlertCircle size={15} className="text-blue-600 shrink-0 mt-0.5" />
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Voice Assistant uses your browser's built-in speech recognition (Chrome/Edge recommended).
          Responses are for legal awareness only — always consult a qualified lawyer.
        </p>
      </div>
    </div>
  )
}
