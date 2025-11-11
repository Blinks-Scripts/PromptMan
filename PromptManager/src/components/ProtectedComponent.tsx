import React from "react";
import { useAuth } from "../common/AuthContext";

export const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { auth, signIn } = useAuth();

  if (!auth.user) return <button onClick={() => signIn("google")}>Sign in with Google</button>;
  if (!["premium", "premium+"].includes(auth.subscription)) return <p>Upgrade to unlock this feature</p>;

  return <>{children}</>;
};