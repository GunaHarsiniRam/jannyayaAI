import React from 'react'
import { Link } from 'react-router-dom'
import {
  Scale, MessageSquare, FileText, Shield, Clock,
  Map, Heart, Mic, Globe, ArrowRight, CheckCircle,
} from 'lucide-react'

const features = [
  { icon: MessageSquare, title: 'AI Legal Assistant',      desc: 'Ask any legal question in plain language and get rights-aware answers powered by RAG.' },
  { icon: FileText,      title: 'Document Analysis',       desc: 'Upload contracts, FIRs, and notices. AI extracts key clauses and summarizes in simple terms.' },
  { icon: Shield,        title: 'Legal Risk Scanner',      desc: 'Automatic RED/YELLOW/GREEN risk classification of every clause in your document.' },
  { icon: Clock,         title: 'Case Timeline',           desc: 'Describe events in natural language — AI structures them into a clear legal timeline.' },
  { icon: Map,           title: 'Legal Navigation Map',    desc: 'Step-by-step action roadmap tailored to your specific legal situation.' },
  { icon: Heart,         title: 'Wellness Support',        desc: 'Compassionate emotional support, breathing exercises, and coping strategies during legal stress.' },
  { icon: Mic,           title: 'Voice Assistant',         desc: 'Speak your question in English, Hindi, or Tamil. Hear the answer back.' },
  { icon: Globe,         title: 'Multilingual Access',     desc: 'Designed for rural citizens, elderly people, and everyone who deserves legal clarity.' },
]

const audiences = [
  'Rural citizens & farmers', 'Workers & employees',
  'Students & young adults', 'Elderly people',
  'Small business owners', 'Tenants & property owners',
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Nav */}
      <nav className="flex items-center justify-between max-w-7xl mx-auto px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-900/40">
            <Scale size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-white leading-tight">JanNyaya AI</p>
            <p className="text-xs text-slate-500">Justice for Every Person</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login"    className="btn-secondary text-sm">Sign In</Link>
          <Link to="/register" className="btn-primary  text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-full px-4 py-1.5 text-xs text-primary-400 font-semibold mb-6">
          <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
          Powered by RAG · NLP · Document Intelligence
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight mb-6">
          <span className="text-white">Legal Empowerment</span>
          <br />
          <span className="bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
            for Every Citizen
          </span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10">
          JanNyaya AI helps you understand your legal rights, analyze documents, organize your case,
          and navigate the legal system — in your language, in plain words.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-3.5">
            Start for Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-3.5">
            Sign In
          </Link>
        </div>

        {/* Disclaimer banner */}
        <div className="mt-10 bg-amber-500/10 border border-amber-500/20 rounded-2xl px-6 py-4 text-sm text-amber-300 max-w-2xl mx-auto">
          ⚖️ <strong>Important:</strong> JanNyaya AI provides legal awareness and information only.
          It is NOT a substitute for a qualified lawyer. Always consult a legal professional for your specific situation.
        </div>
      </section>

      {/* Target audience */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <p className="text-center text-slate-500 text-sm mb-6 uppercase tracking-widest font-medium">Built for</p>
        <div className="flex flex-wrap justify-center gap-3">
          {audiences.map(a => (
            <div key={a} className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-full px-4 py-2 text-sm text-slate-300">
              <CheckCircle size={14} className="text-primary-400" /> {a}
            </div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-center mb-3">Everything You Need</h2>
        <p className="text-slate-500 text-center mb-12">Twelve intelligent tools working together to empower you legally.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card hover:border-primary-700/50 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center mb-4 group-hover:bg-primary-500/25 transition-all">
                <Icon size={20} className="text-primary-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 pb-24 text-center">
        <div className="card bg-gradient-to-br from-primary-900/40 to-slate-900 border-primary-700/30">
          <Scale size={40} className="text-primary-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-3">Ready to understand your rights?</h2>
          <p className="text-slate-400 mb-8">Join thousands of citizens using JanNyaya AI to navigate legal situations with confidence.</p>
          <Link to="/register" className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-base">
            Get Started — It's Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 text-center text-slate-600 text-sm">
        © 2025 JanNyaya AI · Built for social impact · Not a legal service
      </footer>
    </div>
  )
}
