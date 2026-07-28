import React, { useState, useEffect } from 'react'
import { userService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { User, Mail, Globe, Phone, Lock, Loader2, Save } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [form, setForm]       = useState({ name: '', language_preference: 'en', phone: '' })
  const [pwForm, setPwForm]   = useState({ current_password: '', new_password: '' })
  const [pwSaving, setPwSaving] = useState(false)
  const [stats, setStats]     = useState(null)

  useEffect(() => {
    Promise.all([userService.getProfile(), userService.getStats()])
      .then(([pRes, sRes]) => {
        setProfile(pRes.data)
        setForm({
          name: pRes.data.name || '',
          language_preference: pRes.data.language_preference || 'en',
          phone: pRes.data.phone || '',
        })
        setStats(sRes.data)
      })
      .catch(() => toast.error('Failed to load profile.'))
      .finally(() => setLoading(false))
  }, [])

  async function handleSaveProfile(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await userService.updateProfile(form)
      setProfile(res.data)
      toast.success('Profile updated.')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed.')
    } finally {
      setSaving(false)
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    if (pwForm.new_password.length < 8) { toast.error('New password must be at least 8 characters.'); return }
    setPwSaving(true)
    try {
      await userService.changePassword(pwForm)
      toast.success('Password changed successfully.')
      setPwForm({ current_password: '', new_password: '' })
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Password change failed.')
    } finally {
      setPwSaving(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-slate-600" /></div>

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* Avatar + Stats */}
      <div className="card">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center text-2xl font-bold text-gold-400 shadow-navy border border-gold-500/20">
            {profile?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{profile?.name}</h2>
            <p className="text-slate-500 text-sm">{profile?.email}</p>
            <p className="text-xs text-slate-600 mt-1">Member since {new Date(profile?.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        {stats && (
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-navy-800/60">
            {[
              { label: 'Cases',     value: stats.total_cases },
              { label: 'Documents', value: stats.documents_uploaded },
              { label: 'Queries',   value: stats.conversations },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile */}
      <div className="card">
        <h3 className="font-bold text-white mb-5 flex items-center gap-2"><User size={16} className="text-gold-400" /> Edit Profile</h3>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
              className="input-field" />
          </div>
          <div>
            <label className="label"><Globe size={13} className="inline mr-1" />Language Preference</label>
            <select value={form.language_preference}
              onChange={e => setForm(f => ({...f, language_preference: e.target.value}))} className="input-field">
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
          <div>
            <label className="label"><Phone size={13} className="inline mr-1" />Phone Number (optional)</label>
            <input value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))}
              placeholder="+91 XXXXX XXXXX" className="input-field" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <><Loader2 size={14} className="animate-spin" />Saving…</> : <><Save size={14} />Save Changes</>}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card">
        <h3 className="font-bold text-white mb-5 flex items-center gap-2"><Lock size={16} className="text-gold-400" /> Change Password</h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" required value={pwForm.current_password}
              onChange={e => setPwForm(f => ({...f, current_password: e.target.value}))}
              className="input-field" placeholder="••••••••" />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" required minLength={8} value={pwForm.new_password}
              onChange={e => setPwForm(f => ({...f, new_password: e.target.value}))}
              className="input-field" placeholder="Min. 8 characters" />
          </div>
          <button type="submit" disabled={pwSaving} className="btn-primary flex items-center gap-2">
            {pwSaving ? <><Loader2 size={14} className="animate-spin" />Updating…</> : <><Lock size={14} />Change Password</>}
          </button>
        </form>
      </div>
    </div>
  )
}
