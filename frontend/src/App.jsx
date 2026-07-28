import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/layout/ProtectedRoute'

import LandingPage              from './pages/LandingPage'
import LoginPage                from './pages/LoginPage'
import RegisterPage             from './pages/RegisterPage'
import DashboardPage            from './pages/DashboardPage'
import ChatPage                 from './pages/ChatPage'
import DocumentsPage            from './pages/DocumentsPage'
import RiskScannerPage          from './pages/RiskScannerPage'
import CasesPage                from './pages/CasesPage'
import CaseDetailPage           from './pages/CaseDetailPage'
import NavigationMapPage        from './pages/NavigationMapPage'
import VoicePage                from './pages/VoicePage'
import ProfilePage              from './pages/ProfilePage'
import InterviewPage            from './pages/InterviewPage'
import EvidencePage             from './pages/EvidencePage'
import TranslatorPage           from './pages/TranslatorPage'
import EmergencyPage            from './pages/EmergencyPage'
import DepartmentRouterPage     from './pages/DepartmentRouterPage'
import SchemeAdvisorPage        from './pages/SchemeAdvisorPage'
import ApplicationGeneratorPage from './pages/ApplicationGeneratorPage'
import CourtPrepPage            from './pages/CourtPrepPage'

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#ffffff',
            color: '#111827',
            border: '1px solid #E5E7EB',
            boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
            borderRadius: '12px',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '14px',
            fontWeight: '500',
          },
          success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/"         element={<LandingPage />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard"    element={<DashboardPage />} />
          <Route path="/chat"         element={<ChatPage />} />
          <Route path="/documents"    element={<DocumentsPage />} />
          <Route path="/risk-scanner" element={<RiskScannerPage />} />
          <Route path="/cases"        element={<CasesPage />} />
          <Route path="/cases/:id"    element={<CaseDetailPage />} />
          <Route path="/navigation"   element={<NavigationMapPage />} />
          <Route path="/voice"        element={<VoicePage />} />
          <Route path="/profile"      element={<ProfilePage />} />
          <Route path="/interview"    element={<InterviewPage />} />
          <Route path="/evidence"     element={<EvidencePage />} />
          <Route path="/translator"   element={<TranslatorPage />} />
          <Route path="/emergency"    element={<EmergencyPage />} />
          <Route path="/router"       element={<DepartmentRouterPage />} />
          <Route path="/schemes"      element={<SchemeAdvisorPage />} />
          <Route path="/applications" element={<ApplicationGeneratorPage />} />
          <Route path="/court-prep"   element={<CourtPrepPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
