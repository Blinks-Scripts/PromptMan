import React, { createContext, useContext, useEffect, useState } from 'react';
import Browser from 'webextension-polyfill';
import { safeUUID } from '../utilities/safeUUID';
import { AIProvider, endpoints } from '../models/Endpoints';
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
  signUp: () => void
  signIn: (provider: string) => void
  signOut: () => void
  setAuth: React.Dispatch<React.SetStateAction<AuthUser>>,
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
  signUp: () => {},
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

export const getSubscription = async (authToken: string) => {
  try {
    const res = await fetch("https://get-subscription-level-178656249961.us-central1.run.app", {
      headers: { "user-auth-token": `Bearer ${authToken}` }
    });
    if (!res.ok) {
      throw new Error(`Failed to get subscription level: ${res.status}`);
    }
    const data = await res.json();
    return data;
  } catch (error) {
    console.error(error);
    return false;
  }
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
        const { email, active, level: subscription, status } = await getSubscription(token);
        console.log("Got profile:", profile);
        console.log("Got subscription:", "active: ", active, "Level: ", subscription, "Status: ", status);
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

  const trySignUp = () => {
    const startTime = Date.now();
    const MAX_WAIT = 30_000; // 30 seconds

    const fn = () => {
      const elapsed = Date.now() - startTime;

      // Stop after 30 seconds
      if (elapsed >= MAX_WAIT) {
        clearInterval(intervalId);
        console.error("Signup aborted: token was never set after 30 seconds.");
        return;
      }

      // Token not ready yet
      if (!auth.token) return;

      // Token ready → stop polling
      clearInterval(intervalId);

      (async () => {
        try {
          const response = await fetch(endpoints.cloud.signup.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "user-auth-token": `Bearer ${auth.token}`
            }
          });

          if (!response.ok) {
            const txt = await response.text();
            throw new Error(`Failed to sign up: ${response.status} ${txt}`);
          }

          const data = await response.json();
          console.log("Signed up:", data);

        } catch (err) {
          console.error("Signup error:", err);
        }
      })();
    };

    // Poll every 250ms until token exists or timeout
    const intervalId = setInterval(fn, 250);
  }

  const signUp = () => {
    signIn("google");
    trySignUp();
  }

  return (
    <AuthContext.Provider
      value={{
        auth,
        api,
        apiTokenSetters,
        signUp,
        signIn,
        signOut,
        setAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}