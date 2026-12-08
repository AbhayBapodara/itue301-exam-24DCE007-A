import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AppointmentProvider } from './context/AppointmentContext';
import { AuthProvider } from './context/AuthContext';
import BookAppointmentPage from './pages/BookAppointmentPage';
import LoginPage from './pages/LoginPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

function DoctorSuspenseFallback() {
  return (
    <div className="suspense-fallback" role="status">
      <div className="suspense-pulse" aria-hidden="true" />
      <span>Loading doctor tools...</span>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppointmentProvider>
        <div className="app-shell">
          <Navbar />

          <main className="page-container">
            <Routes>
              <Route path="/" element={<LoginPage />} />

              <Route
                path="/book"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <BookAppointmentPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-appointments"
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <MyAppointmentsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/doctor"
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <Suspense fallback={<DoctorSuspenseFallback />}>
                      <DoctorPanel />
                    </Suspense>
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="footer-bar">
            <div className="footer-inner">
              <span>MediSlot Clinical Scheduling System</span>
              <span>
                Frontend Architecture · Placeholder API Service Layer (Backend
                Pending)
              </span>
            </div>
          </footer>
        </div>
      </AppointmentProvider>
    </AuthProvider>
  );
}
