import React, { useState, useRef } from 'react'
import { Mic, MicOff, Volume2, Loader2, Globe, AlertCircle } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'
// ReactMarkdown replaced with simple renderer for minimal install
const ReactMarkdown = ({ children }) => <div style={{whiteSpace:'pre-wrap'}}>{children}</div>

export default function VoicePage() {
  const [recording, setRecording] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [language, setLanguage]   = useState('en')
  const [transcript, setTranscript] = useState('')
  const [response, setResponse]   = useState(null)
  const [audioUrl, setAudioUrl]   = useState(null)
  const mediaRecorder = useRef(null)
  const audioChunks   = useRef([])

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorder.current = new MediaRecorder(stream)
      audioChunks.current = []
      mediaRecorder.current.ondataavailable = e => audioChunks.current.push(e.data)
      mediaRecorder.current.onstop = handleRecordingStop
      mediaRecorder.current.start()
      setRecording(true)
    } catch (err) {
      toast.error('Microphone access denied. Please allow microphone access.')
    }
  }

  function stopRecording() {
    mediaRecorder.current?.stop()
    mediaRecorder.current?.stream.getTracks().forEach(t => t.stop())
    setRecording(false)
  }

  async function handleRecordingStop() {
    const blob = new Blob(audioChunks.current, { type: 'audio/webm' })
    const formData = new FormData()
    formData.append('audio', blob, 'recording.webm')
    formData.append('language', language)

    setLoading(true)
    setTranscript('')
    setResponse(null)
    setAudioUrl(null)

    try {
      const res = await api.post('/voice/query', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setTranscript(res.data.transcript)
      setResponse(res.data)

      // Get TTS audio
      const ttsForm = new FormData()
      ttsForm.append('text', res.data.answer.slice(0, 500))
      ttsForm.append('language', language)
      try {
        const ttsRes = await api.post('/voice/tts', ttsForm, {
          headers: { 'Content-Type': 'multipart/form-data' },
          responseType: 'blob',
        })
        setAudioUrl(URL.createObjectURL(ttsRes.data))
      } catch {}

    } catch (err) {
      toast.error(err.response?.data?.detail || 'Voice query failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      <div className="card text-center">
        <div className="flex items-center gap-3 mb-6 justify-center">
          <div className="w-10 h-10 rounded-xl bg-teal-500/15 flex items-center justify-center">
            <Mic size={20} className="text-teal-400" />
          </div>
          <div className="text-left">
            <h2 className="font-bold text-white">Voice Legal Assistant</h2>
            <p className="text-slate-500 text-sm">Speak your question — get an AI legal answer</p>
          </div>
        </div>

        {/* Language selector */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <Globe size={15} className="text-slate-500" />
          {[['en','English'],['hi','हिन्दी'],['ta','தமிழ்']].map(([val, label]) => (
            <button key={val} onClick={() => setLanguage(val)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all
                ${language === val ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Mic button */}
        <div className="flex justify-center mb-8">
          <button
            onClick={recording ? stopRecording : startRecording}
            disabled={loading}
            className={`w-28 h-28 rounded-full flex items-center justify-center transition-all shadow-2xl
              ${recording
                ? 'bg-red-600 hover:bg-red-500 shadow-red-900/50 animate-pulse-slow'
                : loading
                ? 'bg-slate-700 cursor-not-allowed'
                : 'bg-teal-600 hover:bg-teal-500 shadow-teal-900/50 hover:scale-105'}`}
          >
            {loading   ? <Loader2 size={40} className="text-white animate-spin" /> :
             recording ? <MicOff  size={40} className="text-white" /> :
                         <Mic     size={40} className="text-white" />}
          </button>
        </div>
        <p className="text-slate-500 text-sm">
          {recording ? 'Recording… tap to stop' : loading ? 'Processing your question…' : 'Tap to start speaking'}
        </p>
      </div>

      {/* Transcript */}
      {transcript && (
        <div className="card bg-slate-800/50">
          <p className="text-xs font-semibold text-slate-400 mb-2">Your Question (Transcribed)</p>
          <p className="text-white text-sm italic">"{transcript}"</p>
        </div>
      )}

      {/* Response */}
      {response && (
        <div className="card animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-white flex items-center gap-2">
              <span className="text-lg">⚖</span> Legal Answer
            </p>
            {audioUrl && (
              <button
                onClick={() => new Audio(audioUrl).play()}
                className="flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 bg-teal-500/10 px-3 py-1.5 rounded-lg"
              >
                <Volume2 size={13} /> Play Audio
              </button>
            )}
          </div>
          <div className="prose prose-sm prose-invert max-w-none leading-relaxed">
            <ReactMarkdown>{response.answer}</ReactMarkdown>
          </div>
          {response.suggested_actions?.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-700">
              <p className="text-xs font-semibold text-slate-400 mb-2">Next Steps</p>
              <ul className="space-y-1.5">
                {response.suggested_actions.map((a, i) => (
                  <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="text-teal-500 shrink-0">{i+1}.</span> {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-4 flex items-center gap-1.5 text-xs text-amber-600/70">
            <AlertCircle size={11} />
            {response.disclaimer || 'Not legal advice. Consult a qualified lawyer.'}
          </div>
        </div>
      )}

      <div className="text-center text-xs text-slate-700">
        Voice feature requires microphone permission and a configured AI backend.
      </div>
    </div>
  )
}
