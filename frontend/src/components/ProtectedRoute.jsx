import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

export const ProtectedRoute = ({ children }) => {
  const { admin, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#0A0908]">
        <div className="text-[#F59E0B] font-serif text-xl animate-pulse">Loading…</div>
      </div>
    );
  }
  if (!admin) return <Navigate to="/login" replace />;
  return children;
};
