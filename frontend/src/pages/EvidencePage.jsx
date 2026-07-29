import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Upload, FolderOpen, Loader2, AlertCircle, File, Trash2, Star, Info, 
  Plus, FileText, Image, Music, Video, Archive, CheckCircle, Search, Briefcase
} from 'lucide-react'
import { Link } from 'react-router-dom'
import api, { caseService } from '../services/api'
import toast from 'react-hot-toast'

const ALLOWED = ['pdf','doc','docx','txt','jpg','jpeg','png','gif','webp','mp3','wav','webm','m4a','ogg','zip']

const FILE_ICONS = {
  pdf: FileText, doc: FileText, docx: FileText, txt: FileText,
  jpg: Image, jpeg: Image, png: Image, gif: Image, webp: Image,
  mp3: Music, wav: Music, webm: Music, m4a: Music, ogg: Music,
  mp4: Video, avi: Video, mov: Video,
  zip: Archive, rar: Archive,
}

const CATEGORY_COLORS = {
  'Agreement': 'bg-blue-100 text-blue-800 border-blue-200',
  'Legal Notice': 'bg-red-100 text-red-800 border-red-200',
  'Receipt': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Contract': 'bg-purple-100 text-purple-800 border-purple-200',
  'Chat Screenshot': 'bg-amber-100 text-amber-800 border-amber-200',
  'Audio Transcript': 'bg-cyan-100 text-cyan-800 border-cyan-200',
  'ID Proof': 'bg-indigo-100 text-indigo-800 border-indigo-200',
  'Financial': 'bg-teal-100 text-teal-800 border-teal-200',
  'Image Evidence': 'bg-pink-100 text-pink-800 border-pink-200',
  'Video Evidence': 'bg-violet-100 text-violet-800 border-violet-200',
  'Unknown': 'bg-surface-100 text-surface-700 border-surface-200',
}

