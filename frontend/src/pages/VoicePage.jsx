import React, { useState, useRef, useEffect, useCallback } from 'react'
import {
  Mic, MicOff, Volume2, VolumeX, Loader2, Globe,
  AlertCircle, CheckCircle, Scale, Square, RefreshCw,
  BookOpen, Copy, Check,
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS = {
  idle:        { label: 'Ready to listen',    color: 'text-slate-400',  dot: 'bg-slate-600' },
  listening:   { label: 'Listening…',         color: 'text-gold-400',   dot: 'bg-gold-400 animate-ping-slow' },
  processing:  { label: 'Processing speech…', color: 'text-blue-400',   dot: 'bg-blue-400 animate-pulse' },
  thinking:    { label: 'AI is thinking…',    color: 'text-violet-400', dot: 'bg-violet-400 animate-pulse' },
  speaking:    { label: 'Speaking response…', color: 'text-emerald-400',dot: 'bg-emerald-400 animate-pulse' },
  error:       { label: 'Error occurred',     color: 'text-red-400',    dot: 'bg-red-400' },
}

// ── Waveform animation ────────────────────────────────────────────────────────
function Waveform({ active }) {
  return (
    <div className={`flex items-center gap-1 h-10 transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-20'}`}>
      {[16, 24, 32, 20, 28, 18, 26, 14, 22, 30].map((h, i) => (
        <div
          key={i}
          className="wave-bar"
          style={{
            height: `${h}px`,
            animationDelay: `${i * 0.08}s`,
            animationPlayState: active ? 'running' : 'paused',
          }}
        />
      ))}
    </div>
  )
}

// ── Simple markdown renderer ──────────────────────────────────────────────────
function MD({ text }) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />
        if (line.match(/^[-•*]\s/)) return (
          <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
            <span className="text-gold-500 mt-1 shrink-0">•</span>
            <span>{line.slice(2)}</span>
          </div>
        )
        if (line.match(/^\*\*(.+)\*\*$/)) return <p key={i} className="font-semibold text-slate-200 text-sm">{line.slice(2, -2)}</p>
        return <p key={i} className="text-sm text-slate-300 leading-relaxed">{line}</p>
      })}
    </div>
  )
}

// ── Check Web Speech API support ──────────────────────────────────────────────
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
const SUPPORTED = !!SpeechRecognition

const LANG_MAP = { en: 'en-IN', hi: 'hi-IN', ta: 'ta-IN' }

