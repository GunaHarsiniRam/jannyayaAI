import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Scale, User, Mail, Lock, Globe, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm]       = useState({ name: '', email: '', password: '', language_preference: 'en' })
  const [showPw, setShowPw]   = useState(false)
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate     = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters.'); return }
    setLoading(true)
    try {
      await register(form)
      toast.success('Account created! Welcome to JanNyaya AI.')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'radial-gradient(ellipse at 70% 30%, rgba(30,58,110,0.25) 0%, transparent 60%), #030810',
      }}
    >
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center mx-auto mb-4 shadow-navy border border-gold-500/30">
            <Scale size={28} className="text-gold-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-slate-500 text-sm mt-1">Start your legal empowerment journey</p>
        </div>

        <div className="card-glass">
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text" required placeholder="Your full name"
                  value={form.name} onChange={set('name')}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email" required placeholder="you@example.com"
                  value={form.email} onChange={set('email')}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPw ? 'text' : 'password'} required placeholder="Min. 8 characters"
                  value={form.password} onChange={set('password')}
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {form.password && form.password.length < 8 && (
                <p className="text-xs text-red-400 mt-1">Password must be at least 8 characters</p>
              )}
            </div>

            <div>
              <label className="label">
                <Globe size={13} className="inline mr-1.5 text-slate-500" />
                Preferred Language
              </label>
              <select value={form.language_preference} onChange={set('language_preference')} className="input-field">
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full py-3 flex items-center justify-center gap-2"
            >
              {loading
                ? 'Creating account…'
                : <><span>Create Account</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <div className="gold-line my-5 opacity-20" />

          <p className="text-center text-slate-500 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-gold-400 hover:text-gold-300 font-semibold transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center text-xs text-slate-700 px-4">
          JanNyaya AI provides legal awareness only — not legal advice.
          Consult a qualified lawyer for your specific situation.
        </div>
      </div>
    </div>
  )
}
