import React, { createContext, useContext, useEffect, useState } from 'react';
import Browser from 'webextension-polyfill';
import { safeUUID } from '../utilities/safeUUID';
import { AIProvider } from '../models/Endpoints';
import { loadSettings, saveSettings } from './storage';

type AuthUser = {
  user: {
    id: string;
    email: string;
  };
  subscription: "free" | "premium" | "premium+";
  token: string;
  valid: boolean;
};

type AuthContextType = {
  auth: AuthUser,
  api: {
    [K in AIProvider]: {
      token: string;
    }
  }
  apiTokenSetters: {
    [K in AIProvider]: ( token: string ) => void
  },
  signOut: () => void
  setAuth: React.Dispatch<React.SetStateAction<AuthUser>>,
  signIn: (provider: string) => void
};

const defaultAuthContext = {
  auth: {
    user: {
      id: "",
      email: ""
    },
    subscription: "" as "free",
    token: "",
    valid: false
  },
  api: {
    "OpenAI": {
      token: ""
    },
    "LM Studio": {
      token: ""
    }
  },
  apiTokenSetters: {
    "OpenAI": () => {},
    "LM Studio": () => {}
  },
  signIn: () => {},
  signOut: () => {},
  setAuth: () => {},
}

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

async function fetchGoogleProfile(accessToken: string) {
  const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` }
  });

  if (res.status === 401) {
    // token expired/invalid — caller should remove cached token and retry
    throw new Error("Unauthorized: token invalid or expired");
  }
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Failed to get profile: ${res.status} ${txt}`);
  }

  return await res.json(); // { sub, name, given_name, family_name, picture, email, email_verified, ... }
}

export function AuthProvider({ children }: {children: React.ReactNode}) {
  const [auth, setAuth] = useState<AuthUser>(defaultAuthContext.auth);

  const [api, setApi] = useState(defaultAuthContext.api);

  useEffect(() => {
    (async () => {
      console.log("loading settings");
      const stored = await loadSettings<typeof api>("api");
      if (stored) {
        console.log("Loaded settings:", api);
        handleSetApi(stored);
      } else {
        console.log("No settings found");
      }
    })();
  }, []);

  const handleSetApi = (api: { [K in AIProvider]: { token: string } }) => {
    saveSettings({ api }).catch(console.error);
    setApi(api);
  }

  const signOut = () => {
    setAuth(prev => ({
      ...prev,
      user: {
        id: "",
        email: ""
      },
      token: "",
      valid: false
    }));
  }

  const handleSetOpenAIToken = (token: string) => {
    console.log("handleSetOpenAIToken", token);
    const newApi = {...structuredClone(api), "OpenAI": { token }};
    handleSetApi(newApi);
  }

  const handleSetLMStudioToken = (token: string) => {
    console.log("handleSetLMStudioToken", token);
    const newApi = {...structuredClone(api), "LM Studio": { token }};
    handleSetApi(newApi);
  }

  const apiTokenSetters = {
    "OpenAI": handleSetOpenAIToken,
    "LM Studio": handleSetLMStudioToken
  }

  const handleUpdateProfile = (token: string) => {
    (async () => {
      try {
        const profile = await fetchGoogleProfile(token);
        const subscription = (() => "free" as "free")();
        console.log("Got profile:", profile);
        setAuth(prev => ({
          ...prev,
          user: {
            id: profile.sub,
            email: profile.email
          },
          subscription,
          valid: true
        }));
      } catch (err) {
        console.error("Failed to get profile", err);
        setAuth(prev => ({
          ...prev,
          user: {
            id: "",
            email: ""
          },
          subscription: "free",
          token: "",
          valid: false
        }));
      }
    })();
  }

  const handleSetToken = (token: string) => {
    setAuth(prev => ({
      ...prev,
      token
    }));
    handleUpdateProfile(token);
  }

  const signIn = (provider: string) => {
    const id = safeUUID(); // unique message ID

    // Listen for the matching response
    const listener = (res: any) => {
      if (res.type === "GET_GOOGLE_TOKEN_RESPONSE" && res.id === id) {
        console.log("Got response:", res);
        handleSetToken(res.token);
        chrome.runtime.onMessage.removeListener(listener);
      }
    };
    chrome.runtime.onMessage.addListener(listener);

    // Send request
    chrome.runtime.sendMessage({ type: "GET_GOOGLE_TOKEN_REQUEST", id });
  }

  return (
    <AuthContext.Provider value={{ auth, signOut, setAuth, api, apiTokenSetters, signIn }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}