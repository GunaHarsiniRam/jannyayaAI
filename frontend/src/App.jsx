import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/layout/ProtectedRoute'

import LandingPage            from './pages/LandingPage'
import LoginPage              from './pages/LoginPage'
import RegisterPage           from './pages/RegisterPage'
import DashboardPage          from './pages/DashboardPage'
import ChatPage               from './pages/ChatPage'
import DocumentsPage          from './pages/DocumentsPage'
import RiskScannerPage        from './pages/RiskScannerPage'
import CasesPage              from './pages/CasesPage'
import CaseDetailPage         from './pages/CaseDetailPage'
import TimelinePage           from './pages/TimelinePage'
import NavigationMapPage      from './pages/NavigationMapPage'
import WellnessPage           from './pages/WellnessPage'
import VoicePage              from './pages/VoicePage'
import ProfilePage            from './pages/ProfilePage'
import InterviewPage          from './pages/InterviewPage'
import EvidencePage           from './pages/EvidencePage'
import TranslatorPage         from './pages/TranslatorPage'
import EmergencyPage          from './pages/EmergencyPage'

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        {/* Public routes */}
        <Route path="/"          element={<LandingPage />} />
        <Route path="/login"     element={<LoginPage />} />
        <Route path="/register"  element={<RegisterPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard"      element={<DashboardPage />} />
          <Route path="/chat"           element={<ChatPage />} />
          <Route path="/documents"      element={<DocumentsPage />} />
          <Route path="/risk-scanner"   element={<RiskScannerPage />} />
          <Route path="/cases"          element={<CasesPage />} />
          <Route path="/cases/:id"      element={<CaseDetailPage />} />
          <Route path="/timeline"       element={<TimelinePage />} />
          <Route path="/navigation"     element={<NavigationMapPage />} />
          <Route path="/wellness"       element={<WellnessPage />} />
          <Route path="/voice"          element={<VoicePage />} />
          <Route path="/profile"        element={<ProfilePage />} />
          <Route path="/interview"       element={<InterviewPage />} />
          <Route path="/evidence"        element={<EvidencePage />} />
          <Route path="/translator"      element={<TranslatorPage />} />
          <Route path="/emergency"       element={<EmergencyPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
