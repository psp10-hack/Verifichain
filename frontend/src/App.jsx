import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PublicLayout, AppLayout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

import Landing from './pages/Landing';
const ReferenceCairn = lazy(() => import('./pages/ReferenceCairn'));
import Login from './pages/Login';
import Register from './pages/Register';
import Verify from './pages/Verify';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import DemoLab from './pages/DemoLab';
import InstitutionRegistrationStatus from './pages/InstitutionRegistrationStatus';

import AdminDashboard from './pages/admin/AdminDashboard';
import Institutions from './pages/admin/Institutions';
import Issuers from './pages/admin/Issuers';
import AdminCertificates from './pages/admin/Certificates';
import AuditLogs from './pages/admin/AuditLogs';

import IssuerDashboard from './pages/issuer/IssuerDashboard';
import IssueCertificate from './pages/issuer/IssueCertificate';
import IssuerCertificates from './pages/issuer/IssuerCertificates';
import IssuerCertificateDetail from './pages/issuer/CertificateDetail';
import IssuerTeam from './pages/issuer/IssuerTeam';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentCertificateDetail from './pages/student/StudentCertificateDetail';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/institutions', label: 'Institutions' },
  { to: '/admin/issuers', label: 'Issuers' },
  { to: '/admin/certificates', label: 'Certificates' },
  { to: '/admin/audit', label: 'Audit log' },
  { to: '/admin/profile', label: 'Profile' },
];

const issuerLinks = [
  { to: '/issuer', label: 'Dashboard', end: true },
  { to: '/issuer/issue', label: 'Issue certificate' },
  { to: '/issuer/certificates', label: 'Certificates' },
  { to: '/issuer/team', label: 'Issuer team' },
  { to: '/issuer/profile', label: 'Profile' },
];

const studentLinks = [
  { to: '/student', label: 'My certificates', end: true },
  { to: '/student/profile', label: 'Profile' },
];

function DashboardRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'issuer') return <Navigate to="/issuer" replace />;
  return <Navigate to="/student" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="reference/cairn"
            element={
              <Suspense fallback={<p className="muted" style={{ padding: 24 }}>Loading reference UI…</p>}>
                <ReferenceCairn />
              </Suspense>
            }
          />
          <Route element={<PublicLayout />}>
            <Route index element={<Landing />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="institution-status" element={<InstitutionRegistrationStatus />} />
            <Route path="verify" element={<Verify />} />
            <Route path="verify/:certificateId" element={<Verify />} />
            <Route path="demo" element={<DemoLab />} />
          </Route>

          <Route path="dashboard" element={<DashboardRedirect />} />

          <Route
            path="admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout links={adminLinks} />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="institutions" element={<Institutions />} />
            <Route path="issuers" element={<Issuers />} />
            <Route path="certificates" element={<AdminCertificates />} />
            <Route path="audit" element={<AuditLogs />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route
            path="issuer"
            element={
              <ProtectedRoute roles={['issuer']}>
                <AppLayout links={issuerLinks} />
              </ProtectedRoute>
            }
          >
            <Route index element={<IssuerDashboard />} />
            <Route path="issue" element={<IssueCertificate />} />
            <Route path="certificates" element={<IssuerCertificates />} />
            <Route path="team" element={<IssuerTeam />} />
            <Route path="certificates/:certificateId" element={<IssuerCertificateDetail />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route
            path="student"
            element={
              <ProtectedRoute roles={['student']}>
                <AppLayout links={studentLinks} />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="certificates/:certificateId" element={<StudentCertificateDetail />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route path="profile" element={<Navigate to="/dashboard" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}