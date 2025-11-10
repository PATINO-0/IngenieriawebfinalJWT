import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const RoleProtected: React.FC<{ roles: Array<'admin'|'seller'|'customer'>; children: React.ReactNode }> = ({ roles, children }) => {
  const { token, loading, hasRole } = useAuth();
  if (loading) return <p>Cargando…</p>;
  if (!token) return <Navigate to="/api/login" replace />;
  if (!hasRole(...roles)) return <Navigate to="/api/products" replace />;
  return <>{children}</>;
};
