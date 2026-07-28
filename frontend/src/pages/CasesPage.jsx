import React, { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { caseService } from '../services/api'
import { Briefcase, Plus, ChevronRight, Loader2, Clock, Tag } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORY_COLORS = {
  property:   'text-blue-400',
  labour:     'text-emerald-400',
  consumer:   'text-orange-400',
  family:     'text-pink-400',
  criminal:   'text-red-400',
  other:      'text-slate-400',
}

const STATUS_BADGES = {
  open:        'badge-blue',
  in_progress: 'badge-yellow',
  resolved:    'badge-green',
  closed:      'badge-purple',
}

function NewCaseModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ title: '', description: '', category: 'property', location: '' })
  const [loading, setLoading] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await caseService.create(form)
      toast.success('Case created!')
      onCreate(res.data)
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create case.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-lg border-navy-700/60">
        <h3 className="text-lg font-bold text-white mb-5">Create New Case</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Case Title</label>
            <input required value={form.title} onChange={set('title')} placeholder="Brief title for your case" className="input-field" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea required value={form.description} onChange={set('description')} rows={3} placeholder="Describe your legal situation…" className="input-field resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select value={form.category} onChange={set('category')} className="input-field">
                <option value="property">Property & Rental</option>
                <option value="labour">Labour & Employment</option>
                <option value="consumer">Consumer Rights</option>
                <option value="family">Family Law</option>
                <option value="criminal">Criminal</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Location (optional)</label>
              <input value={form.location} onChange={set('location')} placeholder="City / District" className="input-field" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              {loading ? <><Loader2 size={15} className="animate-spin" />Creating…</> : 'Create Case'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function CasesPage() {
  const [cases, setCases]     = useState([])
  const [total, setTotal]     = useState(0)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const navigate = useNavigate()

  const fetchCases = useCallback(async () => {
    try {
      const res = await caseService.list({ page: 1, page_size: 50 })
      setCases(res.data.cases || [])
      setTotal(res.data.total || 0)
    } catch { toast.error('Failed to load cases.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchCases() }, [fetchCases])

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">My Cases</h2>
          <p className="text-slate-500 text-sm">{total} case{total !== 1 ? 's' : ''} total</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-gold flex items-center gap-2">
          <Plus size={16} /> New Case
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={24} className="animate-spin text-slate-600" />
        </div>
      ) : cases.length === 0 ? (
        <div className="card text-center py-16">
          <Briefcase size={48} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-medium">No cases yet</p>
          <p className="text-slate-600 text-sm mb-6">Create your first case to start organizing your legal situation</p>
          <button onClick={() => setShowModal(true)} className="btn-primary inline-flex items-center gap-2">
            <Plus size={16} /> Create First Case
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {cases.map(c => (
            <Link key={c.id} to={`/cases/${c.id}`}
              className="card flex items-center gap-4 hover:border-navy-600/60 hover:-translate-y-0.5 transition-all group cursor-pointer">
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
                <Briefcase size={18} className={CATEGORY_COLORS[c.category] || 'text-slate-400'} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 flex-wrap">
                  <p className="font-semibold text-white text-sm">{c.title}</p>
                  <span className={STATUS_BADGES[c.status] || 'badge-blue'}>{c.status?.replace('_', ' ')}</span>
                </div>
                <p className="text-slate-500 text-xs mt-1 truncate">{c.description}</p>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600">
                  <span className="flex items-center gap-1">
                    <Tag size={11} /> {c.category}
                  </span>
                  {c.timeline?.length > 0 && (
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {c.timeline.length} event{c.timeline.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-700 group-hover:text-slate-400 transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <NewCaseModal
          onClose={() => setShowModal(false)}
          onCreate={(newCase) => { setCases(prev => [newCase, ...prev]); setTotal(t => t + 1) }}
        />
      )}
    </div>
  )
}
