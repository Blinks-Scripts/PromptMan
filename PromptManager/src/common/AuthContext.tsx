import React, { createContext, useContext, useEffect, useState } from 'react';

type AuthUser = {
  user: {
    id: string;
    email: string;
  };
  token: string;
  valid: boolean;
};

type AuthContextType = {
  auth: AuthUser,
  setAuth: React.Dispatch<React.SetStateAction<AuthUser>>
};

const defaultAuthContext = {
  auth: {
    user: {
      id: "",
      email: ""
    },
    token: "",
    valid: false
  },
  setAuth: () => {}
}

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

export function AuthProvider({ children }: {children: React.ReactNode}) {
  const [auth, setAuth] = useState<AuthUser>({
    user: {
      id: "",
      email: ""
    },
    token: "",
    valid: false
  });

  return (
    <AuthContext.Provider value={{ auth, setAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}