export default function VoicePage() {
  const [status, setStatus]         = useState('idle')
  const [language, setLanguage]     = useState('en')
  const [transcript, setTranscript] = useState('')
  const [interimText, setInterimText] = useState('')
  const [response, setResponse]     = useState(null)
  const [audioUrl, setAudioUrl]     = useState(null)
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [copied, setCopied]         = useState(false)
  const [permissionDenied, setPermissionDenied] = useState(false)

  const recognitionRef = useRef(null)
  const audioRef       = useRef(null)
  const silenceTimer   = useRef(null)
  const transcriptRef  = useRef('')

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecognition()
      clearTimeout(silenceTimer.current)
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null }
    }
  }, [])

  function stopRecognition() {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch {}
      recognitionRef.current = null
    }
    clearTimeout(silenceTimer.current)
  }

  const startListening = useCallback(() => {
    if (!SUPPORTED) {
      toast.error('Speech recognition is not supported in this browser. Try Chrome or Edge.')
      return
    }
    if (permissionDenied) {
      toast.error('Microphone permission was denied. Please allow it in browser settings.')
      return
    }

    stopRecognition()
    setTranscript('')
    setInterimText('')
    setResponse(null)
    setAudioUrl(null)
    transcriptRef.current = ''

    const recognition = new SpeechRecognition()
    recognition.lang          = LANG_MAP[language] || 'en-IN'
    recognition.continuous    = true
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setStatus('listening')
    }

    recognition.onresult = (event) => {
      clearTimeout(silenceTimer.current)
      let finalText = ''
      let interim   = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) finalText += t + ' '
        else interim += t
      }

      if (finalText) {
        setTranscript(prev => {
          const updated = (prev + ' ' + finalText).trim()
          transcriptRef.current = updated
          return updated
        })
        setInterimText('')
      } else {
        setInterimText(interim)
      }

      // Auto-stop after 2.5s of silence
      silenceTimer.current = setTimeout(() => {
        stopListening()
      }, 2500)
    }

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        setPermissionDenied(true)
        setStatus('error')
        toast.error('Microphone access denied. Please allow microphone permission.')
      } else if (event.error === 'no-speech') {
        toast('No speech detected. Please try again.', { icon: '🎤' })
        setStatus('idle')
      } else if (event.error !== 'aborted') {
        toast.error(`Speech error: ${event.error}`)
        setStatus('idle')
      }
      recognitionRef.current = null
    }

    recognition.onend = () => {
      recognitionRef.current = null
      clearTimeout(silenceTimer.current)
      setInterimText('')
      // Read transcript from ref to avoid stale closure
      const finalText = transcriptRef.current
      if (finalText && finalText.trim().length > 2) {
        setTimeout(() => submitTranscript(finalText.trim()), 100)
      } else {
        setStatus('idle')
      }
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch (err) {
      toast.error('Could not start microphone. Please try again.')
      setStatus('idle')
    }
  }, [language, permissionDenied])

  function stopListening() {
    clearTimeout(silenceTimer.current)
    if (recognitionRef.current) {
      setStatus('processing')
      try { recognitionRef.current.stop() } catch {}
    }
  }

  function cancelListening() {
    stopRecognition()
    setStatus('idle')
    setTranscript('')
    setInterimText('')
  }

  async function submitTranscript(text) {
    if (!text || text.length < 2) { setStatus('idle'); return }
    setStatus('thinking')

    try {
      const res = await api.post('/legal/query', {
        query: text,
        language,
      })
      const data = res.data
      setResponse(data)
      setStatus('speaking')

      // TTS
      await playTTS(data.answer?.slice(0, 600) || '', language)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to get AI response.')
      setStatus('error')
    }
  }

  async function playTTS(text, lang) {
    if (!text) { setStatus('idle'); return }
    try {
      const form = new FormData()
      form.append('text', text)
      form.append('language', lang)
      const ttsRes = await api.post('/voice/tts', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'blob',
      })
      const url = URL.createObjectURL(ttsRes.data)
      setAudioUrl(url)
      const audio = new Audio(url)
      audioRef.current = audio
      setAudioPlaying(true)
      audio.onended = () => { setAudioPlaying(false); setStatus('idle') }
      audio.onerror = () => { setAudioPlaying(false); setStatus('idle') }
      audio.play()
    } catch {
      // TTS failed silently — still show response
      setStatus('idle')
    }
  }

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setAudioPlaying(false)
      setStatus('idle')
    }
  }

  function replayAudio() {
    if (audioUrl) {
      stopAudio()
      const audio = new Audio(audioUrl)
      audioRef.current = audio
      setAudioPlaying(true)
      setStatus('speaking')
      audio.onended = () => { setAudioPlaying(false); setStatus('idle') }
      audio.play()
    }
  }

  function copyResponse() {
    if (response?.answer) {
      navigator.clipboard.writeText(response.answer)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const isListening  = status === 'listening'
  const isProcessing = status === 'processing' || status === 'thinking'
  const isSpeaking   = status === 'speaking'
  const isIdle       = status === 'idle' || status === 'error'
  const st           = STATUS[status] || STATUS.idle

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* Browser support warning */}
      {!SUPPORTED && (
        <div className="bg-amber-900/20 border border-amber-700/40 rounded-xl p-4 flex gap-3 text-sm text-amber-200">
          <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-300">Browser Not Supported</p>
            <p className="text-xs text-amber-400 mt-1">
              Speech recognition requires Chrome, Edge, or Safari. Please switch browsers to use the Voice Assistant.
            </p>
          </div>
        </div>
      )}

      {/* Permission denied warning */}
      {permissionDenied && (
        <div className="bg-red-900/20 border border-red-700/40 rounded-xl p-4 flex gap-3 text-sm text-red-200">
          <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-300">Microphone Permission Denied</p>
            <p className="text-xs text-red-400 mt-1">
              Click the lock icon in your browser's address bar and allow microphone access, then refresh the page.
            </p>
          </div>
        </div>
      )}

      {/* Main voice card */}
      <div className="card-gold text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-900/80 to-navy-950/90 pointer-events-none" />
        <div className="relative">

          {/* Header */}
          <div className="flex items-center gap-3 mb-6 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center border border-gold-500/30 shadow-navy">
              <Scale size={18} className="text-gold-400" />
            </div>
            <div className="text-left">
              <h2 className="font-bold text-white">Voice Legal Assistant</h2>
              <p className="text-slate-500 text-xs">Speak your question — get an AI legal answer</p>
            </div>
          </div>

          {/* Language selector */}
          <div className="flex items-center justify-center gap-2 mb-8">
            <Globe size={14} className="text-slate-500" />
            {[['en', 'English'], ['hi', 'हिन्दी'], ['ta', 'தமிழ்']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setLanguage(val)}
                disabled={isListening || isProcessing}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all
                  ${language === val
                    ? 'bg-gold-500/20 text-gold-400 border border-gold-500/40'
                    : 'bg-navy-800/60 text-slate-400 hover:bg-navy-700/60 border border-navy-700/50'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Waveform */}
          <div className="flex justify-center mb-6">
            <Waveform active={isListening} />
          </div>

          {/* Mic button */}
          <div className="flex justify-center items-center gap-4 mb-6">
            {/* Cancel button — shown while listening */}
            {isListening && (
              <button
                onClick={cancelListening}
                className="w-12 h-12 rounded-full bg-navy-800/80 border border-navy-600/50 flex items-center justify-center text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-all"
                title="Cancel"
              >
                <Square size={16} />
              </button>
            )}

            {/* Main mic button */}
            <button
              onClick={isListening ? stopListening : isIdle ? startListening : undefined}
              disabled={isProcessing || isSpeaking || !SUPPORTED || permissionDenied}
              className={`w-28 h-28 rounded-full flex items-center justify-center transition-all duration-200 shadow-2xl relative
                ${isListening
                  ? 'bg-red-600 hover:bg-red-500 shadow-red-900/60 scale-105'
                  : isProcessing
                  ? 'bg-navy-700 cursor-not-allowed'
                  : isSpeaking
                  ? 'bg-emerald-700 cursor-not-allowed'
                  : 'bg-gradient-to-br from-navy-500 to-navy-700 hover:from-navy-400 hover:to-navy-600 shadow-navy hover:scale-105 border border-gold-500/30'}`}
            >
              {/* Pulse ring when listening */}
              {isListening && (
                <span className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
              )}
              {isProcessing
                ? <Loader2 size={40} className="text-white animate-spin" />
                : isListening
                ? <MicOff size={40} className="text-white" />
                : isSpeaking
                ? <Volume2 size={40} className="text-white" />
                : <Mic size={40} className="text-gold-400" />}
            </button>

            {/* Stop audio button — shown while speaking */}
            {isSpeaking && (
              <button
                onClick={stopAudio}
                className="w-12 h-12 rounded-full bg-navy-800/80 border border-navy-600/50 flex items-center justify-center text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-all"
                title="Stop speaking"
              >
                <VolumeX size={16} />
              </button>
            )}
          </div>

          {/* Status indicator */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className={`status-dot ${st.dot}`} />
            <span className={`text-sm font-medium ${st.color}`}>{st.label}</span>
          </div>

          {/* Real-time transcript */}
          {(transcript || interimText) && (
            <div className="bg-navy-800/60 border border-navy-700/50 rounded-xl px-4 py-3 text-left">
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Transcription</p>
              <p className="text-sm text-white">
                {transcript}
                {interimText && <span className="text-slate-500 italic"> {interimText}</span>}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Response card */}
      {response && (
        <div className="card animate-slide-up space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center border border-gold-500/20">
                <Scale size={13} className="text-gold-400" />
              </div>
              <p className="font-semibold text-white text-sm">Legal Answer</p>
            </div>
            <div className="flex items-center gap-1">
              {audioUrl && (
                <button
                  onClick={audioPlaying ? stopAudio : replayAudio}
                  className="btn-ghost p-1.5 text-slate-500 hover:text-gold-400"
                  title={audioPlaying ? 'Stop audio' : 'Replay audio'}
                >
                  {audioPlaying ? <VolumeX size={14} /> : <Volume2 size={14} />}
                </button>
              )}
              <button onClick={copyResponse} className="btn-ghost p-1.5 text-slate-500 hover:text-slate-300" title="Copy">
                {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              </button>
              <button
                onClick={() => transcript && submitTranscript(transcript)}
                className="btn-ghost p-1.5 text-slate-500 hover:text-slate-300"
                title="Regenerate"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {/* Answer */}
          <MD text={response.answer} />

          {/* Suggested Next Steps */}
          {response.suggested_actions?.length > 0 && (
            <div className="pt-4 border-t border-navy-700/50">
              <p className="text-xs font-bold text-gold-400 mb-3 flex items-center gap-1.5 uppercase tracking-wide">
                <CheckCircle size={12} /> Suggested Next Steps
              </p>
              <ul className="space-y-2">
                {response.suggested_actions.map((a, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <span className="w-5 h-5 rounded-full bg-gold-500/15 border border-gold-500/25 text-gold-400 flex items-center justify-center shrink-0 text-[10px] font-bold mt-0.5">
                      {i + 1}
                    </span>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Sources */}
          {response.sources?.length > 0 && (
            <div className="pt-3 border-t border-navy-700/50">
              <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1">
                <BookOpen size={11} /> Legal Sources
              </p>
              {response.sources.slice(0, 3).map((s, i) => (
                <div key={i} className="text-xs text-slate-600 flex items-start gap-1.5 mb-1">
                  <span className="text-gold-600 shrink-0">•</span>
                  <span>{s.title}</span>
                </div>
              ))}
            </div>
          )}

          {/* Disclaimer */}
          <div className="flex items-center gap-1.5 text-xs text-amber-700/70 pt-2 border-t border-navy-700/50">
            <AlertCircle size={11} />
            {response.disclaimer || 'Not legal advice. Consult a qualified lawyer.'}
          </div>
        </div>
      )}

      {/* Instructions */}
      {!response && status === 'idle' && (
        <div className="card text-center py-8">
          <div className="space-y-3 text-sm text-slate-500">
            {[
              ['1', 'Click the microphone button'],
              ['2', 'Allow microphone permission when prompted'],
              ['3', 'Speak your legal question clearly'],
              ['4', 'Recording stops automatically after silence'],
              ['5', 'AI generates a response and reads it aloud'],
            ].map(([n, t]) => (
              <div key={n} className="flex items-center gap-3 text-left max-w-xs mx-auto">
                <span className="w-6 h-6 rounded-full bg-navy-800 border border-navy-700 text-gold-500 flex items-center justify-center text-xs font-bold shrink-0">{n}</span>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-center text-xs text-slate-700">
        Voice feature requires microphone permission. Works best in Chrome or Edge.
      </p>
    </div>
  )
}
