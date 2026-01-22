import { Navigate } from "react-router-dom";
import { getAuth } from "../lib/auth";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const auth = getAuth();
  if (!auth?.accessToken) return <Navigate to="/auth/signin" replace />;
  return <>{children}</>;
}
