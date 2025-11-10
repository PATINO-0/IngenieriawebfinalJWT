import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return <p>Cargando…</p>;
  if (!token) return <Navigate to="/api/login" replace />;
  return <>{children}</>;
};
