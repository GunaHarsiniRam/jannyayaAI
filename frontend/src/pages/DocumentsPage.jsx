import React, { useState, useEffect, useCallback, useRef } from 'react'
import { documentService } from '../services/api'
import {
  Upload, FileText, Trash2, Eye, AlertTriangle,
  CheckCircle, Loader2, RefreshCw, Shield,
} from 'lucide-react'
import toast from 'react-hot-toast'

const RISK_BADGES = {
  HIGH:   'badge-red',
  MEDIUM: 'badge-yellow',
  LOW:    'badge-green',
}

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    cls: 'badge-blue' },
  processing: { label: 'Analyzing', cls: 'badge-yellow' },
  completed:  { label: 'Complete',  cls: 'badge-green' },
  failed:     { label: 'Failed',    cls: 'badge-red' },
}

function DocumentCard({ doc, onDelete, onRefresh }) {
  const [expanded, setExpanded] = useState(false)
  const status = STATUS_CONFIG[doc.analysis_status] || STATUS_CONFIG.pending

  return (
    <div className="card hover:border-slate-700 transition-all">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
          <FileText size={18} className="text-gold-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium text-white text-sm truncate">{doc.original_name || doc.file_name}</p>
            <div className="flex items-center gap-1 shrink-0">
              {doc.analysis_status === 'processing' && (
                <button onClick={() => onRefresh(doc.id)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-slate-300">
                  <RefreshCw size={13} />
                </button>
              )}
              <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-slate-300">
                <Eye size={13} />
              </button>
              <button onClick={() => onDelete(doc.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className={status.cls}>{status.label}</span>
            {doc.overall_risk && <span className={RISK_BADGES[doc.overall_risk] || 'badge-blue'}>{doc.overall_risk} RISK</span>}
            {doc.document_type && <span className="text-xs text-slate-500 capitalize">{doc.document_type.replace(/_/g, ' ')}</span>}
            {doc.is_fake_notice && <span className="badge-red flex items-center gap-1"><Shield size={10} /> Possibly Fake</span>}
          </div>
        </div>
      </div>

      {expanded && doc.analysis_status === 'completed' && (
        <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
          {doc.summary && (
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-1.5">Summary</p>
              <p className="text-sm text-slate-300 leading-relaxed">{doc.summary}</p>
            </div>
          )}
          {doc.risk_items?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-2">Risk Items</p>
              <div className="space-y-2">
                {doc.risk_items.slice(0, 5).map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <span className={r.risk_level === 'RED' ? 'badge-red' : r.risk_level === 'YELLOW' ? 'badge-yellow' : 'badge-green'}>
                      {r.risk_level}
                    </span>
                    <span className="text-slate-400 flex-1">{r.reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {doc.is_fake_notice !== null && doc.is_fake_notice !== undefined && (
            <div className={`p-3 rounded-xl border text-sm ${doc.is_fake_notice ? 'bg-red-500/10 border-red-500/30 text-red-300' : 'bg-green-500/10 border-green-500/30 text-green-300'}`}>
              <strong>{doc.is_fake_notice ? '⚠️ Possibly Fake Notice' : '✅ Appears Genuine'}</strong>
              {doc.fake_notice_reasons?.length > 0 && (
                <ul className="mt-1 space-y-0.5 text-xs opacity-80">
                  {doc.fake_notice_reasons.map((r, i) => <li key={i}>• {r}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function DocumentsPage() {
  const [docs, setDocs]           = useState([])
  const [total, setTotal]         = useState(0)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading]     = useState(true)
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef(null)

  const fetchDocs = useCallback(async () => {
    try {
      const res = await documentService.list({ page: 1, page_size: 50 })
      setDocs(res.data.documents || [])
      setTotal(res.data.total || 0)
    } catch { toast.error('Failed to load documents.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchDocs() }, [fetchDocs])

  async function uploadFiles(files) {
    for (const file of Array.from(files)) {
      setUploading(true)
      const formData = new FormData()
      formData.append('file', file)
      try {
        await documentService.upload(formData)
        toast.success(`${file.name} uploaded! Analysis in progress…`)
      } catch (err) {
        toast.error(err.response?.data?.detail || `Failed to upload ${file.name}`)
      } finally {
        setUploading(false)
      }
    }
    await fetchDocs()
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragOver(false)
    uploadFiles(e.dataTransfer.files)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this document?')) return
    try {
      await documentService.delete(id)
      setDocs(d => d.filter(doc => doc.id !== id))
      toast.success('Document deleted.')
    } catch { toast.error('Failed to delete document.') }
  }

  async function handleRefresh(id) {
    try {
      const res = await documentService.get(id)
      setDocs(d => d.map(doc => doc.id === id ? { ...doc, ...res.data } : doc))
    } catch {}
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      {/* Upload Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
        onDragLeave={() => setIsDragOver(false)}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all
          ${isDragOver
            ? 'border-gold-500/60 bg-gold-500/5'
            : 'border-navy-700/60 hover:border-navy-600/80 bg-navy-900/30'}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
          className="hidden"
          onChange={e => uploadFiles(e.target.files)}
        />
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 size={36} className="text-gold-400 animate-spin" />
            <p className="text-slate-300 font-medium">Uploading and processing…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-navy-800/80 border border-navy-700/50 flex items-center justify-center">
              <Upload size={24} className="text-gold-400" />
            </div>
            <div>
              <p className="font-semibold text-white">
                {isDragOver ? 'Drop files here' : 'Drop legal documents here or click to browse'}
              </p>
              <p className="text-slate-500 text-sm mt-1">PDF, DOCX, TXT, Images — max 20MB each</p>
            </div>
            <button className="btn-secondary text-sm" onClick={e => { e.stopPropagation(); fileInputRef.current?.click() }}>
              Browse Files
            </button>
          </div>
        )}
      </div>

      {/* Documents list */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white">
            Your Documents
            {total > 0 && <span className="ml-2 text-slate-500 text-sm font-normal">({total} total)</span>}
          </h3>
          <button onClick={fetchDocs} className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1">
            <RefreshCw size={12} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={24} className="animate-spin text-slate-600" />
          </div>
        ) : docs.length === 0 ? (
          <div className="card text-center py-12">
            <FileText size={40} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">No documents yet. Upload your first legal document above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {docs.map(doc => (
              <DocumentCard key={doc.id} doc={doc} onDelete={handleDelete} onRefresh={handleRefresh} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
