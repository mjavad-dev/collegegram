import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import GuestRoute from './components/layout/GuestRoute';
import ProtectedRoute from './components/layout/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import LoginOtpPage from './pages/LoginOtpPage';

const guest = (page: ReactNode) => <GuestRoute>{page}</GuestRoute>;
const protect = (page: ReactNode) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/login" element={guest(<LoginPage />)} />
          <Route path="/login/otp" element={guest(<LoginOtpPage />)} />
          <Route path="/home" element={protect(<HomePage />)} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
