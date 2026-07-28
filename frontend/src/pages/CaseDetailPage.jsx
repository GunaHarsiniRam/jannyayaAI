import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { caseService } from '../services/api'
import { Clock, Plus, Trash2, Loader2, ArrowLeft, Briefcase, Tag } from 'lucide-react'
import toast from 'react-hot-toast'

export default function CaseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [caseData, setCaseData] = useState(null)
  const [loading, setLoading]   = useState(true)
  const [newEvent, setNewEvent] = useState({ date: '', event: '', description: '' })
  const [adding, setAdding]     = useState(false)
  const [showAddEvent, setShowAddEvent] = useState(false)

  useEffect(() => {
    caseService.get(id)
      .then(r => setCaseData(r.data))
      .catch(() => { toast.error('Case not found.'); navigate('/cases') })
      .finally(() => setLoading(false))
  }, [id, navigate])

  async function handleAddEvent(e) {
    e.preventDefault()
    if (!newEvent.event.trim()) return
    setAdding(true)
    try {
      const res = await caseService.addTimeline(id, newEvent)
      setCaseData(res.data)
      setNewEvent({ date: '', event: '', description: '' })
      setShowAddEvent(false)
      toast.success('Timeline event added.')
    } catch { toast.error('Failed to add event.') }
    finally { setAdding(false) }
  }

  async function handleUpdateStatus(status) {
    try {
      const res = await caseService.update(id, { status })
      setCaseData(res.data)
      toast.success('Case updated.')
    } catch { toast.error('Update failed.') }
  }

  async function handleDelete() {
    if (!confirm('Delete this case? This cannot be undone.')) return
    try {
      await caseService.delete(id)
      toast.success('Case deleted.')
      navigate('/cases')
    } catch { toast.error('Delete failed.') }
  }

  if (loading) return <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-slate-600" /></div>
  if (!caseData) return null

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-start gap-4">
        <Link to="/cases" className="btn-secondary p-2 shrink-0"><ArrowLeft size={16} /></Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="badge-blue capitalize">{caseData.status?.replace('_', ' ')}</span>
            <span className="text-xs text-slate-500 capitalize flex items-center gap-1"><Tag size={11} />{caseData.category}</span>
          </div>
          <h2 className="text-xl font-bold text-white">{caseData.title}</h2>
          <p className="text-slate-400 text-sm mt-1">{caseData.description}</p>
        </div>
      </div>

      {/* Status controls */}
      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <Briefcase size={15} className="text-slate-500" />
          <p className="text-sm font-semibold text-white">Case Status</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['open','in_progress','resolved','closed'].map(s => (
            <button key={s}
              onClick={() => handleUpdateStatus(s)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all
                ${caseData.status === s ? 'bg-navy-600 text-gold-400 border border-navy-500/50' : 'bg-navy-800/60 text-slate-400 hover:bg-navy-700/60 border border-navy-700/50'}`}>
              {s.replace('_', ' ')}
            </button>
          ))}
          <button onClick={handleDelete} className="ml-auto flex items-center gap-1.5 text-xs text-red-500 hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-all">
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Clock size={16} className="text-violet-400" />
            Timeline ({caseData.timeline?.length || 0} events)
          </h3>
          <button onClick={() => setShowAddEvent(!showAddEvent)} className="btn-secondary text-xs flex items-center gap-1">
            <Plus size={13} /> Add Event
          </button>
        </div>

        {showAddEvent && (
          <form onSubmit={handleAddEvent} className="mb-6 p-4 bg-slate-800/50 rounded-xl border border-slate-700 space-y-3">
            <input type="text" placeholder="Date (e.g., January 2024)" value={newEvent.date}
              onChange={e => setNewEvent(f => ({ ...f, date: e.target.value }))} className="input-field text-sm" />
            <input type="text" required placeholder="Event title *" value={newEvent.event}
              onChange={e => setNewEvent(f => ({ ...f, event: e.target.value }))} className="input-field text-sm" />
            <textarea placeholder="Description (optional)" rows={2} value={newEvent.description}
              onChange={e => setNewEvent(f => ({ ...f, description: e.target.value }))} className="input-field text-sm resize-none" />
            <div className="flex gap-2">
              <button type="submit" disabled={adding} className="btn-primary text-xs flex items-center gap-1.5">
                {adding ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />} Add
              </button>
              <button type="button" onClick={() => setShowAddEvent(false)} className="btn-secondary text-xs">Cancel</button>
            </div>
          </form>
        )}

        {caseData.timeline?.length === 0 ? (
          <p className="text-slate-600 text-sm text-center py-6">No timeline events yet. Add the first event above.</p>
        ) : (
          <div className="relative">
            <div className="absolute left-3.5 top-3 bottom-3 w-0.5 bg-slate-700" />
            <div className="space-y-4">
              {caseData.timeline.map((event, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-navy-500 to-navy-700 border border-gold-500/20 flex items-center justify-center shrink-0 z-10 shadow text-gold-400 text-xs font-bold">
                    {i + 1}
                  </div>
                  <div className="flex-1 bg-slate-800/40 rounded-xl p-3.5 border border-slate-700/40">
                    {event.date && <p className="text-xs text-gold-400 font-semibold mb-1">{event.date}</p>}
                    <p className="font-medium text-white text-sm">{event.event}</p>
                    {event.description && <p className="text-slate-400 text-xs mt-1">{event.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
