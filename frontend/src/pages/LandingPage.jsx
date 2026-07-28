import React from 'react'
import { Link } from 'react-router-dom'
import {
  Scale, MessageSquare, FileText, Shield, Clock,
  Map, Heart, Mic, Globe, ArrowRight, CheckCircle,
  Zap, Lock, Users, Star,
} from 'lucide-react'

const features = [
  { icon: MessageSquare, title: 'AI Legal Assistant',   desc: 'RAG-powered Q&A over Indian legal knowledge base. Ask anything in plain language.',       color: 'from-navy-500 to-navy-700',   glow: 'shadow-navy' },
  { icon: FileText,      title: 'Document Analysis',    desc: 'Upload contracts, FIRs, notices. AI extracts key clauses and summarizes clearly.',         color: 'from-blue-600 to-blue-800',   glow: 'shadow-blue-900/40' },
  { icon: Shield,        title: 'Legal Risk Scanner',   desc: 'RED/YELLOW/GREEN clause-level risk classification for every document you upload.',          color: 'from-red-600 to-red-800',     glow: 'shadow-red-900/40' },
  { icon: Clock,         title: 'Case Timeline',        desc: 'Describe events in natural language — AI structures them into a clear legal timeline.',      color: 'from-violet-600 to-violet-800', glow: 'shadow-violet-900/40' },
  { icon: Map,           title: 'Legal Navigation',     desc: 'Step-by-step action roadmap tailored to your specific legal situation.',                    color: 'from-emerald-600 to-emerald-800', glow: 'shadow-emerald-900/40' },
  { icon: Heart,         title: 'Wellness Support',     desc: 'Compassionate emotional support, breathing exercises, and coping strategies.',              color: 'from-pink-600 to-pink-800',   glow: 'shadow-pink-900/40' },
  { icon: Mic,           title: 'Voice Assistant',      desc: 'Speak your question in English, Hindi, or Tamil. Hear the AI answer back.',                 color: 'from-teal-600 to-teal-800',   glow: 'shadow-teal-900/40' },
  { icon: Globe,         title: 'Multilingual Access',  desc: 'Designed for rural citizens, elderly people, and everyone who deserves legal clarity.',     color: 'from-gold-500 to-gold-700',   glow: 'shadow-gold' },
]

const audiences = [
  'Rural citizens & farmers', 'Workers & employees',
  'Students & young adults', 'Elderly people',
  'Small business owners', 'Tenants & property owners',
]

const stats = [
  { value: '10+', label: 'AI Legal Tools' },
  { value: '3',   label: 'Languages Supported' },
  { value: '100%', label: 'Free to Use' },
  { value: '24/7', label: 'Always Available' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen text-white overflow-x-hidden"
      style={{
        background: 'radial-gradient(ellipse at 10% 20%, rgba(30,58,110,0.3) 0%, transparent 50%), radial-gradient(ellipse at 90% 80%, rgba(212,160,23,0.08) 0%, transparent 50%), #030810',
      }}
    >
      {/* Nav */}
      <nav className="flex items-center justify-between max-w-7xl mx-auto px-6 py-5 border-b border-navy-800/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center shadow-navy border border-gold-500/30">
            <Scale size={19} className="text-gold-400" />
          </div>
          <div>
            <p className="font-bold text-white leading-tight tracking-wide">JanNyaya AI</p>
            <p className="text-[10px] text-gold-500/70 font-medium tracking-widest uppercase">Justice for Every Person</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login"    className="btn-secondary text-sm">Sign In</Link>
          <Link to="/register" className="btn-gold text-sm">Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/25 rounded-full px-4 py-1.5 text-xs text-gold-400 font-semibold mb-8">
          <Zap size={12} className="text-gold-400" />
          Powered by RAG · NLP · Document Intelligence
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.1] mb-6 tracking-tight">
          <span className="text-white">Legal Empowerment</span>
          <br />
          <span className="bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 bg-clip-text text-transparent">
            for Every Citizen
          </span>
        </h1>

        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
          JanNyaya AI helps you understand your legal rights, analyze documents, organize your case,
          and navigate the legal system — in your language, in plain words.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap mb-16">
          <Link to="/register" className="btn-gold flex items-center gap-2 text-base px-8 py-3.5">
            Start for Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-3.5">
            Sign In
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
          {stats.map(({ value, label }) => (
            <div key={label} className="card-glass text-center py-4">
              <p className="text-2xl font-extrabold text-gold-400">{value}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Gold divider */}
      <div className="gold-line max-w-4xl mx-auto opacity-40 mb-20" />

      {/* Disclaimer */}
      <section className="max-w-3xl mx-auto px-6 mb-16">
        <div className="bg-gold-500/8 border border-gold-500/20 rounded-2xl px-6 py-4 text-sm text-gold-300/90 text-center">
          ⚖️ <strong>Important Disclaimer:</strong> JanNyaya AI provides legal awareness and information only.
          It is NOT a substitute for a qualified lawyer. Always consult a legal professional for your specific situation.
        </div>
      </section>

      {/* Audience */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <p className="text-center text-slate-500 text-xs mb-6 uppercase tracking-widest font-semibold">Built for</p>
        <div className="flex flex-wrap justify-center gap-3">
          {audiences.map(a => (
            <div key={a} className="flex items-center gap-2 bg-navy-900/60 border border-navy-700/50 rounded-full px-4 py-2 text-sm text-slate-300 hover:border-gold-500/30 hover:text-gold-300 transition-all">
              <CheckCircle size={13} className="text-gold-500" /> {a}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">Everything You Need</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Ten intelligent tools working together to empower you legally — all in one platform.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(({ icon: Icon, title, desc, color, glow }) => (
            <div key={title} className="card-hover group cursor-default">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg ${glow} group-hover:scale-110 transition-transform duration-200`}>
                <Icon size={20} className="text-white" />
              </div>
              <h3 className="font-semibold text-white mb-2 text-sm">{title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust signals */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { icon: Lock,  title: 'Secure & Private',    desc: 'Your data is encrypted. We never share your legal information.' },
            { icon: Users, title: 'Built for Everyone',  desc: 'Designed for citizens with no legal background. Simple, clear, accessible.' },
            { icon: Star,  title: 'AI-Powered Accuracy', desc: 'RAG pipeline retrieves from curated Indian legal knowledge base.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card-glass flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center shrink-0">
                <Icon size={18} className="text-gold-400" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm mb-1">{title}</p>
                <p className="text-slate-500 text-xs leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 pb-24 text-center">
        <div className="card-gold">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-navy-500 to-navy-700 flex items-center justify-center mx-auto mb-5 shadow-navy border border-gold-500/30">
            <Scale size={26} className="text-gold-400" />
          </div>
          <h2 className="text-3xl font-bold mb-3">Ready to understand your rights?</h2>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">Join citizens using JanNyaya AI to navigate legal situations with confidence and clarity.</p>
          <Link to="/register" className="btn-gold inline-flex items-center gap-2 px-8 py-3.5 text-base">
            Get Started — It's Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-navy-900/80 py-8 text-center text-slate-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Scale size={14} className="text-gold-600" />
          <span className="text-slate-500 font-medium">JanNyaya AI</span>
        </div>
        © 2025 JanNyaya AI · Built for social impact · Not a legal service
      </footer>
    </div>
  )
}