function ImportanceBar({ score }) {
  const pct = Math.round((score || 0) * 100)
  const color = pct >= 75 ? 'bg-red-500' : pct >= 50 ? 'bg-amber-500' : 'bg-emerald-500'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-surface-200 rounded-full h-2">
        <div className={`${color} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-surface-600 font-semibold w-10 text-right">{pct}%</span>
    </div>
  )
}

function EvidenceCard({ item, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const score = Math.round((item.importance_score || 0) * 100)
  const FileIcon = FILE_ICONS[item.file_type?.toLowerCase()] || File
  const categoryClass = CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Unknown']

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all p-5 border border-surface-200"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center shrink-0 border border-blue-200">
            <FileIcon size={20} className="text-blue-700" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-navy-900 truncate mb-1">{item.file_name}</p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${categoryClass}`}>
                {item.category}
              </span>
              <span className="text-xs text-surface-500">
                {item.file_type?.toUpperCase()} • {new Date(item.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 rounded-lg text-surface-500 hover:text-blue-700 hover:bg-blue-50 transition-all"
            title="View Details"
          >
            <Info size={16} />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-2 rounded-lg text-surface-500 hover:text-red-700 hover:bg-red-50 transition-all"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex items-center gap-2 mb-2">
          <Star size={14} className="text-amber-500" />
          <span className="text-xs font-semibold text-surface-600">Importance Score</span>
        </div>
        <ImportanceBar score={item.importance_score} />
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 pt-4 border-t border-surface-200"
          >
            {item.ai_summary && (
              <div>
                <p className="text-xs font-bold text-surface-600 mb-1.5">AI Summary</p>
                <p className="text-sm text-surface-700 leading-relaxed bg-surface-50 rounded-lg p-3 border border-surface-100">
                  {item.ai_summary}
                </p>
              </div>
            )}
            {item.importance_reason && (
              <div>
                <p className="text-xs font-bold text-surface-600 mb-1.5">Why Important</p>
                <p className="text-sm text-surface-700 leading-relaxed bg-amber-50 rounded-lg p-3 border border-amber-100">
                  {item.importance_reason}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function EvidencePage() {
  const [caseId, setCaseId] = useState('')
  const [cases, setCases] = useState([])
  const [casesLoading, setCasesLoading] = useState(false)
  const [evidence, setEvidence] = useState([])
  const [uploading, setUploading] = useState(false)
  const [loadingEvidence, setLoadingEvidence] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('all')
  const fileRef = useRef(null)
  const dropRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  // Load cases on mount
  useEffect(() => {
    loadCases()
  }, [])

  async function loadCases() {
    setCasesLoading(true)
    try {
      const res = await caseService.list({ page: 1, page_size: 100 })
      // Handle both array response and {cases:[]} response
      const raw = res.data
      const casesList = Array.isArray(raw) ? raw : (raw?.cases || [])
      // Normalise id field — MongoDB returns _id, serialised as id
      const normalised = casesList.map(c => ({ ...c, id: c.id || c._id }))
      setCases(normalised)
    } catch (err) {
      console.error('Failed to load cases:', err)
      toast.error('Failed to load cases. Please refresh the page.')
    } finally {
      setCasesLoading(false)
    }
  }

  async function loadEvidence(id) {
    if (!id) return
    setLoadingEvidence(true)
    try {
      const res = await api.get(`/evidence/${id}`)
      setEvidence(res.data || [])
    } catch (err) {
      console.error('Failed to load evidence:', err)
      toast.error('Failed to load evidence.')
    } finally {
      setLoadingEvidence(false)
    }
  }

  function handleCaseChange(e) {
    const id = e.target.value
    setCaseId(id)
    setEvidence([])
    if (id) {
      loadEvidence(id)
    }
  }

  async function uploadFile(file) {
    if (!caseId) {
      toast.error('Please select a case first.')
      return
    }
    
    const ext = file.name.split('.').pop().toLowerCase()
    if (!ALLOWED.includes(ext)) {
      toast.error(`File type .${ext} not supported.`)
      return
    }
    
    if (file.size > 20 * 1024 * 1024) {
      toast.error('File too large. Maximum 20MB.')
      return
    }

    const form = new FormData()
    form.append('file', file)
    form.append('case_id', caseId)

    setUploading(true)
    try {
      const res = await api.post('/evidence/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setEvidence(prev => [res.data, ...prev])
      toast.success(`"${file.name}" analyzed and stored successfully!`)
    } catch (err) {
      console.error('Upload failed:', err)
      toast.error(err.response?.data?.detail || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  function handleFileInput(e) {
    Array.from(e.target.files).forEach(uploadFile)
    e.target.value = ''
  }

  function handleDragOver(e) {
    e.preventDefault()
    setDragging(true)
  }

  function handleDragLeave() {
    setDragging(false)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    Array.from(e.dataTransfer.files).forEach(uploadFile)
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this evidence?')) return
    
    try {
      await api.delete(`/evidence/item/${id}`)
      setEvidence(prev => prev.filter(e => e.id !== id))
      toast.success('Evidence deleted successfully')
    } catch (err) {
      toast.error('Failed to delete evidence')
    }
  }

  const filteredEvidence = evidence.filter(item => {
    const matchesSearch = !searchTerm || 
      item.file_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = selectedFilter === 'all' || item.category === selectedFilter
    
    return matchesSearch && matchesFilter
  })

  const uniqueCategories = [...new Set(evidence.map(e => e.category))].sort()

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-8 text-white relative overflow-hidden"
      >
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full" />
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <FolderOpen size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Evidence Vault</h1>
              <p className="text-purple-100 text-sm">AI-powered evidence classification and organization</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Case Selector */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-card p-6 border border-surface-200"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Briefcase size={18} className="text-navy-700" />
            <h3 className="font-bold text-navy-900">Select Case</h3>
          </div>
          <Link
            to="/cases"
            className="text-sm text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
          >
            <Plus size={14} />
            Create New Case
          </Link>
        </div>

        {casesLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={24} className="animate-spin text-blue-600" />
            <span className="ml-2 text-surface-600">Loading cases...</span>
          </div>
        ) : cases.length === 0 ? (
          <div className="text-center py-8 bg-amber-50 rounded-xl border border-amber-200">
            <AlertCircle size={32} className="text-amber-600 mx-auto mb-3" />
            <p className="font-semibold text-amber-900 mb-2">No Cases Available</p>
            <p className="text-sm text-amber-700 mb-4">Create a case first to upload evidence</p>
            <Link
              to="/cases"
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition-all"
            >
              <Plus size={16} />
              Create Your First Case
            </Link>
          </div>
        ) : (
          <select
            value={caseId}
            onChange={handleCaseChange}
            className="w-full px-4 py-3 bg-surface-50 border-2 border-surface-200 rounded-xl text-navy-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="">-- Select a case to view/upload evidence --</option>
            {cases.map(c => (
              <option key={c.id || c._id} value={c.id || c._id}>
                {c.title} {c.status ? `(${c.status})` : ''}
              </option>
            ))}
          </select>
        )}
      </motion.div>

      {/* Upload Area */}
      {caseId && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-card p-6 border border-surface-200"
        >
          <h3 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
            <Upload size={18} className="text-blue-600" />
            Upload Evidence
          </h3>

          <div
            ref={dropRef}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer
              ${dragging
                ? 'border-blue-500 bg-blue-50'
                : 'border-surface-300 hover:border-blue-400 hover:bg-blue-50/50'
              }`}
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              multiple
              accept={ALLOWED.map(ext => `.${ext}`).join(',')}
              onChange={handleFileInput}
              className="hidden"
            />

            {uploading ? (
              <div className="text-center">
                <Loader2 size={40} className="text-blue-600 animate-spin mx-auto mb-3" />
                <p className="font-semibold text-navy-900">Analyzing evidence...</p>
                <p className="text-sm text-surface-600 mt-1">AI is classifying and scoring your document</p>
              </div>
            ) : (
              <div className="text-center">
                <Upload size={40} className="text-blue-600 mx-auto mb-3" />
                <p className="font-semibold text-navy-900 mb-1">
                  {dragging ? 'Drop files here' : 'Drag & drop evidence files'}
                </p>
                <p className="text-sm text-surface-600 mb-3">or click to browse</p>
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-surface-500">
                  <span>Supported:</span>
                  <span className="px-2 py-0.5 bg-surface-100 rounded">PDF</span>
                  <span className="px-2 py-0.5 bg-surface-100 rounded">DOC/DOCX</span>
                  <span className="px-2 py-0.5 bg-surface-100 rounded">Images</span>
                  <span className="px-2 py-0.5 bg-surface-100 rounded">Audio</span>
                  <span className="px-2 py-0.5 bg-surface-100 rounded">Video</span>
                  <span className="px-2 py-0.5 bg-surface-100 rounded">ZIP</span>
                </div>
                <p className="text-xs text-surface-500 mt-2">Maximum file size: 20MB</p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Evidence List */}
      {caseId && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-card p-6 border border-surface-200"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-navy-900 flex items-center gap-2">
              <FileText size={18} className="text-navy-700" />
              Evidence Files ({evidence.length})
            </h3>

            {evidence.length > 0 && (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-surface-400" />
                  <input
                    type="text"
                    placeholder="Search evidence..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="pl-9 pr-4 py-2 text-sm bg-surface-50 border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
                  />
                </div>

                <select
                  value={selectedFilter}
                  onChange={e => setSelectedFilter(e.target.value)}
                  className="px-3 py-2 text-sm bg-surface-50 border border-surface-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  {uniqueCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {loadingEvidence ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={32} className="animate-spin text-blue-600" />
              <span className="ml-3 text-surface-600">Loading evidence...</span>
            </div>
          ) : filteredEvidence.length === 0 ? (
            <div className="text-center py-12 bg-surface-50 rounded-xl border border-surface-200">
              {evidence.length === 0 ? (
                <>
                  <FolderOpen size={40} className="text-surface-400 mx-auto mb-3" />
                  <p className="font-semibold text-surface-700 mb-1">No Evidence Yet</p>
                  <p className="text-sm text-surface-500">Upload your first evidence file to get started</p>
                </>
              ) : (
                <>
                  <Search size={40} className="text-surface-400 mx-auto mb-3" />
                  <p className="font-semibold text-surface-700 mb-1">No Matching Evidence</p>
                  <p className="text-sm text-surface-500">Try adjusting your search or filter</p>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEvidence.map(item => (
                <EvidenceCard key={item.id} item={item} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Info Box */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3"
      >
        <CheckCircle size={18} className="text-blue-600 shrink-0 mt-0.5" />
        <div className="text-sm text-blue-900">
          <p className="font-semibold mb-1">AI-Powered Evidence Analysis</p>
          <p>
            Our AI automatically classifies documents, generates summaries, and calculates importance scores 
            to help you organize your legal case efficiently.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
