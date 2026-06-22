import React, { useState, useRef } from 'react'
import { Upload, FolderOpen, Loader2, AlertCircle, File, Trash2, Star, Info } from 'lucide-react'
import api, { caseService } from '../services/api'
import toast from 'react-hot-toast'

const ALLOWED = ['pdf','doc','docx','txt','jpg','jpeg','png','gif','webp','mp3','wav','webm','m4a']

function ImportanceBar({ score }) {
  const pct = Math.round((score || 0) * 100)
  const color = pct >= 75 ? 'bg-red-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-emerald-500'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-slate-800 rounded-full h-1.5">
        <div className={`${color} h-1.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-slate-400 w-8 text-right">{pct}%</span>
    </div>
  )
}

function EvidenceCard({ item, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const score = Math.round((item.importance_score || 0) * 100)
  const badgeColor = score >= 75 ? 'badge-red' : score >= 50 ? 'badge-yellow' : 'badge-green'

  return (
    <div className="card hover:border-slate-700 transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
            <File size={16} className="text-slate-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{item.file_name}</p>
            <p className="text-xs text-slate-500">{item.category} · {item.file_type?.toUpperCase()}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={badgeColor}>
            <Star size={10} /> {score}%
          </span>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 transition-all"
            title="Details"
          >
            <Info size={15} />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="mt-3">
        <ImportanceBar score={item.importance_score} />
      </div>

      {expanded && (
        <div className="mt-4 space-y-3 pt-4 border-t border-slate-800 animate-slide-up">
          {item.ai_summary && (
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-1">AI Summary</p>
              <p className="text-sm text-slate-300">{item.ai_summary}</p>
            </div>
          )}
          {item.importance_reason && (
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-1">Why Important</p>
              <p className="text-sm text-slate-300">{item.importance_reason}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function EvidencePage() {
  const [caseId, setCaseId]         = useState('')
  const [cases, setCases]           = useState([])
  const [casesLoaded, setCasesLoaded] = useState(false)
  const [evidence, setEvidence]     = useState([])
  const [uploading, setUploading]   = useState(false)
  const [loadingEvidence, setLoadingEvidence] = useState(false)
  const fileRef                     = useRef(null)
  const dropRef                     = useRef(null)
  const [dragging, setDragging]     = useState(false)

  async function loadCases() {
    if (casesLoaded) return
    try {
      const res = await caseService.list()
      setCases(res.data.cases || [])
      setCasesLoaded(true)
    } catch {}
  }

  async function loadEvidence(id) {
    if (!id) return
    setLoadingEvidence(true)
    try {
      const res = await api.get(`/evidence/${id}`)
      setEvidence(res.data || [])
    } catch {
      toast.error('Failed to load evidence.')
    } finally {
      setLoadingEvidence(false)
    }
  }

  function handleCaseChange(e) {
    const id = e.target.value
    setCaseId(id)
    setEvidence([])
    if (id) loadEvidence(id)
  }

  async function uploadFile(file) {
    if (!caseId) return toast.error('Please select a case first.')
    const ext = file.name.split('.').pop().toLowerCase()
    if (!ALLOWED.includes(ext)) return toast.error(`File type .${ext} not supported.`)
    if (file.size > 20 * 1024 * 1024) return toast.error('File too large. Maximum 20MB.')

    const form = new FormData()
    form.append('file', file)
    form.append('case_id', caseId)

    setUploading(true)
    try {
      const res = await api.post('/evidence/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setEvidence(prev => [res.data, ...prev])
      toast.success(`"${file.name}" analyzed and stored.`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  function handleFileInput(e) {
    Array.from(e.target.files).forEach(uploadFile)
    e.target.value = ''
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    Array.from(e.dataTransfer.files).forEach(uploadFile)
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/evidence/item/${id}`)
      setEvidence(prev => prev.filter(e => e.id !== id))
      toast.success('Evidence deleted.')
    } catch {
      toast.error('Failed to delete.')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center">
            <FolderOpen size={20} className="text-violet-400" />
          </div>
          <div>
            <h2 className="font-bold text-white">Evidence Vault</h2>
            <p className="text-slate-500 text-sm">Upload documents — AI classifies, summarizes, and scores importance</p>
          </div>
        </div>
      </div>

      {/* Case Selector */}
      <div className="card">
        <label className="label">Select Case</label>
        <select
          className="input-field"
          value={caseId}
          onChange={handleCaseChange}
          onFocus={loadCases}
        >
          <option value="">— Choose a case —</option>
          {cases.map(c => (
            <option key={c.id || c._id} value={c.id || c._id}>{c.title}</option>
          ))}
        </select>
        {!casesLoaded && (
          <p className="text-xs text-slate-600 mt-1">Click to load your cases.</p>
        )}
      </div>

      {/* Upload Zone */}
      <div
        ref={dropRef}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && fileRef.current?.click()}
        className={`card cursor-pointer transition-all border-2 border-dashed text-center
          ${dragging ? 'border-violet-500 bg-violet-500/10' : 'border-slate-700 hover:border-slate-600'}`}
      >
        <input ref={fileRef} type="file" multiple className="hidden" onChange={handleFileInput}
          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.webp,.mp3,.wav,.webm,.m4a" />
        {uploading ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <Loader2 size={32} className="text-violet-400 animate-spin" />
            <p className="text-slate-300 font-medium">Analyzing with AI…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-4">
            <Upload size={32} className="text-slate-500" />
            <div>
              <p className="text-slate-300 font-medium">Drop files or click to upload</p>
              <p className="text-slate-600 text-sm mt-1">PDF, DOC, Images, Audio · Max 20MB</p>
            </div>
          </div>
        )}
      </div>

      {/* Evidence List */}
      {caseId && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-white text-sm">
              Evidence Files
              {evidence.length > 0 && (
                <span className="ml-2 text-xs text-slate-500">({evidence.length})</span>
              )}
            </h3>
          </div>

          {loadingEvidence ? (
            <div className="card flex items-center justify-center py-8">
              <Loader2 size={24} className="text-slate-500 animate-spin" />
            </div>
          ) : evidence.length === 0 ? (
            <div className="card text-center py-8">
              <FolderOpen size={32} className="text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No evidence uploaded for this case yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {evidence.map(item => (
                <EvidenceCard key={item.id} item={item} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-400">
        <AlertCircle size={13} className="shrink-0 mt-0.5" />
        All evidence is stored securely and linked to your case. AI analysis is for awareness only.
      </div>
    </div>
  )
}
