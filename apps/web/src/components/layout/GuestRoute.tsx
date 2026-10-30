import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../../context/auth';

export default function GuestRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-8 text-center text-muted">در حال بارگذاری…</p>;
  if (user) return <Navigate to="/home" replace />;

  return children;
}
